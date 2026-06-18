import React from 'react';
import { AlertItem } from '@/types/battery';

interface Props {
  alerts: AlertItem[];
  onDismiss: (id: string) => void;
}

const AlertBanner: React.FC<Props> = ({ alerts, onDismiss }) => {
  if (alerts.length === 0) return null;
  const top = alerts[0];
  const critical = top.severity === 'critical';
  const color = critical ? '#EF4444' : '#F59E0B';

  return (
    <div
      className="relative overflow-hidden rounded-2xl border p-4 mb-4 animate-in slide-in-from-top-2"
      style={{ borderColor: `${color}55`, background: `${color}15` }}
    >
      <span
        className="absolute left-0 top-0 h-full w-1"
        style={{ background: color, boxShadow: `0 0 12px ${color}`, animation: 'pulse 1.5s infinite' }}
      />
      <div className="flex items-center justify-between gap-3 pl-2">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full" style={{ background: `${color}25`, color }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><path d="M12 9v4M12 17h.01" /></svg>
          </span>
          <div>
            <div className="text-sm font-semibold" style={{ color }}>
              {critical ? 'Critical Alert' : 'Warning'}
            </div>
            <div className="text-xs text-slate-300">{top.message}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {alerts.length > 1 && (
            <span className="rounded-full bg-black/30 px-2 py-0.5 text-xs text-slate-300">+{alerts.length - 1}</span>
          )}
          <button onClick={() => onDismiss(top.id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AlertBanner;
