import React, { useEffect, useState } from 'react';
import { BleDevice } from '@/types/battery';
import { scanDevices } from '@/lib/simulator';

interface Props {
  open: boolean;
  onClose: () => void;
  onConnect: (device: BleDevice) => void;
}

function rssiBars(rssi: number): number {
  if (rssi > -55) return 4;
  if (rssi > -67) return 3;
  if (rssi > -78) return 2;
  return 1;
}

const ScannerModal: React.FC<Props> = ({ open, onClose, onConnect }) => {
  const [devices, setDevices] = useState<BleDevice[]>([]);
  const [scanning, setScanning] = useState(true);

  useEffect(() => {
    if (!open) return;
    setScanning(true);
    setDevices([]);
    const t1 = setTimeout(() => setDevices(scanDevices().filter((d) => d.isBattery)), 1200);
    const interval = setInterval(() => {
      setDevices(scanDevices().filter((d) => d.isBattery));
    }, 3000);
    const stop = setTimeout(() => setScanning(false), 9000);
    return () => {
      clearTimeout(t1);
      clearTimeout(stop);
      clearInterval(interval);
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0B1220] p-6 shadow-2xl animate-in zoom-in-95 duration-300">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-100">BLE Scanner</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Radar */}
        <div className="relative mx-auto mb-6 flex h-44 w-44 items-center justify-center">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="absolute rounded-full border border-emerald-500/30"
              style={{ width: `${(i + 1) * 33}%`, height: `${(i + 1) * 33}%` }}
            />
          ))}
          {scanning && (
            <span className="absolute h-full w-full rounded-full border-2 border-emerald-500/50 animate-ping" />
          )}
          <span className="absolute inset-0 rounded-full bg-gradient-to-tr from-emerald-500/0 via-emerald-500/20 to-emerald-500/0 origin-center animate-spin" style={{ animationDuration: '3s', maskImage: 'conic-gradient(from 0deg, transparent 0deg, black 60deg, transparent 90deg)' }} />
          <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 12a10 10 0 0 1 20 0" /><path d="M5 12a7 7 0 0 1 14 0" /><circle cx="12" cy="12" r="2" fill="currentColor" /></svg>
          </span>
        </div>

        <p className="text-center text-xs text-slate-500 mb-3">
          {scanning ? 'Scanning for JK BMS / Element 3 batteries…' : 'Scan complete'}
        </p>

        <div className="space-y-2 max-h-56 overflow-y-auto">
          {devices.length === 0 && scanning && (
            <div className="text-center text-sm text-slate-600 py-6">Searching nearby devices…</div>
          )}
          {devices.map((d) => {
            const bars = rssiBars(d.rssi);
            return (
              <button
                key={d.id}
                onClick={() => onConnect(d)}
                className="w-full flex items-center justify-between rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3.5 text-left transition-all hover:border-emerald-500/50 hover:bg-emerald-500/10 group"
                style={{ animation: 'pulse 2s infinite' }}
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="16" height="10" rx="2" /><path d="M22 11v2" /></svg>
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-slate-100">{d.name}</div>
                    <div className="text-[11px] font-mono text-slate-500">{d.rssi} dBm</div>
                  </div>
                </div>
                <div className="flex items-end gap-0.5 h-5">
                  {[1, 2, 3, 4].map((b) => (
                    <span
                      key={b}
                      className="w-1 rounded-sm"
                      style={{ height: `${b * 25}%`, background: b <= bars ? '#22C55E' : '#334155' }}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ScannerModal;
