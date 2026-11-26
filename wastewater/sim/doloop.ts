// L6: the dissolved-oxygen loop of the last tank, dC/dt = kLa (8 - C) - OUR. Pure TypeScript.
import { aerationKWhd } from "./aeration";

const CS = 8;
const SETPOINT = 2;
const KLA_MAX = 240;
const KLA_OPEN = 84;
/** 84 x 6: the oxygen demand of the open-loop point of W1, in g/(m3 d). */
const OUR_NOMINAL = 504;
const TAU_S = 60;
const KP = 25;
const TI_D = 0.002;
const STEP_AT_S = 300;
const DURATION_S = 3 * 3600;
const DT_D = 1 / 86400;

export interface DoSample {
  c: number;
  kla: number;
}

const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));

/** 181 samples, one per minute. The load steps from 1 to `load` (0.5..3) at t = 5 min. */
export function doTrace(load: number, auto: boolean): DoSample[] {
  let c = SETPOINT;
  let k = KLA_OPEN;
  let integral = 0;
  const out: DoSample[] = [];
  for (let t = 0; t <= DURATION_S; t++) {
    if (t % 60 === 0) out.push({ c, kla: k });
    if (t === DURATION_S) break;
    const e = SETPOINT - c;
    let cmd = KLA_OPEN;
    if (auto) {
      const u = KLA_OPEN + KP * (e + integral / TI_D);
      cmd = clamp(u, 0, KLA_MAX);
      const windup = (u > KLA_MAX && e > 0) || (u < 0 && e < 0);
      if (!windup) integral += e * DT_D;
    }
    const our = OUR_NOMINAL * (t >= STEP_AT_S ? load : 1);
    c = Math.max(0, c + DT_D * (k * (CS - c) - our));
    k += (cmd - k) / TAU_S;
  }
  return out;
}

/** Electric power in kW of the two blowers when tanks 3 and 4 run at the maximum and tank 5 at `kla5`. */
export function blowerKW(kla5: number): number {
  return aerationKWhd([0, 0, KLA_MAX, KLA_MAX, kla5]) / 24;
}
