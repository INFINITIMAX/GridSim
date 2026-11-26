// L9: biogas and the electricity from it. Pure TypeScript.

export interface Biogas {
  vsd: number;
  gas: number;
  ch4: number;
  kWhChem: number;
  kWhEl: number;
  kWhHeat: number;
  kWel: number;
}

/** `solidsKgD` dry solids per day; `vsFraction` volatile share; `vsr` share of it destroyed. */
export function biogas(solidsKgD: number, vsFraction = 0.75, vsr = 0.5): Biogas {
  const vsd = solidsKgD * vsFraction * vsr;
  const gas = 0.9 * vsd;
  const ch4 = 0.6 * gas;
  const kWhChem = 9.94 * ch4;
  const kWhEl = 0.38 * kWhChem;
  return { vsd, gas, ch4, kWhChem, kWhEl, kWhHeat: 0.45 * kWhChem, kWel: kWhEl / 24 };
}
