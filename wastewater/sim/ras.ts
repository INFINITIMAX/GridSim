// L7: return sludge and the load on the final tanks (BSM1 flows). Pure TypeScript.

const AREA_M2 = 1500;
const XE = 12.5;
const QW = 385;
const Q = 18446;

/** Solids loading limit in kg/(m2 d): 35 lb/d/ft2 of the Ten States Standards. */
export const SLR_LIMIT = 171;

export interface RasState {
  qr: number;
  xr: number;
  factor: number;
  slr: number;
  pumpKW: number;
}

/** `mlss` in g/m3, `rasRatio` = return flow over inflow. */
export function rasState(mlss: number, rasRatio: number): RasState {
  const qr = rasRatio * Q;
  const xr = (mlss * (Q + qr) - (Q - QW) * XE) / (qr + QW);
  return {
    qr,
    xr,
    factor: xr / mlss,
    slr: (mlss * (Q + qr)) / AREA_M2 / 1000,
    pumpKW: (0.008 * qr) / 24,
  };
}
