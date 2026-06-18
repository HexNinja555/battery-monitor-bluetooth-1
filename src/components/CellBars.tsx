import React, { useState } from 'react';
import { CellData } from '@/types/battery';

interface Props {
  cells: CellData[];
  balancing: boolean;
  balancingCurrent: number;
}

const MIN_V = 2.9;
const MAX_V = 3.55;

const CellBars: React.FC<Props> = ({ cells, balancing, balancingCurrent }) => {
  const [selected, setSelected] = useState<number | null>(null);

  const voltages = cells.map((c) => c.voltage);
  const min = Math.min(...voltages);
  const max = Math.max(...voltages);
  const spread = max - min;
  const weakestIdx = voltages.indexOf(min);

  const cellColor = (v: number): string => {
    const diff = max - v;
    if (spread > 0.05 && diff > 0.03) return '#EF4444';
    if (spread > 0.025 && diff > 0.015) return '#F59E0B';
    return '#22C55E';
  };

  return (
    <div className="rounded-2xl border border-white/5 bg-[#111827]/80 backdrop-blur-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-200">Cell Voltages</h3>
          <p className="text-xs text-slate-500 font-mono">
            Δ {(spread * 1000).toFixed(0)} mV · weakest #{weakestIdx + 1}
          </p>
        </div>
        {balancing && (
          <span className="flex items-center gap-1.5 rounded-full bg-blue-500/15 px-3 py-1 text-xs font-medium text-blue-400">
            <span className="h-2 w-2 rounded-full bg-blue-400 animate-ping" />
            Balancing {balancingCurrent}mA
          </span>
        )}
      </div>

      <div className="flex items-end gap-2 h-40">
        {cells.map((cell, i) => {
          const pct = ((cell.voltage - MIN_V) / (MAX_V - MIN_V)) * 100;
          const color = cellColor(cell.voltage);
          const isWeak = i === weakestIdx;
          return (
            <button
              key={cell.index}
              onClick={() => setSelected(selected === i ? null : i)}
              className="flex-1 flex flex-col items-center justify-end h-full group"
            >
              <span className="text-[10px] font-mono text-slate-400 mb-1 tabular-nums">
                {cell.voltage.toFixed(2)}
              </span>
              <div className="relative w-full flex-1 rounded-t-md bg-slate-800/60 overflow-hidden flex items-end">
                <div
                  className="w-full rounded-t-md transition-all duration-700 ease-out"
                  style={{
                    height: `${Math.max(5, Math.min(100, pct))}%`,
                    background: `linear-gradient(to top, ${color}, ${color}aa)`,
                    boxShadow: isWeak ? `0 0 12px ${color}` : 'none',
                  }}
                />
              </div>
              <span className={`text-[10px] mt-1 font-medium ${selected === i ? 'text-white' : 'text-slate-500'}`}>
                {cell.index}
              </span>
            </button>
          );
        })}
      </div>

      {selected !== null && (
        <div className="mt-4 rounded-xl bg-black/30 border border-white/5 p-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-200">Cell #{cells[selected].index}</span>
            <span className="font-mono text-lg font-bold" style={{ color: cellColor(cells[selected].voltage) }}>
              {cells[selected].voltage.toFixed(3)} V
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-3 text-xs">
            <div className="text-slate-400">vs Pack Min: <span className="font-mono text-slate-200">+{((cells[selected].voltage - min) * 1000).toFixed(0)}mV</span></div>
            <div className="text-slate-400">vs Pack Max: <span className="font-mono text-slate-200">{((cells[selected].voltage - max) * 1000).toFixed(0)}mV</span></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CellBars;
