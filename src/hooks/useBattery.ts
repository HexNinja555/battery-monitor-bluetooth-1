import { useState, useEffect, useRef, useCallback } from 'react';
import { Telemetry, ConnectionState, BleDevice, AlertItem, HistoryPoint, Settings, KnownDevice } from '@/types/battery';
import { nextTelemetry } from '@/lib/simulator';
import { loadSettings, saveSettings, loadKnownDevices, saveKnownDevices, displayName } from '@/lib/storage';

function evalAlerts(t: Telemetry): AlertItem[] {
  const next: AlertItem[] = [];
  const add = (type: AlertItem['type'], severity: AlertItem['severity'], message: string) => {
    next.push({ id: type, type, severity, message, timestamp: Date.now() });
  };

  const maxCell = Math.max(...t.cells.map((c) => c.voltage));
  const minCell = Math.min(...t.cells.map((c) => c.voltage));
  if (maxCell > 3.5) add('overvoltage', 'critical', `Cell overvoltage detected: ${maxCell.toFixed(2)}V`);
  if (Math.abs(t.current) > 25) add('overcurrent', 'critical', `Overcurrent: ${Math.abs(t.current).toFixed(1)}A`);
  if (t.mosfetTemp > 45) add('temperature', 'warning', `High MOSFET temp: ${t.mosfetTemp.toFixed(1)}°C`);
  if (maxCell - minCell > 0.05) add('imbalance', 'warning', `Cell imbalance: ${((maxCell - minCell) * 1000).toFixed(0)}mV spread`);
  if (t.soc < 15) add('lowsoc', 'warning', `Low state of charge: ${t.soc.toFixed(0)}%`);
  return next;
}

export function useBattery() {
  const [connection, setConnection] = useState<ConnectionState>('disconnected');
  const [device, setDevice] = useState<BleDevice | null>(null);
  const [telemetry, setTelemetry] = useState<Telemetry | null>(null);
  const [history, setHistory] = useState<HistoryPoint[]>([]);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [settings, setSettingsState] = useState<Settings>(() => loadSettings());
  const [knownDevices, setKnownDevices] = useState<KnownDevice[]>(() => loadKnownDevices());
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const prevTel = useRef<Telemetry | undefined>(undefined);

  // Persist settings whenever they change
  const setSettings = useCallback((next: Settings | ((s: Settings) => Settings)) => {
    setSettingsState((prev) => {
      const resolved = typeof next === 'function' ? (next as (s: Settings) => Settings)(prev) : next;
      saveSettings(resolved);
      return resolved;
    });
  }, []);

  const persistDevices = useCallback((updater: (d: KnownDevice[]) => KnownDevice[]) => {
    setKnownDevices((prev) => {
      const updated = updater(prev).sort((a, b) => b.lastConnected - a.lastConnected);
      saveKnownDevices(updated);
      return updated;
    });
  }, []);

  const tick = useCallback(() => {
    const t = nextTelemetry(prevTel.current);
    prevTel.current = t;
    setTelemetry(t);
    setHistory((h) => [...h, { t: t.timestamp, voltage: t.packVoltage, current: t.current, soc: t.soc }].slice(-40));
    const raw = evalAlerts(t);
    setAlerts(raw.filter((a) => !dismissed.has(a.id)));
  }, [dismissed]);

  useEffect(() => {
    if (connection === 'connected') {
      tick();
      timerRef.current = setInterval(tick, settings.refreshRate);
      return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }
  }, [connection, settings.refreshRate, tick]);

  const rememberDevice = useCallback((dev: BleDevice) => {
    persistDevices((list) => {
      const existing = list.find((d) => d.id === dev.id);
      if (existing) {
        return list.map((d) =>
          d.id === dev.id
            ? { ...d, name: dev.name, lastRssi: dev.rssi, lastConnected: Date.now(), connectCount: d.connectCount + 1 }
            : d
        );
      }
      return [
        ...list,
        { id: dev.id, name: dev.name, lastRssi: dev.rssi, lastConnected: Date.now(), connectCount: 1 },
      ];
    });
  }, [persistDevices]);

  const connect = useCallback((dev: BleDevice) => {
    setConnection('connecting');
    setDevice(dev);
    rememberDevice(dev);
    // apply any saved custom name to the active device name in settings
    const known = knownDevices.find((d) => d.id === dev.id);
    const name = known ? displayName(known) : dev.name;
    setSettings((s) => ({ ...s, deviceName: name }));
    setTimeout(() => setConnection('connected'), 1800);
  }, [rememberDevice, knownDevices, setSettings]);

  // Reconnect to a previously paired device with one tap
  const reconnectKnown = useCallback((known: KnownDevice) => {
    connect({ id: known.id, name: known.name, rssi: known.lastRssi, isBattery: true });
  }, [connect]);

  const forgetDevice = useCallback((id: string) => {
    persistDevices((list) => list.filter((d) => d.id !== id));
  }, [persistDevices]);

  const renameDevice = useCallback((id: string, customName: string) => {
    persistDevices((list) => list.map((d) => (d.id === id ? { ...d, customName } : d)));
  }, [persistDevices]);

  const disconnect = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setConnection('disconnected');
    setTelemetry(null);
    setAlerts([]);
  }, []);

  const simulateReconnect = useCallback(() => {
    if (connection !== 'connected') return;
    setConnection('reconnecting');
    setTimeout(() => setConnection('connected'), 2200);
  }, [connection]);

  // When user renames the active device in Settings, persist it to the known list too
  const renameActiveDevice = useCallback((name: string) => {
    setSettings((s) => ({ ...s, deviceName: name }));
    if (device) renameDevice(device.id, name);
  }, [device, renameDevice, setSettings]);

  const dismissAlert = useCallback((id: string) => {
    setDismissed((d) => new Set(d).add(id));
    setAlerts((a) => a.filter((x) => x.id !== id));
  }, []);

  return {
    connection, setConnection, device, telemetry, history, alerts, settings, knownDevices,
    setSettings, connect, disconnect, simulateReconnect, dismissAlert,
    reconnectKnown, forgetDevice, renameActiveDevice,
  };
}
