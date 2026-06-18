import React from 'react';
import { useAnimatedNumber } from '@/hooks/useAnimatedNumber';

interface Props {
  label: string;
  value: number;
  unit: string;
  decimals?: number;
  color: string;
  icon: React.ReactNode;
  signed?: boolean;
}

const MetricTile: React.FC<Props> = ({ label, value, unit, decimals = 1, color, icon, signed }) => {
  const animated = useAnimatedNumber(value, 700);
  const display = signed && value > 0 ? `+${animated.toFixed(decimals)}` : animated.toFixed(decimals);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/5 bg-[#111827]/80 backdrop-blur-xl p-5 transition-all duration-300 hover:border-white/10 hover:-translate-y-0.5 group">
      <div
        className="absolute -top-10 -right-10 h-24 w-24 rounded-full blur-2xl opacity-20 transition-opacity group-hover:opacity-40"
        style={{ background: color }}
      />
      <div className="flex items-center justify-between">
        <span className="text-[11px] uppercase tracking-widest text-slate-400">{label}</span>
        <span className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: `${color}22`, color }}>
          {icon}
        </span>
      </div>
      <div className="mt-3 flex items-baseline gap-1.5 font-mono">
        <span className="text-3xl font-bold tabular-nums text-slate-100">{display}</span>
        <span className="text-sm text-slate-500">{unit}</span>
      </div>
    </div>
  );
};

export default MetricTile;
