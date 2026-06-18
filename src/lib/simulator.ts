import { Telemetry, CellData, BleDevice } from '@/types/battery';

const CELL_COUNT = 8;
const NOMINAL_CELL = 3.3;

let socState = 78;
let modeTimer = 0;
let mode: 'charge' | 'discharge' | 'idle' = 'discharge';

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export function makeCells(soc: number, balancing: boolean): CellData[] {
  // base cell voltage from SOC (LiFePO4 roughly 3.0-3.45)
  const base = 3.0 + (soc / 100) * 0.45;
  const cells: CellData[] = [];
  for (let i = 0; i < CELL_COUNT; i++) {
    let drift = (Math.sin(Date.now() / 5000 + i) * 0.008);
    // introduce one weaker cell
    if (i === 5) drift -= 0.03;
    if (balancing && i === 5) drift += 0.012;
    cells.push({ index: i + 1, voltage: parseFloat((base + drift).toFixed(3)) });
  }
  return cells;
}

export function nextTelemetry(prev?: Telemetry): Telemetry {
  modeTimer += 1;
  if (modeTimer > 14) {
    modeTimer = 0;
    const r = Math.random();
    mode = r < 0.45 ? 'discharge' : r < 0.8 ? 'charge' : 'idle';
  }

  let current = 0;
  if (mode === 'charge') current = 12 + Math.sin(Date.now() / 3000) * 4;
  else if (mode === 'discharge') current = -(8 + Math.sin(Date.now() / 2500) * 5);
  else current = (Math.random() - 0.5) * 0.6;

  // update SOC
  socState = clamp(socState + current * 0.0025, 4, 100);

  const balancing = Math.abs(current) < 3 && socState > 90;
  const cells = makeCells(socState, balancing);
  const packVoltage = parseFloat(cells.reduce((s, c) => s + c.voltage, 0).toFixed(2));
  const power = parseFloat((packVoltage * current).toFixed(1));
  const totalAh = 100;
  const capacityAh = parseFloat(((socState / 100) * totalAh).toFixed(1));

  const baseTemp = mode === 'charge' ? 31 : 26;
  const mosfetTemp = parseFloat((baseTemp + Math.abs(current) * 0.15 + Math.sin(Date.now() / 8000) * 1.5).toFixed(1));
  const cellTemp = parseFloat((baseTemp - 3 + Math.sin(Date.now() / 9000) * 1.2).toFixed(1));

  return {
    packVoltage,
    current: parseFloat(current.toFixed(2)),
    power,
    soc: parseFloat(socState.toFixed(1)),
    cycleCount: 342,
    capacityAh,
    totalAh,
    cells,
    mosfetTemp,
    cellTemp,
    balancingCurrent: balancing ? Math.round(80 + Math.random() * 40) : 0,
    balancing,
    timestamp: Date.now(),
  };
}

export function initialTelemetry(): Telemetry {
  return nextTelemetry();
}

const deviceNames = [
  { name: 'JK-B2A8S30P', isBattery: true },
  { name: 'Element3-LFP100', isBattery: true },
  { name: 'JBD-SP04S034', isBattery: true },
  { name: 'Galaxy Buds', isBattery: false },
  { name: 'Unknown Device', isBattery: false },
  { name: 'JK_BMS_4B23', isBattery: true },
];

export function scanDevices(): BleDevice[] {
  return deviceNames.map((d, i) => ({
    id: `dev-${i}`,
    name: d.name,
    rssi: -(40 + Math.round(Math.random() * 45)),
    isBattery: d.isBattery,
  }));
}
