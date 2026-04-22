'use client';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { format } from 'date-fns';

export default function AccountBalance({ data }) {
  const fmtX = (d) => { try { return format(new Date(d), 'MM/dd/yy'); } catch { return d; } };
  const enriched = data.map((d) => ({ ...d, deposits: 0 }));
  return (
    <div className="panel p-4 h-full">
      <div className="flex items-center justify-between">
        <div className="panel-title">Account balance</div>
        <span className="muted">ⓘ</span>
      </div>
      <div className="h-[220px] mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={enriched} margin={{ left: 0, right: 10, top: 10, bottom: 0 }}>
            <CartesianGrid stroke="#1e2230" vertical={false} />
            <XAxis dataKey="date" tick={{ fill: '#8a91a0', fontSize: 10 }} tickFormatter={fmtX} />
            <YAxis tick={{ fill: '#8a91a0', fontSize: 10 }} tickFormatter={(v) => `$${v}`} />
            <Tooltip labelFormatter={fmtX} contentStyle={{ background: '#191d26', border: '1px solid #232834' }} />
            <Legend iconType="circle" wrapperStyle={{ fontSize: 10, color: '#8a91a0' }} />
            <Line type="monotone" name="Account Balance" dataKey="balance" stroke="#7c5cff" strokeWidth={2} dot={false} />
            <Line type="monotone" name="Deposits / Withdrawals" dataKey="deposits" stroke="#ef4a5a" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
