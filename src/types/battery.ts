export interface CellData {
  index: number;
  voltage: number; // in volts
}

export interface Telemetry {
  packVoltage: number; // V
  current: number; // A (positive=charge, negative=discharge)
  power: number; // W
  soc: number; // %
  cycleCount: number;
  capacityAh: number; // remaining Ah
  totalAh: number;
  cells: CellData[];
  mosfetTemp: number; // C
  cellTemp: number; // C
  balancingCurrent: number; // mA
  balancing: boolean;
  timestamp: number;
}

export type ConnectionState = 'disconnected' | 'scanning' | 'connecting' | 'connected' | 'reconnecting';

export interface BleDevice {
  id: string;
  name: string;
  rssi: number; // dBm
  isBattery: boolean;
}

export interface KnownDevice {
  id: string;
  name: string; // original advertised name
  customName?: string; // user-assigned name
  lastRssi: number;
  lastConnected: number; // timestamp
  connectCount: number;
}


export interface AlertItem {
  id: string;
  type: 'overvoltage' | 'overcurrent' | 'temperature' | 'imbalance' | 'lowsoc';
  severity: 'warning' | 'critical';
  message: string;
  timestamp: number;
}

export interface HistoryPoint {
  t: number;
  voltage: number;
  current: number;
  soc: number;
}

export interface Settings {
  tempUnit: 'C' | 'F';
  refreshRate: number; // ms
  deviceName: string;
  debugMode: boolean;
  soundAlerts: boolean;
}
