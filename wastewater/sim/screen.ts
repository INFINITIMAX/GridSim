// L3: head loss over a bar screen (TU Delft, C = 0.7 for a clean screen). Pure TypeScript.

const G = 9.81;
const WIDTH_M = 1.2;
const OPEN_FRACTION = 0.5;
const C_DISCHARGE = 0.7;

/** The rake starts here (assumed). */
export const RAKE_START_MM = 150;
/** High-level alarm (assumed). */
export const HIGH_ALARM_MM = 300;

/** Head loss in mm at `qM3h`, with `clog` 0..0.9 of the open area blocked. */
export function screenLossMm(qM3h: number, clog: number): number {
  const v = qM3h / 3600 / WIDTH_M;
  const vBars = v / (OPEN_FRACTION * (1 - clog));
  return ((vBars * vBars - v * v) / (2 * G) / C_DISCHARGE) * 1000;
}
