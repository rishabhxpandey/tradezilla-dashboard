'use client';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
} from 'recharts';

export default function ZellaScore({ score, axes }) {
  const data = [
    { axis: 'Win %', value: axes.winPct },
    { axis: 'Profit factor', value: axes.profitFactor },
    { axis: 'Avg win/loss', value: axes.avgWinLoss },
    { axis: 'Recovery factor', value: axes.recoveryFactor },
    { axis: 'Max drawdown', value: axes.maxDrawdown },
    { axis: 'Consistency', value: axes.consistency },
  ];

  const barColor = gradientForScore(score);

  return (
    <div className="panel p-4 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <div className="panel-title">Zella score</div>
        <span className="muted">ⓘ</span>
      </div>

      <div className="flex-1 mt-2 min-h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data} outerRadius="78%">
            <PolarGrid stroke="#2a2f3c" />
            <PolarAngleAxis dataKey="axis" tick={{ fill: '#8a91a0', fontSize: 10 }} />
            <Radar dataKey="value" stroke="#7c5cff" fill="#7c5cff" fillOpacity={0.35} />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-2">
        <div className="muted mb-1">Your Zella Score</div>
        <div className="flex items-center gap-3">
          <div className="text-2xl font-semibold">{score.toFixed(2)}</div>
          <div className="relative flex-1 h-2 rounded-full bg-gradient-to-r from-danger via-warn to-success">
            <div
              className="absolute -top-1 w-3 h-4 rounded-sm bg-white border border-border"
              style={{ left: `calc(${Math.min(100, Math.max(0, score))}% - 6px)` }}
            />
          </div>
        </div>
        <div className="flex justify-between muted mt-1">
          <span>0</span><span>20</span><span>40</span><span>60</span><span>80</span><span>100</span>
        </div>
      </div>
    </div>
  );
}

function gradientForScore(s) {
  if (s >= 70) return '#2dd4a4';
  if (s >= 40) return '#f3b94a';
  return '#ef4a5a';
}
