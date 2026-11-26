// L8: UV dose of the channel. Three banks of 2.6 m3 and 15 kW, I0 = 10 mW/cm2 (all assumed). Pure TypeScript.

export const BANKS = 3;
export const BANK_M3 = 2.6;
export const BANK_KW = 15;
/** Target dose in mJ/cm2 (TCEQ draft). */
export const TARGET_MJ = 30;

const I0 = 10;
const PATH_CM = 5;

/** Mean intensity in mW/cm2 over the 5 cm path; `uvt` is the transmittance, 0..1. */
export function avgIntensity(uvt: number): number {
  const a = -Math.log(uvt);
  return (I0 * (1 - Math.exp(-PATH_CM * a))) / (PATH_CM * a);
}

/** Dose of one bank in mJ/cm2. */
export function bankDose(qM3h: number, uvt: number): number {
  return (avgIntensity(uvt) * BANK_M3) / (qM3h / 3600);
}

/** Banks needed for TARGET_MJ; may be more than BANKS. */
export function banksNeeded(qM3h: number, uvt: number): number {
  return Math.ceil(TARGET_MJ / bankDose(qM3h, uvt));
}
