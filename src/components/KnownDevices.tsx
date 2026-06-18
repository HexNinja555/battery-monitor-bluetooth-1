import React from 'react';
import { KnownDevice } from '@/types/battery';
import { displayName } from '@/lib/storage';

interface Props {
  devices: KnownDevice[];
  onReconnect: (d: KnownDevice) => void;
  onForget: (id: string) => void;
}

function rssiBars(rssi: number): number {
  if (rssi > -55) return 4;
  if (rssi > -67) return 3;
  if (rssi > -78) return 2;
  return 1;
}

function timeAgo(ts: number): string {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

const KnownDevices: React.FC<Props> = ({ devices, onReconnect, onForget }) => {
  if (devices.length === 0) return null;

  return (
    <div className="w-full max-w-md mt-10">
      <div className="flex items-center gap-2 mb-3 px-1">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2"><path d="M12 8v4l3 3" /><circle cx="12" cy="12" r="9" /></svg>
        <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-500">Known Devices</h3>
      </div>
      <div className="space-y-2">
        {devices.map((d) => {
          const bars = rssiBars(d.lastRssi);
          return (
            <div
              key={d.id}
              className="group flex items-center justify-between rounded-2xl border border-white/5 bg-[#111827]/80 backdrop-blur-xl p-3.5 transition-all hover:border-emerald-500/30"
            >
              <button onClick={() => onReconnect(d)} className="flex flex-1 items-center gap-3 text-left">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="16" height="10" rx="2" /><path d="M22 11v2" /></svg>
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-100 truncate">{displayName(d)}</div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    {timeAgo(d.lastConnected)} · {d.connectCount} connection{d.connectCount !== 1 ? 's' : ''}
                  </div>
                </div>
              </button>
              <div className="flex items-center gap-3 pl-2">
                <div className="flex items-end gap-0.5 h-4">
                  {[1, 2, 3, 4].map((b) => (
                    <span key={b} className="w-1 rounded-sm" style={{ height: `${b * 25}%`, background: b <= bars ? '#22C55E' : '#334155' }} />
                  ))}
                </div>
                <button
                  onClick={() => onReconnect(d)}
                  className="rounded-full bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-400 transition-colors hover:bg-emerald-500/25"
                >
                  Connect
                </button>
                <button
                  onClick={() => onForget(d.id)}
                  title="Forget device"
                  className="rounded-lg p-1.5 text-slate-600 transition-colors hover:bg-red-500/10 hover:text-red-400"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /></svg>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default KnownDevices;
