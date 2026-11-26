// L5: energy of the BSM1 reactor (W1 p. 19). kLa values are per day, one per tank. Pure TypeScript.

/** Tank volumes in m3. */
export const VOL: readonly number[] = [1000, 1000, 1333, 1333, 1333];

/** Aeration energy in kWh/day. */
export function aerationKWhd(kla: readonly number[]): number {
  return (8 / (1.8 * 1000)) * VOL.reduce((sum, v, i) => sum + v * (kla[i] ?? 0), 0);
}

/** Mixing energy in kWh/day: 0.005 kW/m3 in the tanks where kLa < 20. */
export function mixingKWhd(kla: readonly number[]): number {
  return 24 * VOL.reduce((sum, v, i) => sum + ((kla[i] ?? 0) < 20 ? 0.005 * v : 0), 0);
}

/** Pumping energy in kWh/day for the internal recycle, the return and the waste flows (m3/day). */
export function recyclePumpKWhd(qa: number, qr: number, qw: number): number {
  return 0.004 * qa + 0.008 * qr + 0.05 * qw;
}
