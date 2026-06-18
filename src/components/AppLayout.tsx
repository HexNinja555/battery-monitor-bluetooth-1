import React, { useState } from 'react';
import { useBattery } from '@/hooks/useBattery';
import SocGauge from './SocGauge';
import MetricTile from './MetricTile';
import CellBars from './CellBars';
import ConnectionBadge from './ConnectionBadge';
import ScannerModal from './ScannerModal';
import AlertBanner from './AlertBanner';
import HistoryChart from './HistoryChart';
import SettingsPanel from './SettingsPanel';
import KnownDevices from './KnownDevices';


const VoltIcon = <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M13 2L3 14h7v8l10-12h-7z" /></svg>;
const CurrentIcon = <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 12h4l3-9 4 18 3-9h4" /></svg>;
const PowerIcon = <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 3" /></svg>;
const TempIcon = <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z" /></svg>;

const AppLayout: React.FC = () => {
  const {
    connection, device, telemetry, history, alerts, settings, knownDevices,
    setSettings, connect, disconnect, simulateReconnect, dismissAlert,
    reconnectKnown, forgetDevice, renameActiveDevice,
  } = useBattery();

  const [scannerOpen, setScannerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const isConnected = connection === 'connected';
  const charging = (telemetry?.current ?? 0) > 0.5;

  const toF = (c: number) => c * 1.8 + 32;
  const tempVal = (c: number) => settings.tempUnit === 'F' ? toF(c) : c;
  const tempUnit = `°${settings.tempUnit}`;

  return (
    <div className="min-h-screen bg-[#0B1220] text-slate-200" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-emerald-500/5 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-blue-500/5 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 py-6 md:px-6 md:py-8">
        {/* Header */}
        <header className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-lg shadow-emerald-500/30">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><rect x="2" y="7" width="16" height="10" rx="2" /><path d="M22 11v2M7 12h6" /></svg>
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight text-white">Element 3</h1>
              <p className="text-xs text-slate-500 -mt-0.5">Battery Monitor</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ConnectionBadge state={connection} deviceName={device?.name} onClick={() => !isConnected && setScannerOpen(true)} />
            {isConnected && (
              <button onClick={() => setSettingsOpen(true)} className="rounded-full border border-white/10 bg-[#111827]/80 p-2.5 text-slate-400 transition-colors hover:text-white">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>
              </button>
            )}
          </div>
        </header>

        {!isConnected ? (
          /* Disconnected hero */
          <div className="flex flex-col items-center justify-center text-center py-20">
            <div className="relative mb-8 flex h-40 w-40 items-center justify-center">
              <span className="absolute h-full w-full rounded-full border border-emerald-500/20 animate-ping" />
              <span className="absolute h-3/4 w-3/4 rounded-full border border-emerald-500/20" />
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#111827] border border-emerald-500/30 text-emerald-400 shadow-2xl shadow-emerald-500/20">
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="7" width="16" height="10" rx="2" /><path d="M22 11v2" /></svg>
              </span>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">No Battery Connected</h2>
            <p className="text-sm text-slate-400 max-w-xs mb-8">Connect to your JK BMS or Element 3 LiFePO4 battery to start live monitoring.</p>
            <button
              onClick={() => setScannerOpen(true)}
              className="flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 px-8 py-3.5 font-semibold text-black shadow-lg shadow-emerald-500/30 transition-transform hover:scale-105 active:scale-95"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M2 12a10 10 0 0 1 20 0" /><path d="M5 12a7 7 0 0 1 14 0" /><circle cx="12" cy="12" r="2" fill="currentColor" /></svg>
              Scan for Batteries
            </button>

            <KnownDevices devices={knownDevices} onReconnect={reconnectKnown} onForget={forgetDevice} />
          </div>

        ) : telemetry ? (
          <>
            <AlertBanner alerts={alerts} onDismiss={dismissAlert} />

            {/* Live mode bar */}
            <div className="flex items-center justify-between mb-5">
              <span className="flex items-center gap-2 text-xs font-medium text-emerald-400">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                LIVE · {(settings.refreshRate / 1000).toFixed(1)}s refresh
              </span>
              <button onClick={simulateReconnect} className="text-xs text-slate-500 hover:text-slate-300 transition-colors">
                Test reconnect
              </button>
            </div>

            {/* Gauge + Stats */}
            <div className="grid gap-5 lg:grid-cols-2 mb-5">
              <div className="flex flex-col items-center justify-center rounded-2xl border border-white/5 bg-[#111827]/80 backdrop-blur-xl p-6">
                <SocGauge soc={telemetry.soc} charging={charging} />
                <div className="grid grid-cols-3 gap-4 w-full mt-4 pt-4 border-t border-white/5 text-center">
                  <div>
                    <div className="font-mono text-base font-bold text-slate-100">{telemetry.capacityAh.toFixed(1)}</div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-500">Ah Remaining</div>
                  </div>
                  <div>
                    <div className="font-mono text-base font-bold text-slate-100">{telemetry.cycleCount}</div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-500">Cycles</div>
                  </div>
                  <div>
                    <div className="font-mono text-base font-bold text-slate-100">{telemetry.totalAh}</div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-500">Capacity Ah</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <MetricTile label="Pack Voltage" value={telemetry.packVoltage} unit="V" decimals={2} color="#3B82F6" icon={VoltIcon} />
                <MetricTile label="Current" value={telemetry.current} unit="A" decimals={2} color={charging ? '#22C55E' : '#F59E0B'} icon={CurrentIcon} signed />
                <MetricTile label="Power" value={telemetry.power} unit="W" decimals={0} color="#22C55E" icon={PowerIcon} signed />
                <MetricTile label="MOSFET Temp" value={tempVal(telemetry.mosfetTemp)} unit={tempUnit} decimals={1} color={telemetry.mosfetTemp > 45 ? '#EF4444' : '#3B82F6'} icon={TempIcon} />
              </div>
            </div>

            {/* Cells + secondary temps */}
            <div className="grid gap-5 lg:grid-cols-3 mb-5">
              <div className="lg:col-span-2">
                <CellBars cells={telemetry.cells} balancing={telemetry.balancing} balancingCurrent={telemetry.balancingCurrent} />
              </div>
              <div className="grid gap-4">
                <MetricTile label="Cell Temp" value={tempVal(telemetry.cellTemp)} unit={tempUnit} decimals={1} color="#3B82F6" icon={TempIcon} />
                <MetricTile label="Balance Current" value={telemetry.balancingCurrent} unit="mA" decimals={0} color="#22C55E" icon={CurrentIcon} />
              </div>
            </div>

            {/* History */}
            <HistoryChart data={history} />

            {/* Debug */}
            {settings.debugMode && (
              <pre className="mt-5 overflow-x-auto rounded-2xl border border-white/5 bg-black/50 p-4 text-[11px] font-mono text-emerald-300/80">
                {JSON.stringify(telemetry, null, 2)}
              </pre>
            )}
          </>
        ) : (
          <div className="text-center py-20 text-slate-500">Establishing connection…</div>
        )}
      </div>

      <ScannerModal open={scannerOpen} onClose={() => setScannerOpen(false)} onConnect={(d) => { connect(d); setScannerOpen(false); }} />
      <SettingsPanel
        open={settingsOpen}
        settings={settings}
        onChange={setSettings}
        onRenameDevice={renameActiveDevice}
        onClose={() => setSettingsOpen(false)}
        onDisconnect={() => { disconnect(); setSettingsOpen(false); }}
      />

    </div>
  );
};

export default AppLayout;
