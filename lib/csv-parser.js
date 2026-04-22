// CSV parsing for:
//   1. Thinkorswim "Account Statement" export (has multiple sections, we pair executions into trades)
//   2. Generic pre-paired trades CSV (one row per completed trade)
//
// The parser auto-detects which format by inspecting header rows.

import Papa from 'papaparse';

export function parseCsv(text) {
  // Thinkorswim account statements have multiple sections separated by blank lines and section titles
  // (e.g., "Account Trade History", "Account Order History", "P/L"). Detect by looking for those.
  if (/Account Trade History|Trade History/i.test(text)) {
    return parseThinkorswimStatement(text);
  }
  return parseGenericTrades(text);
}

// ---------------------------------------------------------------------------
// Generic format — one row per completed trade
// Supported columns (case-insensitive, flexible aliases):
//   symbol | ticker
//   side | direction            -> LONG | SHORT | BUY | SELL
//   qty | quantity | size | shares
//   entry_price | entry | buy_price | open_price
//   exit_price | exit | sell_price | close_price
//   entry_time | open_time | date_opened
//   exit_time | close_time | date_closed | date
//   pnl | p&l | profit | net_pnl
//   fees | commission | commissions
// ---------------------------------------------------------------------------
function parseGenericTrades(text) {
  const parsed = Papa.parse(text, { header: true, skipEmptyLines: true, transformHeader: (h) => h.trim() });
  const trades = [];
  const errors = [];

  for (const row of parsed.data) {
    try {
      const t = mapGenericRow(row);
      if (t) trades.push(t);
    } catch (e) {
      errors.push({ row, error: e.message });
    }
  }
  return { trades, errors, format: 'generic', sections: [] };
}

function mapGenericRow(row) {
  const g = (keys) => {
    for (const k of keys) {
      for (const rk of Object.keys(row)) {
        if (rk.toLowerCase().replace(/[\s_&/]/g, '') === k.toLowerCase().replace(/[\s_&/]/g, '')) {
          return row[rk];
        }
      }
    }
    return undefined;
  };

  const symbol = (g(['symbol', 'ticker']) || '').toString().trim().toUpperCase();
  if (!symbol) return null;

  let side = (g(['side', 'direction']) || 'LONG').toString().trim().toUpperCase();
  if (side === 'BUY') side = 'LONG';
  if (side === 'SELL') side = 'SHORT';
  if (side !== 'LONG' && side !== 'SHORT') side = 'LONG';

  const qty = parseFloat(g(['qty', 'quantity', 'size', 'shares']) || '0');
  const entry_price = parseFloat(g(['entry_price', 'entry', 'buy_price', 'open_price']) || '0');
  const exit_price = parseFloat(g(['exit_price', 'exit', 'sell_price', 'close_price']) || '0');
  const entry_time = toIso(g(['entry_time', 'open_time', 'date_opened']) || g(['date']));
  const exit_time = toIso(g(['exit_time', 'close_time', 'date_closed']) || g(['date']));

  const pnlRaw = g(['pnl', 'p&l', 'profit', 'net_pnl']);
  const pnl = pnlRaw !== undefined && pnlRaw !== '' ? parseFloat(String(pnlRaw).replace(/[$,]/g, ''))
    : computePnl(side, qty, entry_price, exit_price);

  const fees = parseFloat(String(g(['fees', 'commission', 'commissions']) || '0').replace(/[$,]/g, '')) || 0;

  return {
    symbol,
    side,
    qty: Math.abs(qty),
    entry_price,
    exit_price,
    entry_time,
    exit_time,
    pnl,
    fees,
    source: 'generic_csv',
    external_id: `${symbol}|${entry_time}|${exit_time}|${qty}`,
  };
}

function computePnl(side, qty, entry, exit) {
  const q = Math.abs(qty);
  return side === 'LONG' ? (exit - entry) * q : (entry - exit) * q;
}

// ---------------------------------------------------------------------------
// Thinkorswim Account Statement parser.
// The file has multiple sections delimited by blank lines and a header that
// looks like: "Account Trade History" / "Account Order History" / "P/L" / etc.
// We extract "Account Trade History" rows (executions) and pair them into
// completed round-trip trades with FIFO matching per symbol.
// ---------------------------------------------------------------------------
function parseThinkorswimStatement(text) {
  const sections = splitSections(text);
  const tradeSection =
    sections.find((s) => /Account Trade History/i.test(s.title)) ||
    sections.find((s) => /Trade History/i.test(s.title));

  if (!tradeSection) {
    return { trades: [], errors: [{ error: 'No Trade History section found' }], format: 'thinkorswim', sections: sections.map((s) => s.title) };
  }

  const rows = Papa.parse(tradeSection.body, { header: true, skipEmptyLines: true, transformHeader: (h) => h.trim() }).data;

  // Convert executions to a common shape
  const execs = [];
  for (const r of rows) {
    const symbol = (r.Symbol || '').toString().trim().toUpperCase();
    const side = (r.Side || '').toString().trim().toUpperCase(); // BUY or SELL
    const posEffect = (r['Pos Effect'] || '').toString().trim().toUpperCase(); // TO OPEN | TO CLOSE
    const qty = Math.abs(parseFloat(r.Qty || '0'));
    const price = parseFloat(String(r.Price || r['Net Price'] || '0').replace(/[$,]/g, ''));
    const execTime = toIso(r['Exec Time'] || r.Date || r['Execution Time']);
    if (!symbol || !execTime || !qty) continue;
    execs.push({ symbol, side, posEffect, qty, price, execTime, raw: r });
  }

  // Sort chronologically
  execs.sort((a, b) => a.execTime.localeCompare(b.execTime));

  // FIFO pair opens with closes per symbol
  const openQueues = new Map(); // symbol -> array of { side, qtyRemaining, price, time }
  const trades = [];

  for (const e of execs) {
    const q = openQueues.get(e.symbol) || [];
    const isOpen = e.posEffect ? e.posEffect.includes('OPEN') : q.length === 0;
    const isClose = e.posEffect ? e.posEffect.includes('CLOSE') : !isOpen;

    if (isOpen) {
      // Side BUY -> LONG open, SELL -> SHORT open
      const openSide = e.side === 'BUY' ? 'LONG' : 'SHORT';
      q.push({ side: openSide, qtyRemaining: e.qty, price: e.price, time: e.execTime });
      openQueues.set(e.symbol, q);
      continue;
    }

    if (isClose) {
      let remaining = e.qty;
      while (remaining > 0 && q.length > 0) {
        const head = q[0];
        const matchQty = Math.min(remaining, head.qtyRemaining);
        const side = head.side;
        const entry = head.price;
        const exit = e.price;
        const pnl = side === 'LONG' ? (exit - entry) * matchQty : (entry - exit) * matchQty;
        trades.push({
          symbol: e.symbol,
          side,
          qty: matchQty,
          entry_price: entry,
          exit_price: exit,
          entry_time: head.time,
          exit_time: e.execTime,
          pnl,
          fees: 0, // TOS statement separates fees in another section; keep 0 for now
          source: 'thinkorswim_csv',
          external_id: `${e.symbol}|${head.time}|${e.execTime}|${matchQty}|${entry}|${exit}`,
        });
        head.qtyRemaining -= matchQty;
        remaining -= matchQty;
        if (head.qtyRemaining <= 1e-9) q.shift();
      }
      openQueues.set(e.symbol, q);
    }
  }

  return { trades, errors: [], format: 'thinkorswim', sections: sections.map((s) => s.title) };
}

function splitSections(text) {
  // Sections in a TOS statement look like:
  //
  // Account Trade History
  // Exec Time,Spread,Side,Qty,Pos Effect,Symbol,...
  // 4/21/26 09:31:45,STOCK,BUY,+100,TO OPEN,SOXL,...
  // ...
  //
  // Cash Balance
  // Date,...
  //
  // We treat a non-empty line followed by a header line as a new section.
  const lines = text.split(/\r?\n/);
  const sections = [];
  let i = 0;
  while (i < lines.length) {
    // skip blanks
    while (i < lines.length && lines[i].trim() === '') i++;
    if (i >= lines.length) break;
    const title = lines[i].trim().replace(/,+$/, '');
    i++;
    // collect until blank line
    const body = [];
    while (i < lines.length && lines[i].trim() !== '') {
      body.push(lines[i]);
      i++;
    }
    sections.push({ title, body: body.join('\n') });
  }
  return sections;
}

// ---------------------------------------------------------------------------
function toIso(v) {
  if (!v) return new Date().toISOString();
  if (v instanceof Date) return v.toISOString();
  const s = String(v).trim();
  // Formats: "4/21/26 9:32:10", "4/21/2026 09:32:10", "2026-04-21T09:32:10", "2026-04-21 09:32:10"
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
  if (m) {
    let [_, mo, da, yr, hh, mm, ss] = m;
    const yyyy = yr.length === 2 ? (parseInt(yr, 10) >= 70 ? `19${yr}` : `20${yr}`) : yr;
    const iso = `${yyyy}-${pad(mo)}-${pad(da)}T${pad(hh || '0')}:${pad(mm || '0')}:${pad(ss || '0')}`;
    return iso;
  }
  const d = new Date(s);
  if (!isNaN(d.getTime())) return d.toISOString();
  return new Date().toISOString();
}

function pad(n) {
  return String(n).padStart(2, '0');
}
