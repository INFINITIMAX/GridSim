// L2: inlet pumping. Three pumps installed, at most two run. Pure TypeScript.

const RHO = 1000;
const G = 9.81;

export const PUMP_M3H = 1250;
export const HEAD_M = 8;
export const EFF = 0.65;

/** Electric power in kW to lift `qM3h` by HEAD_M. */
export function pumpPowerKW(qM3h: number): number {
  return (RHO * G * (qM3h / 3600) * HEAD_M) / EFF / 1000;
}

export interface LiftState {
  running: number;
  standbyUsed: boolean;
  capacityM3h: number;
  overflowM3h: number;
  powerKW: number;
  perPumpHz: number;
}

export function liftState(inflowM3h: number, failed: boolean): LiftState {
  const running = inflowM3h <= 0 ? 0 : Math.min(2, Math.ceil(inflowM3h / PUMP_M3H));
  const pumped = Math.min(inflowM3h, 2 * PUMP_M3H);
  return {
    running,
    standbyUsed: failed && running > 0,
    capacityM3h: running * PUMP_M3H,
    overflowM3h: Math.max(0, inflowM3h - 2 * PUMP_M3H),
    powerKW: pumpPowerKW(pumped),
    perPumpHz: running > 0 ? (50 * pumped) / (running * PUMP_M3H) : 0,
  };
}
