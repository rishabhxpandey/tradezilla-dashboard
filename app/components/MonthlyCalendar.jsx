'use client';
import { useMemo, useState } from 'react';
import {
  startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  addDays, addMonths, format, isSameMonth, parseISO,
} from 'date-fns';

export default function MonthlyCalendar({ dailyPnL }) {
  const [cursor, setCursor] = useState(() => startOfMonth(new Date()));

  const byDate = useMemo(() => {
    const m = new Map();
    for (const d of dailyPnL) m.set(d.date, d);
    return m;
  }, [dailyPnL]);

  const grid = useMemo(() => {
    const gridStart = startOfWeek(startOfMonth(cursor), { weekStartsOn: 0 });
    const gridEnd = endOfWeek(endOfMonth(cursor), { weekStartsOn: 0 });
    const weeks = [];
    let day = gridStart;
    while (day <= gridEnd) {
      const week = [];
      for (let i = 0; i < 7; i++) {
        week.push(day);
        day = addDays(day, 1);
      }
      weeks.push(week);
    }
    return weeks;
  }, [cursor]);

  const weekTotals = grid.map((wk) =>
    wk.reduce(
      (acc, d) => {
        const entry = byDate.get(format(d, 'yyyy-MM-dd'));
        if (entry && isSameMonth(d, cursor)) {
          acc.pnl += entry.pnl;
          acc.days += 1;
        }
        return acc;
      },
      { pnl: 0, days: 0 },
    ),
  );

  const monthTotal = weekTotals.reduce((s, w) => s + w.pnl, 0);
  const monthDays = weekTotals.reduce((s, w) => s + w.days, 0);

  return (
    <div className="panel p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => setCursor(addMonths(cursor, -1))} className="text-muted hover:text-text">◀</button>
          <div className="font-semibold">{format(cursor, 'MMMM yyyy')}</div>
          <button onClick={() => setCursor(addMonths(cursor, 1))} className="text-muted hover:text-text">▶</button>
          <button
            onClick={() => setCursor(startOfMonth(new Date()))}
            className="ml-2 text-xs border border-border rounded px-2 py-1 text-muted hover:text-text"
          >
            This month
          </button>
        </div>
        <div className="text-xs text-muted">
          Monthly stats: <span className={monthTotal >= 0 ? 'text-success' : 'text-danger'}>${monthTotal.toFixed(2)}</span>
          <span className="ml-3">{monthDays} days</span>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-[repeat(7,minmax(0,1fr))_110px] gap-1 text-xs">
        {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d) => (
          <div key={d} className="muted text-center py-1">{d}</div>
        ))}
        <div className="muted"></div>

        {grid.map((wk, wi) => (
          <CalendarRow key={wi} wk={wk} cursor={cursor} byDate={byDate} weekNumber={wi + 1} total={weekTotals[wi]} />
        ))}
      </div>
    </div>
  );
}

function CalendarRow({ wk, cursor, byDate, weekNumber, total }) {
  return (
    <>
      {wk.map((d) => {
        const key = format(d, 'yyyy-MM-dd');
        const entry = byDate.get(key);
        const inMonth = isSameMonth(d, cursor);
        const pnl = entry?.pnl;
        const bg = !inMonth
          ? 'bg-transparent'
          : pnl == null
          ? 'bg-panel2/40'
          : pnl >= 0
          ? 'bg-success/10 border-success/40'
          : 'bg-danger/10 border-danger/40';
        return (
          <div key={key} className={`aspect-[1.1/1] rounded-md border border-border/60 p-1.5 text-[11px] ${bg} ${!inMonth ? 'opacity-30' : ''}`}>
            <div className="flex justify-between items-start text-muted">
              <span>{format(d, 'd')}</span>
              {entry && <span className="w-1.5 h-1.5 rounded-full bg-accent" />}
            </div>
            {entry && inMonth && (
              <div className="mt-1">
                <div className={pnl >= 0 ? 'text-success font-semibold' : 'text-danger font-semibold'}>
                  {fmtShort(pnl)}
                </div>
                <div className="muted">{entry.trades} trade{entry.trades !== 1 ? 's' : ''}</div>
                <div className="muted">0R, {Math.round((entry.wins / entry.trades) * 100)}.0%</div>
              </div>
            )}
          </div>
        );
      })}

      <div className="rounded-md border border-border bg-panel2/50 p-2 text-[11px]">
        <div className="muted">Week {weekNumber}</div>
        <div className={total.pnl >= 0 ? 'text-success font-semibold' : 'text-danger font-semibold'}>
          {fmtShort(total.pnl)}
        </div>
        <div className="muted mt-0.5">{total.days} days</div>
      </div>
    </>
  );
}

function fmtShort(n) {
  const abs = Math.abs(n);
  if (abs >= 1000) return `${n < 0 ? '-' : ''}$${(abs / 1000).toFixed(2)}K`;
  return `${n < 0 ? '-' : ''}$${abs.toFixed(0)}`;
}
