'use client';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { format } from 'date-fns';

export default function DailyCumulativePnL({ data }) {
  const fmtX = (d) => {
    try { return format(new Date(d), 'MM/dd/yy'); } catch { return d; }
  };
  return (
    <div className="panel p-4 h-full">
      <div className="flex items-center justify-between">
        <div className="panel-title">Daily net cumulative P&L</div>
        <span className="muted">ⓘ</span>
      </div>
      <div className="h-[240px] mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ left: 0, right: 10, top: 10, bottom: 0 }}>
            <defs>
              <linearGradient id="greenFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2dd4a4" stopOpacity={0.55} />
                <stop offset="100%" stopColor="#2dd4a4" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#1e2230" vertical={false} />
            <XAxis dataKey="date" tick={{ fill: '#8a91a0', fontSize: 10 }} tickFormatter={fmtX} />
            <YAxis tick={{ fill: '#8a91a0', fontSize: 10 }} tickFormatter={(v) => `$${v}`} />
            <Tooltip
              formatter={(v) => [`$${Number(v).toFixed(2)}`, 'Cumulative']}
              labelFormatter={fmtX}
              contentStyle={{ background: '#191d26', border: '1px solid #232834' }}
            />
            <Area type="monotone" dataKey="cumulative" stroke="#2dd4a4" fill="url(#greenFill)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
