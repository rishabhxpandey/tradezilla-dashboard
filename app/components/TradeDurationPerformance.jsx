'use client';
import { ScatterChart, Scatter, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, Cell } from 'recharts';

function fmtDuration(sec) {
  if (sec < 60) return `${sec}s`;
  if (sec < 3600) return `${Math.floor(sec / 60)}m`;
  if (sec < 86400) return `${Math.floor(sec / 3600)}h`;
  return `${Math.floor(sec / 86400)}d`;
}

export default function TradeDurationPerformance({ data }) {
  return (
    <div className="panel p-4 h-full">
      <div className="flex items-center justify-between">
        <div className="panel-title">Trade duration performance</div>
        <span className="muted">ⓘ</span>
      </div>
      <div className="h-[260px] mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ left: 0, right: 10, top: 10, bottom: 10 }}>
            <CartesianGrid stroke="#1e2230" />
            <XAxis
              type="number" dataKey="durationSec" name="Duration"
              scale="log" domain={['auto', 'auto']}
              tickFormatter={fmtDuration}
              tick={{ fill: '#8a91a0', fontSize: 10 }}
            />
            <YAxis
              type="number" dataKey="pnl" name="PnL"
              tickFormatter={(v) => `$${v}`}
              tick={{ fill: '#8a91a0', fontSize: 10 }}
            />
            <Tooltip
              cursor={{ strokeDasharray: '3 3' }}
              contentStyle={{ background: '#191d26', border: '1px solid #232834' }}
              formatter={(v, name) => name === 'Duration' ? fmtDuration(v) : `$${Number(v).toFixed(2)}`}
            />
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
