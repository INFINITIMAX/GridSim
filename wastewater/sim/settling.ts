// L4: surface overflow rate of the primary tanks, two round tanks D = 22 m. Pure TypeScript.

const RADIUS_M = 11;

export const AVG_LIMIT = 41;
/** 72.21 of the Ten States Standards, rounded. */
export const PEAK_LIMIT = 81;
export const Q_AVG = 18446;
/** Storm peak, read off W1 fig. 4. */
export const Q_PEAK = 60000;

/** Overflow rate in m3/(m2 day). */
export function overflowRate(qM3d: number, tanks: number): number {
  return qM3d / (tanks * Math.PI * RADIUS_M * RADIUS_M);
}
