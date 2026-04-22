'use client';

const fmtMoney = (n) => {
  const v = Math.abs(n);
  const s = v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${n < 0 ? '-' : ''}$${s}`;
};
const fmtPct = (n) => `${Number(n).toFixed(2)}%`;

export default function KpiRow({ m }) {
  return (
    <div className="grid grid-cols-5 gap-4 px-6 py-4">
      <Kpi
        title="Net P&L"
        value={fmtMoney(m.netPnL)}
        accent={m.netPnL >= 0 ? 'success' : 'danger'}
        sub={`${m.totalTrades} trades`}
      />
      <Kpi
        title="Trade win %"
        value={fmtPct(m.tradeWinPct)}
        gauge={{ value: m.tradeWinPct, wins: m.wins, losses: m.losses }}
      />
      <Kpi
        title="Profit factor"
        value={m.profitFactor >= 99 ? '∞' : m.profitFactor.toFixed(2)}
        ring={Math.min(m.profitFactor, 5) / 5}
      />
      <Kpi
        title="Day win %"
        value={fmtPct(m.dayWinPct)}
        gauge={{ value: m.dayWinPct, wins: m.daysPositive, losses: m.daysTraded - m.daysPositive }}
      />
      <Kpi
        title="Avg win/loss trade"
        value={m.avgWinLoss >= 99 ? '∞' : m.avgWinLoss.toFixed(2)}
        winLossBar={{ win: m.avgWin, loss: -m.avgLoss }}
      />
    </div>
  );
}

function Kpi({ title, value, sub, accent, gauge, ring, winLossBar }) {
  return (
    <div className="panel p-4 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="muted">{title}</span>
        <span className="muted">ⓘ</span>
      </div>
      <div className="flex items-end justify-between gap-2">
        <div>
          <div className={`kpi-value ${accent === 'success' ? 'text-success' : accent === 'danger' ? 'text-danger' : 'text-text'}`}>
            {value}
          </div>
          {sub && <div className="muted mt-0.5">{sub}</div>}
        </div>
        {gauge && <MiniGauge {...gauge} />}
        {ring !== undefined && <Ring progress={ring} />}
        {winLossBar && <WinLossBar {...winLossBar} />}
      </div>
    </div>
  );
}

function MiniGauge({ value, wins, losses }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value));
  const dash = (pct / 100) * c;
  return (
    <div className="relative w-[56px] h-[56px]">
      <svg width="56" height="56" viewBox="0 0 56 56">
        <circle cx="28" cy="28" r={r} fill="none" stroke="#232834" strokeWidth="5" />
        <circle
          cx="28" cy="28" r={r} fill="none"
          stroke="#2dd4a4" strokeWidth="5" strokeLinecap="round"
          strokeDasharray={`${dash} ${c - dash}`} transform="rotate(-90 28 28)"
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-[10px] text-muted">
        <div className="flex gap-1">
          <span className="text-success">{wins}</span>/<span className="text-danger">{losses}</span>
        </div>
      </div>
    </div>
  );
}

function Ring({ progress }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  const dash = Math.max(0, Math.min(1, progress)) * c;
  return (
    <svg width="56" height="56" viewBox="0 0 56 56">
      <circle cx="28" cy="28" r={r} fill="none" stroke="#232834" strokeWidth="5" />
      <circle
        cx="28" cy="28" r={r} fill="none"
        stroke="#7c5cff" strokeWidth="5" strokeLinecap="round"
        strokeDasharray={`${dash} ${c - dash}`} transform="rotate(-90 28 28)"
      />
    </svg>
  );
}

function WinLossBar({ win, loss }) {
  const max = Math.max(Math.abs(win), Math.abs(loss), 1);
  return (
    <div className="flex flex-col gap-1 w-[110px]">
      <div className="flex items-center gap-2 text-[10px]">
        <div className="h-1.5 flex-1 bg-[#1a2322] rounded-full overflow-hidden">
          <div className="h-full bg-success" style={{ width: `${(Math.abs(win) / max) * 100}%` }} />
        </div>
        <span className="text-success w-12 text-right">${Math.round(Math.abs(win))}</span>
      </div>
      <div className="flex items-center gap-2 text-[10px]">
        <div className="h-1.5 flex-1 bg-[#2a1a1d] rounded-full overflow-hidden">
          <div className="h-full bg-danger" style={{ width: `${(Math.abs(loss) / max) * 100}%` }} />
        </div>
        <span className="text-danger w-12 text-right">-${Math.round(Math.abs(loss))}</span>
      </div>
    </div>
  );
}
