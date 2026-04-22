'use client';
import { useEffect, useState } from 'react';
import { format } from 'date-fns';

export default function RecentTrades() {
  const [tab, setTab] = useState('recent');
  const [trades, setTrades] = useState([]);

  useEffect(() => {
    fetch('/api/trades?limit=10')
      .then((r) => r.json())
      .then((j) => setTrades(j.trades || []));
  }, []);

  return (
    <div className="panel p-4 h-full flex flex-col">
      <div className="flex items-center gap-4 border-b border-border pb-2">
        <button
          onClick={() => setTab('recent')}
          className={`text-sm ${tab === 'recent' ? 'text-accent border-b-2 border-accent pb-1' : 'text-muted'}`}
        >
          Recent trades
        </button>
        <button
          onClick={() => setTab('open')}
          className={`text-sm ${tab === 'open' ? 'text-accent border-b-2 border-accent pb-1' : 'text-muted'}`}
        >
          Open positions
        </button>
      </div>
      <div className="mt-2 overflow-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left muted">
              <th className="py-2 font-medium">Close Date</th>
              <th className="py-2 font-medium">Symbol</th>
              <th className="py-2 font-medium text-right">Net P&L</th>
            </tr>
          </thead>
          <tbody>
            {trades.length === 0 && (
              <tr><td colSpan={3} className="py-4 text-center muted">No trades yet — upload a CSV</td></tr>
            )}
            {trades.map((t) => (
              <tr key={t.id} className="border-t border-border">
                <td className="py-2">{fmtDate(t.exit_time)}</td>
                <td className="py-2">{t.symbol}</td>
                <td className={`py-2 text-right ${t.pnl - (t.fees || 0) >= 0 ? 'text-success' : 'text-danger'}`}>
                  ${(t.pnl - (t.fees || 0)).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function fmtDate(s) {
  try { return format(new Date(s), 'MM/dd/yyyy'); } catch { return s; }
}
