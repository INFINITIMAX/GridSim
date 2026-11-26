// L10: reverse osmosis, first estimate. Pure TypeScript.

export interface RoState {
  permeate: number;
  concentrate: number;
  concTds: number;
  osmotic: number;
  drive: number;
  sec: number;
  pumpKW: number;
}

/** Flows in m3/h, `recovery` 0..1, pressure in bar, salinity in mg/L. Pump efficiency 0.75 (assumed). */
export function roState(feedM3h: number, recovery: number, pressureBar: number, tdsMgL: number): RoState {
  const concTds = tdsMgL / (1 - recovery);
  const osmotic = (0.77 * concTds) / 1000;
  return {
    permeate: feedM3h * recovery,
    concentrate: feedM3h * (1 - recovery),
    concTds,
    osmotic,
    drive: pressureBar - osmotic,
    sec: pressureBar / (36 * 0.75 * recovery),
    pumpKW: (pressureBar * feedM3h) / (36 * 0.75),
  };
}
