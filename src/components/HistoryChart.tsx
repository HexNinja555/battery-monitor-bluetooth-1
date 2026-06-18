import React from 'react';
import { HistoryPoint } from '@/types/battery';

interface Props {
  data: HistoryPoint[];
}

const HistoryChart: React.FC<Props> = ({ data }) => {
  const w = 600;
  const h = 140;
  const pad = 8;

  const buildPath = (key: 'voltage' | 'soc', min: number, max: number) => {
    if (data.length < 2) return '';
    return data
      .map((d, i) => {
        const x = pad + (i / (data.length - 1)) * (w - pad * 2);
        const norm = (d[key] - min) / (max - min || 1);
        const y = h - pad - norm * (h - pad * 2);
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  };

  const vMin = Math.min(...data.map((d) => d.voltage), 24);
  const vMax = Math.max(...data.map((d) => d.voltage), 29);

  return (
    <div className="rounded-2xl border border-white/5 bg-[#111827]/80 backdrop-blur-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-slate-200">Voltage & SOC Trend</h3>
        <div className="flex items-center gap-4 text-xs">
          <span className="flex items-center gap-1.5 text-slate-400"><span className="h-2 w-2 rounded-full bg-blue-400" />Voltage</span>
          <span className="flex items-center gap-1.5 text-slate-400"><span className="h-2 w-2 rounded-full bg-emerald-400" />SOC</span>
        </div>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ height: 140 }} preserveAspectRatio="none">
        <defs>
          <linearGradient id="vGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
          </linearGradient>
        </defs>
        {data.length >= 2 && (
          <>
            <path d={`${buildPath('voltage', vMin, vMax)} L${w - pad},${h} L${pad},${h} Z`} fill="url(#vGrad)" />
            <path d={buildPath('voltage', vMin, vMax)} fill="none" stroke="#3B82F6" strokeWidth="2" />
            <path d={buildPath('soc', 0, 100)} fill="none" stroke="#22C55E" strokeWidth="2" strokeDasharray="3 3" />
          </>
        )}
        {data.length < 2 && (
          <text x={w / 2} y={h / 2} fill="#475569" fontSize="13" textAnchor="middle">Collecting data…</text>
        )}
      </svg>
    </div>
  );
};

export default HistoryChart;
