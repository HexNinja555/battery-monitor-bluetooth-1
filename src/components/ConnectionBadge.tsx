import React from 'react';
import { ConnectionState } from '@/types/battery';

interface Props {
  state: ConnectionState;
  deviceName?: string;
  onClick: () => void;
}

const ConnectionBadge: React.FC<Props> = ({ state, deviceName, onClick }) => {
  const config: Record<ConnectionState, { color: string; label: string; pulse: boolean }> = {
    disconnected: { color: '#EF4444', label: 'Disconnected', pulse: false },
    scanning: { color: '#3B82F6', label: 'Scanning', pulse: true },
    connecting: { color: '#F59E0B', label: 'Connecting', pulse: true },
    connected: { color: '#22C55E', label: deviceName || 'Connected', pulse: true },
    reconnecting: { color: '#F59E0B', label: 'Reconnecting', pulse: true },
  };
  const c = config[state];

  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2.5 rounded-full border border-white/10 bg-[#111827]/80 backdrop-blur px-4 py-2 transition-all hover:border-white/20"
    >
      <span className="relative flex h-2.5 w-2.5">
        {c.pulse && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75" style={{ background: c.color }} />
        )}
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />
      </span>
      <span className="text-sm font-medium text-slate-200 max-w-[140px] truncate">{c.label}</span>
    </button>
  );
};

export default ConnectionBadge;
