import React from 'react';
import { useAnimatedNumber } from '@/hooks/useAnimatedNumber';

interface Props {
  soc: number;
  charging: boolean;
}

function socColor(soc: number): string {
  if (soc <= 15) return '#EF4444';
  if (soc <= 35) return '#F59E0B';
  return '#22C55E';
}

const SocGauge: React.FC<Props> = ({ soc, charging }) => {
  const animated = useAnimatedNumber(soc, 900);
  const color = socColor(soc);
  const size = 260;
  const stroke = 16;
  const r = (size - stroke) / 2 - 14;
  const circ = 2 * Math.PI * r;
  const dash = (animated / 100) * circ;

  return (
    <div className="relative flex items-center justify-center select-none" style={{ width: size, height: size }}>
      <div
        className="absolute inset-6 rounded-full blur-2xl opacity-30 transition-colors duration-700"
        style={{ background: color }}
      />
      <svg width={size} height={size} className="relative -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#1f2937" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circ}`}
          style={{ transition: 'stroke 0.7s ease', filter: `drop-shadow(0 0 8px ${color})` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="flex items-baseline font-mono">
          <span className="text-6xl font-bold tabular-nums" style={{ color }}>
            {animated.toFixed(0)}
          </span>
          <span className="text-2xl ml-1 text-slate-400">%</span>
        </div>
        <span className="text-xs uppercase tracking-[0.3em] text-slate-500 mt-1">State of Charge</span>
        {charging && (
          <span className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-400 animate-pulse">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L3 14h7v8l10-12h-7z" /></svg>
            Charging
          </span>
        )}
      </div>
    </div>
  );
};

export default SocGauge;
