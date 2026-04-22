// Pure functions that compute dashboard metrics from an array of trade rows.
// Trade row shape: { symbol, side, qty, entry_price, exit_price, entry_time, exit_time, pnl, fees, ... }

import { format, parseISO, differenceInSeconds } from 'date-fns';

const round = (n, d = 2) => (isFinite(n) ? Number(n.toFixed(d)) : 0);

export function summarize(trades) {
  if (!trades || trades.length === 0) {
    return emptySummary();
  }

  const wins = trades.filter((t) => t.pnl > 0);
  const losses = trades.filter((t) => t.pnl < 0);
  const scratches = trades.filter((t) => t.pnl === 0);

  const grossPnL = trades.reduce((s, t) => s + t.pnl, 0);
  const totalFees = trades.reduce((s, t) => s + (t.fees || 0), 0);
  const netPnL = grossPnL - totalFees;

  const sumWins = wins.reduce((s, t) => s + t.pnl, 0);
  const sumLosses = Math.abs(losses.reduce((s, t) => s + t.pnl, 0));
  const profitFactor = sumLosses === 0 ? (sumWins > 0 ? 999 : 0) : sumWins / sumLosses;

  const avgWin = wins.length ? sumWins / wins.length : 0;
  const avgLoss = losses.length ? sumLosses / losses.length : 0;
  const avgWinLoss = avgLoss === 0 ? (avgWin > 0 ? 999 : 0) : avgWin / avgLoss;

  const tradeWinPct = (wins.length / trades.length) * 100;

  // Day grouping
  const dayMap = new Map();
  for (const t of trades) {
    const d = t.exit_time.slice(0, 10);
    if (!dayMap.has(d)) dayMap.set(d, { date: d, pnl: 0, trades: 0, wins: 0, losses: 0 });
    const day = dayMap.get(d);
    day.pnl += t.pnl - (t.fees || 0);
    day.trades += 1;
    if (t.pnl > 0) day.wins += 1;
    else if (t.pnl < 0) day.losses += 1;
  }
  const days = Array.from(dayMap.values()).sort((a, b) => a.date.localeCompare(b.date));
  const daysPositive = days.filter((d) => d.pnl > 0).length;
  const dayWinPct = days.length ? (daysPositive / days.length) * 100 : 0;

  // Cumulative equity curve
  let running = 0;
  const equityCurve = days.map((d) => {
    running += d.pnl;
    return { date: d.date, cumulative: round(running), daily: round(d.pnl) };
  });

  // Drawdown
  let peak = 0;
  const drawdown = equityCurve.map((e) => {
    if (e.cumulative > peak) peak = e.cumulative;
    return { date: e.date, drawdown: round(e.cumulative - peak) };
  });
  const maxDrawdown = drawdown.length ? Math.min(...drawdown.map((d) => d.drawdown)) : 0;

  // Recovery factor = net pnl / |max drawdown|
  const recoveryFactor = maxDrawdown === 0 ? (netPnL > 0 ? 999 : 0) : netPnL / Math.abs(maxDrawdown);

  // Consistency: stdev of daily pnl relative to mean -> 0-100 (lower spread = higher score)
  const dailyPnLs = days.map((d) => d.pnl);
  const meanDay = dailyPnLs.reduce((s, x) => s + x, 0) / (dailyPnLs.length || 1);
  const variance = dailyPnLs.reduce((s, x) => s + (x - meanDay) ** 2, 0) / (dailyPnLs.length || 1);
  const stdev = Math.sqrt(variance);
  const cv = Math.abs(meanDay) < 1e-9 ? 999 : stdev / Math.abs(meanDay);
  const consistency = clamp(100 - cv * 20, 0, 100);

  // Zella-style composite (0-100, six axes)
  const zellaAxes = {
    winPct: clamp(tradeWinPct, 0, 100),
    profitFactor: clamp(profitFactor * 25, 0, 100),       // PF of 4 → 100
    avgWinLoss: clamp(avgWinLoss * 33.33, 0, 100),         // 3:1 → 100
    recoveryFactor: clamp(recoveryFactor * 20, 0, 100),    // RF of 5 → 100
    maxDrawdown: clamp(100 - (Math.abs(maxDrawdown) / Math.max(Math.abs(netPnL), 1)) * 50, 0, 100),
    consistency,
  };
  const zellaScore =
    (zellaAxes.winPct +
      zellaAxes.profitFactor +
      zellaAxes.avgWinLoss +
      zellaAxes.recoveryFactor +
      zellaAxes.maxDrawdown +
      zellaAxes.consistency) / 6;

  // Scatter: trade time (hour of day on entry)
  const tradeTime = trades.map((t) => {
    const h = new Date(t.entry_time).getHours() + new Date(t.entry_time).getMinutes() / 60;
    return { hour: round(h, 2), pnl: round(t.pnl - (t.fees || 0)), symbol: t.symbol };
  });

  // Scatter: trade duration (seconds)
  const tradeDuration = trades.map((t) => {
    const sec = Math.max(1, differenceInSeconds(new Date(t.exit_time), new Date(t.entry_time)));
    return { durationSec: sec, pnl: round(t.pnl - (t.fees || 0)), symbol: t.symbol };
  });

  // Calendar: group by yyyy-mm-dd for last 12 weeks
  const calendar = days;

  // Account balance (cumulative + starting 0)
  const accountBalance = equityCurve.map((e) => ({ date: e.date, balance: e.cumulative }));

  return {
    netPnL: round(netPnL),
    grossPnL: round(grossPnL),
    totalFees: round(totalFees),
    tradeWinPct: round(tradeWinPct, 2),
    profitFactor: round(profitFactor, 2),
    dayWinPct: round(dayWinPct, 2),
    avgWinLoss: round(avgWinLoss, 2),
    avgWin: round(avgWin),
    avgLoss: round(avgLoss),
    totalTrades: trades.length,
    wins: wins.length,
    losses: losses.length,
    scratches: scratches.length,
    daysTraded: days.length,
    daysPositive,
    maxDrawdown: round(maxDrawdown),
    recoveryFactor: round(recoveryFactor, 2),
    zellaScore: round(zellaScore, 2),
    zellaAxes: Object.fromEntries(Object.entries(zellaAxes).map(([k, v]) => [k, round(v, 2)])),
    dailyPnL: days.map((d) => ({ date: d.date, pnl: round(d.pnl), trades: d.trades, wins: d.wins })),
    equityCurve,
    drawdown,
    calendar,
    accountBalance,
    tradeTime,
    tradeDuration,
  };
}

function clamp(n, lo, hi) {
  if (!isFinite(n)) return lo;
  return Math.max(lo, Math.min(hi, n));
}

function emptySummary() {
  return {
    netPnL: 0,
    grossPnL: 0,
    totalFees: 0,
    tradeWinPct: 0,
    profitFactor: 0,
    dayWinPct: 0,
    avgWinLoss: 0,
    avgWin: 0,
    avgLoss: 0,
    totalTrades: 0,
    wins: 0,
    losses: 0,
    scratches: 0,
    daysTraded: 0,
    daysPositive: 0,
    maxDrawdown: 0,
    recoveryFactor: 0,
    zellaScore: 0,
    zellaAxes: { winPct: 0, profitFactor: 0, avgWinLoss: 0, recoveryFactor: 0, maxDrawdown: 0, consistency: 0 },
    dailyPnL: [],
    equityCurve: [],
    drawdown: [],
    calendar: [],
    accountBalance: [],
    tradeTime: [],
    tradeDuration: [],
  };
}
