import React from 'react';
import { Settings } from '@/types/battery';

interface Props {
  open: boolean;
  settings: Settings;
  onChange: (s: Settings) => void;
  onRenameDevice: (name: string) => void;
  onClose: () => void;
  onDisconnect: () => void;
}


const Toggle: React.FC<{ value: boolean; onChange: (v: boolean) => void }> = ({ value, onChange }) => (
  <button
    onClick={() => onChange(!value)}
    className="relative h-6 w-11 rounded-full transition-colors"
    style={{ background: value ? '#22C55E' : '#374151' }}
  >
    <span className="absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all" style={{ left: value ? '22px' : '2px' }} />
  </button>
);

const SettingsPanel: React.FC<Props> = ({ open, settings, onChange, onRenameDevice, onClose, onDisconnect }) => {

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-in fade-in" onClick={onClose}>
      <div
        className="h-full w-full max-w-sm overflow-y-auto border-l border-white/10 bg-[#0B1220] p-6 animate-in slide-in-from-right duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-slate-100">Settings & Calibration</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="space-y-5">
          <div>
            <label className="text-xs uppercase tracking-wider text-slate-500">Device Name</label>
            <input
              value={settings.deviceName}
              onChange={(e) => { onChange({ ...settings, deviceName: e.target.value }); onRenameDevice(e.target.value); }}
              className="mt-2 w-full rounded-xl border border-white/10 bg-[#111827] px-4 py-2.5 text-sm text-slate-100 outline-none focus:border-emerald-500/50"
            />
            <p className="mt-1.5 text-[11px] text-slate-600">Custom name is saved and remembered for this battery.</p>
          </div>


          <div className="flex items-center justify-between rounded-xl border border-white/5 bg-[#111827] p-4">
            <span className="text-sm text-slate-200">Temperature Unit</span>
            <div className="flex rounded-lg bg-black/40 p-1">
              {(['C', 'F'] as const).map((u) => (
                <button
                  key={u}
                  onClick={() => onChange({ ...settings, tempUnit: u })}
                  className={`px-3 py-1 text-sm rounded-md transition-colors ${settings.tempUnit === u ? 'bg-emerald-500 text-black font-semibold' : 'text-slate-400'}`}
                >
                  °{u}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-white/5 bg-[#111827] p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-200">Refresh Rate</span>
              <span className="font-mono text-sm text-emerald-400">{(settings.refreshRate / 1000).toFixed(1)}s</span>
            </div>
            <input
              type="range"
              min={500}
              max={3000}
              step={500}
              value={settings.refreshRate}
              onChange={(e) => onChange({ ...settings, refreshRate: Number(e.target.value) })}
              className="w-full accent-emerald-500"
            />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-white/5 bg-[#111827] p-4">
            <div>
              <div className="text-sm text-slate-200">Sound / Vibration Alerts</div>
              <div className="text-xs text-slate-500">Notify on critical events</div>
            </div>
            <Toggle value={settings.soundAlerts} onChange={(v) => onChange({ ...settings, soundAlerts: v })} />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-white/5 bg-[#111827] p-4">
            <div>
              <div className="text-sm text-slate-200">Debug Mode</div>
              <div className="text-xs text-slate-500">Show raw packet data</div>
            </div>
            <Toggle value={settings.debugMode} onChange={(v) => onChange({ ...settings, debugMode: v })} />
          </div>

          <button
            onClick={onDisconnect}
            className="w-full rounded-xl border border-red-500/30 bg-red-500/10 py-3 text-sm font-semibold text-red-400 transition-colors hover:bg-red-500/20"
          >
            Disconnect Device
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;
