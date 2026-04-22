'use client';
import { ScatterChart, Scatter, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, Cell } from 'recharts';

export default function TradeTimePerformance({ data }) {
  return (
    <div className="panel p-4 h-full">
      <div className="flex items-center justify-between">
        <div className="panel-title">Trade time performance</div>
        <span className="muted">ⓘ</span>
      </div>
      <div className="h-[260px] mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ left: 0, right: 10, top: 10, bottom: 10 }}>
            <CartesianGrid stroke="#1e2230" />
            <XAxis
              type="number" dataKey="hour" name="Hour"
              domain={[4, 24]}
              ticks={[5, 7, 9, 11, 13, 15, 17, 19, 21, 23]}
              tickFormatter={(h) => `${String(Math.floor(h)).padStart(2, '0')}:00`}
              tick={{ fill: '#8a91a0', fontSize: 10 }}
            />
            <YAxis
              type="number" dataKey="pnl" name="PnL"
              tick={{ fill: '#8a91a0', fontSize: 10 }}
              tickFormatter={(v) => `$${v}`}
            />
            <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ background: '#191d26', border: '1px solid #232834' }} />
            <Scatter data={data}>
              {data.map((d, i) => (
                <Cell key={i} fill={d.pnl >= 0 ? '#2dd4a4' : '#ef4a5a'} />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
