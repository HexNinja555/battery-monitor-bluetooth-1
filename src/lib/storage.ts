import { Settings, KnownDevice } from '@/types/battery';

const SETTINGS_KEY = 'e3.settings.v1';
const DEVICES_KEY = 'e3.knownDevices.v1';

export const DEFAULT_SETTINGS: Settings = {
  tempUnit: 'C',
  refreshRate: 1500,
  deviceName: 'JK-B2A8S30P',
  debugMode: false,
  soundAlerts: true,
};

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadSettings(): Settings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  return { ...DEFAULT_SETTINGS, ...safeParse<Partial<Settings>>(localStorage.getItem(SETTINGS_KEY), {}) };
}

export function saveSettings(settings: Settings): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadKnownDevices(): KnownDevice[] {
  if (typeof window === 'undefined') return [];
  const list = safeParse<KnownDevice[]>(localStorage.getItem(DEVICES_KEY), []);
  return list.sort((a, b) => b.lastConnected - a.lastConnected);
}

export function saveKnownDevices(devices: KnownDevice[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(DEVICES_KEY, JSON.stringify(devices));
}

export function displayName(d: KnownDevice): string {
  return d.customName?.trim() ? d.customName : d.name;
}
