'use client';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { format } from 'date-fns';

export default function NetDailyPnL({ data }) {
  const fmtX = (d) => {
    try { return format(new Date(d), 'MM/dd/yy'); } catch { return d; }
  };
  return (
    <div className="panel p-4 h-full">
      <div className="flex items-center justify-between">
        <div className="panel-title">Net daily P&L</div>
        <span className="muted">ⓘ</span>
      </div>
      <div className="h-[240px] mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ left: 0, right: 10, top: 10, bottom: 0 }}>
            <CartesianGrid stroke="#1e2230" vertical={false} />
            <XAxis dataKey="date" tick={{ fill: '#8a91a0', fontSize: 10 }} tickFormatter={fmtX} />
            <YAxis tick={{ fill: '#8a91a0', fontSize: 10 }} tickFormatter={(v) => `$${v}`} />
            <Tooltip
              formatter={(v) => [`$${Number(v).toFixed(2)}`, 'Daily']}
              labelFormatter={fmtX}
              contentStyle={{ background: '#191d26', border: '1px solid #232834' }}
            />
            <Bar dataKey="pnl" radius={[3, 3, 0, 0]}>
              {data.map((d, i) => (
                <Cell key={i} fill={d.pnl >= 0 ? '#2dd4a4' : '#ef4a5a'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
