'use client';

import { format, subDays, startOfWeek, addDays } from 'date-fns';

// Github-style heatmap of daily pnl magnitude for the last ~12 weeks
export default function ProgressTracker({ dailyPnL, todayScore = 0, totalSteps = 0 }) {
  const weeks = 13;
  const today = new Date();
  const start = startOfWeek(subDays(today, weeks * 7 - 1), { weekStartsOn: 0 });

  const map = new Map(dailyPnL.map((d) => [d.date, d.pnl]));

  const grid = [];
  for (let w = 0; w < weeks; w++) {
    const col = [];
    for (let dow = 0; dow < 7; dow++) {
      const date = addDays(start, w * 7 + dow);
      const key = format(date, 'yyyy-MM-dd');
      col.push({ date: key, dow, pnl: map.get(key) ?? null });
    }
    grid.push(col);
  }

  const monthLabels = [];
  let lastMonth = null;
  grid.forEach((col, i) => {
    const d = new Date(col[0].date);
    const m = format(d, 'MMM');
    if (m !== lastMonth) {
      monthLabels.push({ i, label: m });
      lastMonth = m;
    }
  });

  return (
    <div className="panel p-4 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <div className="panel-title">Progress tracker</div>
        <a className="text-accent text-xs hover:underline" href="#" onClick={(e) => e.preventDefault()}>
          View more
        </a>
      </div>

      <div className="mt-3">
        <div className="grid grid-cols-[auto_1fr] gap-x-2">
          <div className="flex flex-col text-[10px] text-muted pt-4 gap-[3px]">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <span key={d} className="h-[14px] leading-[14px]">{d}</span>
            ))}
          </div>

          <div>
            <div className="flex justify-between text-[10px] text-muted h-4 relative">
              {monthLabels.map((m) => (
                <span key={m.i} className="absolute" style={{ left: `${(m.i / weeks) * 100}%` }}>
                  {m.label}
                </span>
              ))}
            </div>
            <div className="flex gap-[3px]">
              {grid.map((col, ci) => (
                <div key={ci} className="flex flex-col gap-[3px]">
                  {col.map((cell) => (
                    <div
                      key={cell.date}
                      title={`${cell.date}${cell.pnl !== null ? `: $${cell.pnl.toFixed(2)}` : ''}`}
                      className="w-[14px] h-[14px] rounded-[3px]"
                      style={{ background: cellColor(cell.pnl) }}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[10px] text-muted mt-3">
          <span>Less</span>
          {[null, 0.25, 0.5, 0.75, 1].map((v, i) => (
            <div key={i} className="w-3 h-3 rounded-[3px]" style={{ background: cellColor(v === null ? null : v * 500) }} />
          ))}
          <span>More</span>
        </div>
      </div>

      <div className="mt-auto pt-4 border-t border-border flex items-center justify-between">
        <div>
          <div className="muted">Today's score ⓘ</div>
          <div className="text-lg font-semibold">{todayScore}/{totalSteps}</div>
        </div>
        <button className="text-xs border border-border px-3 py-1.5 rounded-lg">Daily checklist</button>
      </div>
    </div>
  );
}

function cellColor(pnl) {
  if (pnl === null) return '#1a1f2a';
  if (pnl === 0) return '#232834';
  const mag = Math.min(1, Math.abs(pnl) / 1000);
  if (pnl > 0) {
    const alpha = 0.25 + mag * 0.75;
    return `rgba(45, 212, 164, ${alpha})`;
  }
  const alpha = 0.25 + mag * 0.75;
  return `rgba(239, 74, 90, ${alpha})`;
}
