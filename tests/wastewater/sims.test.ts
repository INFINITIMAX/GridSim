// Simulatoarele /wastewater/: valorile de control din docs/wastewater/spec.md, scrise de mână (nu citite din cod).
// Verificările externe față de BSM1 (W1) sunt teste separate, cu numele „BSM1: ...”.
import { describe, expect, it } from "vitest";
import { WATER_ORDER, isCorrectOrder } from "../../wastewater/sim/order";
import { PUMP_M3H, HEAD_M, EFF, pumpPowerKW, liftState } from "../../wastewater/sim/lift";
import { RAKE_START_MM, HIGH_ALARM_MM, screenLossMm } from "../../wastewater/sim/screen";
import { AVG_LIMIT, PEAK_LIMIT, Q_AVG, Q_PEAK, overflowRate } from "../../wastewater/sim/settling";
import { aerationKWhd, mixingKWhd, recyclePumpKWhd } from "../../wastewater/sim/aeration";
import { doTrace, blowerKW } from "../../wastewater/sim/doloop";
import { SLR_LIMIT, rasState } from "../../wastewater/sim/ras";
import { bankDose, banksNeeded } from "../../wastewater/sim/uv";
import { biogas } from "../../wastewater/sim/biogas";
import { roState } from "../../wastewater/sim/ro";

/** |actual - expected| <= tol, cu mesaj lizibil. */
function near(actual: number, expected: number, tol: number, what = ""): void {
  expect(Math.abs(actual - expected), `${what} actual=${actual} expected=${expected} tol=${tol}`).toBeLessThanOrEqual(tol);
}

describe("order", () => {
  // Scris de mână: aceasta E ordinea din lecția 1.
  const CORRECT = ["lift", "screens", "grit", "primary", "bio", "secondary", "filter", "uv"];

  it("WATER_ORDER are cele 8 trepte în ordinea corectă", () => {
    expect([...WATER_ORDER]).toEqual(CORRECT);
  });

  it("ordinea corectă trece", () => {
    expect(isCorrectOrder(CORRECT)).toBe(true);
  });

  it("orice pereche inversată pică (toate cele 28 de perechi)", () => {
    for (let i = 0; i < CORRECT.length; i++) {
      for (let j = i + 1; j < CORRECT.length; j++) {
        const p = [...CORRECT];
        [p[i], p[j]] = [p[j]!, p[i]!];
        expect(isCorrectOrder(p), `swap ${i}<->${j}`).toBe(false);
      }
    }
  });

  it("ordinea inversată pică", () => {
    expect(isCorrectOrder([...CORRECT].reverse())).toBe(false);
  });

  it("lungime greșită pică (prea scurtă, prea lungă, goală)", () => {
    expect(isCorrectOrder(CORRECT.slice(0, 7))).toBe(false);
    expect(isCorrectOrder([...CORRECT, "uv"])).toBe(false);
    expect(isCorrectOrder([])).toBe(false);
  });

  it("ID necunoscut sau duplicat pică, la lungimea corectă", () => {
    const unknown = [...CORRECT];
    unknown[3] = "pond";
    expect(isCorrectOrder(unknown)).toBe(false);
    const dup = [...CORRECT];
    dup[7] = "lift";
    expect(isCorrectOrder(dup)).toBe(false);
  });
});

describe("lift", () => {
  it("constantele: 1250 m3/h, 8 m, randament 0.65", () => {
    expect(PUMP_M3H).toBe(1250);
    expect(HEAD_M).toBe(8);
    expect(EFF).toBe(0.65);
  });

  it("pumpPowerKW(1250) = 41.92 kW", () => {
    near(pumpPowerKW(1250), 41.92, 0.01);
  });

  it("pumpPowerKW(18446/24) = 25.78 kW (debitul mediu BSM1)", () => {
    near(pumpPowerKW(18446 / 24), 25.78, 0.01);
  });

  it("pumpPowerKW(0) = 0 și e liniară în debit", () => {
    expect(pumpPowerKW(0)).toBe(0);
    near(pumpPowerKW(2500), 2 * pumpPowerKW(1250), 1e-9);
  });

  it("liftState(2600, false): preaplin 100 m3/h", () => {
    near(liftState(2600, false).overflowM3h, 100, 1e-9);
  });

  it("debit 0: nicio pompă, nicio putere, standby neutilizat chiar dacă A e defectă", () => {
    const s = liftState(0, true);
    expect(s.running).toBe(0);
    expect(s.standbyUsed).toBe(false);
    expect(s.capacityM3h).toBe(0);
    expect(s.overflowM3h).toBe(0);
    expect(s.powerKW).toBe(0);
    expect(s.perPumpHz).toBe(0);
  });

  it("debit 770 (implicit): o pompă, 30.8 Hz, capacitate 1250, fără standby", () => {
    const s = liftState(770, false);
    expect(s.running).toBe(1);
    expect(s.standbyUsed).toBe(false);
    expect(s.capacityM3h).toBe(1250);
    expect(s.overflowM3h).toBe(0);
    near(s.perPumpHz, 30.8, 1e-9);
    near(s.powerKW, pumpPowerKW(770), 1e-9);
  });

  it("pompa A defectă și debit > 0: standby folosit", () => {
    expect(liftState(770, true).standbyUsed).toBe(true);
    expect(liftState(770, true).running).toBe(1);
  });

  it("limita 1250 exact: încă o pompă, 50 Hz; 1251: două pompe, ~25 Hz fiecare", () => {
    const a = liftState(1250, false);
    expect(a.running).toBe(1);
    near(a.perPumpHz, 50, 1e-9);
    const b = liftState(1251, false);
    expect(b.running).toBe(2);
    near(b.perPumpHz, 50 * 1251 / 2500, 1e-9);
  });

  it("debit 2500 exact: două pompe, 50 Hz, fără preaplin, putere 83.84 kW", () => {
    const s = liftState(2500, false);
    expect(s.running).toBe(2);
    expect(s.capacityM3h).toBe(2500);
    expect(s.overflowM3h).toBe(0);
    near(s.perPumpHz, 50, 1e-9);
    near(s.powerKW, 83.84, 0.02);
  });

  it("peste 2500: pompele nu depășesc 2 în funcțiune, puterea e plafonată la debitul pompat", () => {
    const s = liftState(3000, false);
    expect(s.running).toBe(2);
    near(s.overflowM3h, 500, 1e-9);
    near(s.powerKW, liftState(2500, false).powerKW, 1e-9);
    near(s.perPumpHz, 50, 1e-9);
  });
});

describe("screen", () => {
  it("constantele: pornire greblă 150 mm, alarmă 300 mm", () => {
    expect(RAKE_START_MM).toBe(150);
    expect(HIGH_ALARM_MM).toBe(300);
  });

  it("q 1250, clog 0 -> 18.3 mm", () => {
    near(screenLossMm(1250, 0), 18.3, 0.2);
  });

  it("q 1250, clog 0.6 -> 146.3 mm", () => {
    near(screenLossMm(1250, 0.6), 146.3, 0.2);
  });

  it("q 1250, clog 0.65 trece de 150 mm (pornește grebla)", () => {
    expect(screenLossMm(1250, 0.65)).toBeGreaterThan(150);
  });

  it("pierderea crește cu colmatarea și cu debitul", () => {
    expect(screenLossMm(1250, 0.3)).toBeGreaterThan(screenLossMm(1250, 0.1));
    expect(screenLossMm(2500, 0.2)).toBeGreaterThan(screenLossMm(1250, 0.2));
  });

  it("colmatare maximă (0.9) la debit maxim trece de alarma de 300 mm", () => {
    expect(screenLossMm(2500, 0.9)).toBeGreaterThan(300);
  });

  it("debit 0: pierdere 0", () => {
    near(screenLossMm(0, 0.5), 0, 1e-9);
  });
});

describe("settling", () => {
  it("constantele: 41, 81, 18446, 60000", () => {
    expect(AVG_LIMIT).toBe(41);
    expect(PEAK_LIMIT).toBe(81);
    expect(Q_AVG).toBe(18446);
    expect(Q_PEAK).toBe(60000);
  });

  it("debit mediu, 2 bazine: 24.26 m3/(m2 d)", () => {
    near(overflowRate(18446, 2), 24.26, 0.01);
  });

  it("debit de vârf, 2 bazine: 78.92, sub limita de 81", () => {
    const r = overflowRate(60000, 2);
    near(r, 78.92, 0.01);
    expect(r).toBeLessThan(PEAK_LIMIT);
  });

  it("debit de vârf, un bazin: 157.8, peste limită", () => {
    const r = overflowRate(60000, 1);
    near(r, 157.8, 0.05);
    expect(r).toBeGreaterThan(PEAK_LIMIT);
  });

  it("debit mediu cu un singur bazin depășește limita medie de 41 (48.5)", () => {
    const r = overflowRate(18446, 1);
    near(r, 48.53, 0.05);
    expect(r).toBeGreaterThan(AVG_LIMIT);
  });

  it("debit 0 dă 0; viteza se înjumătățește la dublarea bazinelor", () => {
    expect(overflowRate(0, 2)).toBe(0);
    near(overflowRate(30000, 1), 2 * overflowRate(30000, 2), 1e-9);
  });
});

describe("aeration", () => {
  it("BSM1: kLa [0,0,240,240,84] -> 3341.4 kWh/d", () => {
    near(aerationKWhd([0, 0, 240, 240, 84]), 3341.4, 0.1);
  });

  it("BSM1: energia de amestec la acest punct -> 240 kWh/d", () => {
    near(mixingKWhd([0, 0, 240, 240, 84]), 240, 0.01);
  });

  it("BSM1: recyclePumpKWhd(55338, 18446, 385) -> 388.17 kWh/d", () => {
    near(recyclePumpKWhd(55338, 18446, 385), 388.17, 0.01);
  });

  it("kLa 240 în cele trei bazine aerate -> 4265.6 kWh/d = 177.7 kW", () => {
    const e = aerationKWhd([0, 0, 240, 240, 240]);
    near(e, 4265.6, 0.1);
    near(e / 24, 177.7, 0.05);
  });

  it("fără aer: energie de aerare 0, amestec în toate cele 5 bazine (719.88 kWh/d)", () => {
    expect(aerationKWhd([0, 0, 0, 0, 0])).toBe(0);
    near(mixingKWhd([0, 0, 0, 0, 0]), 719.88, 0.01);
  });

  it("amestecul: pragul e kLa < 20 (19.99 amestecă, 20 nu)", () => {
    near(mixingKWhd([0, 0, 240, 240, 19.99]) - mixingKWhd([0, 0, 240, 240, 20]), 0.005 * 1333 * 24, 0.01);
  });

  it("toate aerate: amestec 0", () => {
    expect(mixingKWhd([240, 240, 240, 240, 240])).toBe(0);
  });

  it("recirculare cu debite 0 = 0", () => {
    expect(recyclePumpKWhd(0, 0, 0)).toBe(0);
  });
});

describe("doloop", () => {
  it("doTrace: 181 de eșantioane (3 h, unul pe minut), pentru auto și manual", () => {
    expect(doTrace(1.5, true)).toHaveLength(181);
    expect(doTrace(1.5, false)).toHaveLength(181);
  });

  it("începe la C = 2 și kLa = 84 (primul eșantion), indiferent de sarcină", () => {
    for (const load of [0.5, 1, 3]) {
      for (const auto of [true, false]) {
        const first = doTrace(load, auto)[0]!;
        near(first.c, 2, 0.01, `c load ${load} auto ${auto}`);
        near(first.kla, 84, 0.5, `kla load ${load} auto ${auto}`);
      }
    }
  });

  it("perturbația vine abia la t = 5 min: primele 5 eșantioane (0..4) rămân 2.00 / 84", () => {
    const t = doTrace(3, false);
    for (let i = 0; i < 5; i++) {
      near(t[i]!.c, 2, 0.01, `c[${i}]`);
      near(t[i]!.kla, 84, 0.01, `kla[${i}]`);
    }
  });

  it("sarcină 1 (auto sau manual): rămâne la C 2.00 și kLa 84 până la capăt", () => {
    for (const auto of [true, false]) {
      const t = doTrace(1, auto);
      for (const s of t) {
        near(s.c, 2, 0.01);
        near(s.kla, 84, 0.5);
      }
    }
  });

  it("auto, sarcină 1.5: C revine la 2.00, kLa ajunge la 126", () => {
    const end = doTrace(1.5, true)[180]!;
    near(end.c, 2, 0.02);
    near(end.kla, 126, 1);
  });

  it("auto respinge perturbația: sarcină 0.5 -> C 2.00 și kLa 42", () => {
    const end = doTrace(0.5, true)[180]!;
    near(end.c, 2, 0.02);
    near(end.kla, 42, 1);
  });

  it("auto, sarcină 3: saturează la kLa 240, C = 8 - 1512/240 = 1.70", () => {
    const t = doTrace(3, true);
    const end = t[180]!;
    near(end.kla, 240, 0.01);
    near(end.c, 1.7, 0.02);
    for (const s of t) expect(s.kla).toBeLessThanOrEqual(240 + 1e-9);
  });

  it("auto: kLa rămâne în 0..240 și C >= 0 pe tot traseul", () => {
    for (const load of [0.5, 1.5, 3]) {
      for (const s of doTrace(load, true)) {
        expect(s.kla).toBeGreaterThanOrEqual(-1e-9);
        expect(s.kla).toBeLessThanOrEqual(240 + 1e-9);
        expect(s.c).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it("manual NU respinge perturbația: sarcină 1.5 -> C ajunge la 0, kLa rămâne 84", () => {
    const t = doTrace(1.5, false);
    near(t[180]!.c, 0, 1e-6);
    for (const s of t) near(s.kla, 84, 0.01);
  });

  it("manual, sarcină 0.5: C urcă la 8 - 252/84 = 5.00, kLa 84", () => {
    const end = doTrace(0.5, false)[180]!;
    near(end.c, 5, 0.02);
    near(end.kla, 84, 0.01);
  });

  it("blowerKW(84) = 3341.4/24 = 139.22 kW; blowerKW(240) = 177.73 kW", () => {
    near(blowerKW(84), 139.22, 0.01);
    near(blowerKW(240), 177.73, 0.01);
  });

  it("blowerKW(0) = bazinele 3 și 4 la 240: 118.49 kW", () => {
    near(blowerKW(0), 118.49, 0.01);
  });
});

describe("ras", () => {
  it("SLR_LIMIT = 171", () => {
    expect(SLR_LIMIT).toBe(171);
  });

  it("BSM1: X = 3269.84, R = 1 -> factor de îngroșare 1.9554", () => {
    near(rasState(3269.84, 1).factor, 1.9554, 0.0005);
  });

  it("BSM1: X = 3269.84, R = 1 -> încărcare 80.42 kg/(m2 d)", () => {
    near(rasState(3269.84, 1).slr, 80.42, 0.05);
  });

  it("R = 1: concentrația nămolului returnat xr ~ 6393.9 g/m3 și pompa 6.15 kW", () => {
    const s = rasState(3269.84, 1);
    near(s.xr, 6393.9, 1);
    near(s.pumpKW, 0.008 * 18446 / 24, 0.01);
  });

  it("factorul scade când returul crește (R 0.5 -> 1 -> 1.5)", () => {
    const f05 = rasState(3270, 0.5).factor;
    const f10 = rasState(3270, 1).factor;
    const f15 = rasState(3270, 1.5).factor;
    expect(f05).toBeGreaterThan(f10);
    expect(f10).toBeGreaterThan(f15);
    near(f05, 2.872, 0.01);
  });

  it("încărcarea de solide: X 6000, R 1.5 -> 184.5, peste limita 171; X 5000, R 1.5 -> 153.7, sub", () => {
    const hi = rasState(6000, 1.5).slr;
    near(hi, 184.46, 0.05);
    expect(hi).toBeGreaterThan(SLR_LIMIT);
    const lo = rasState(5000, 1.5).slr;
    near(lo, 153.72, 0.05);
    expect(lo).toBeLessThan(SLR_LIMIT);
  });

  it("pompa de retur e proporțională cu R", () => {
    near(rasState(3270, 1.5).pumpKW, 1.5 * rasState(3270, 1).pumpKW, 1e-9);
  });
});

describe("uv", () => {
  it("UVT 0.65, q 2500: doză 15.36 mJ/cm2 și 2 bănci", () => {
    near(bankDose(2500, 0.65), 15.36, 0.05);
    expect(banksNeeded(2500, 0.65)).toBe(2);
  });

  it("UVT 0.65, q 768.6 (debitul mediu): 1 bancă", () => {
    expect(banksNeeded(768.6, 0.65)).toBe(1);
  });

  it("peste 3 bănci: UVT 0.45 la 2500 m3/h cere 4 (nu e plafonat la 3)", () => {
    near(bankDose(2500, 0.45), 9.2, 0.1);
    expect(banksNeeded(2500, 0.45)).toBe(4);
  });

  it("doza scade cu debitul și crește cu transmitanța", () => {
    expect(bankDose(1250, 0.65)).toBeGreaterThan(bankDose(2500, 0.65));
    expect(bankDose(2500, 0.75)).toBeGreaterThan(bankDose(2500, 0.65));
  });

  it("numărul de bănci nu scade când debitul crește", () => {
    let prev = 0;
    for (let q = 200; q <= 2500; q += 100) {
      const n = banksNeeded(q, 0.55);
      expect(n, `q ${q}`).toBeGreaterThanOrEqual(prev);
      prev = n;
    }
  });
});

describe("biogas", () => {
  it("4000 kg/zi cu valorile implicite", () => {
    const b = biogas(4000);
    near(b.vsd, 1500, 1e-6);
    near(b.gas, 1350, 1e-6);
    near(b.ch4, 810, 1e-6);
    near(b.kWhChem, 8051.4, 0.05);
    near(b.kWhEl, 3059.5, 0.1);
    near(b.kWel, 127.5, 0.05);
  });

  it("căldura recuperată: 0.45 din energia chimică", () => {
    near(biogas(4000).kWhHeat, 0.45 * 8051.4, 0.1);
  });

  it("parametrii nu sunt ignorați: vsFraction 0.8, vsr 0.6 -> vsd 1920, gaz 1728", () => {
    const b = biogas(4000, 0.8, 0.6);
    near(b.vsd, 1920, 1e-6);
    near(b.gas, 1728, 1e-6);
  });

  it("zero solide -> zero peste tot", () => {
    const b = biogas(0);
    expect(b.gas).toBe(0);
    expect(b.kWel).toBe(0);
  });
});

describe("ro", () => {
  it("(100 m3/h, 0.8, 12 bar, 1000 mg/L)", () => {
    const r = roState(100, 0.8, 12, 1000);
    near(r.permeate, 80, 1e-9);
    near(r.concentrate, 20, 1e-9);
    near(r.concTds, 5000, 1e-6);
    near(r.osmotic, 3.85, 1e-6);
    near(r.drive, 8.15, 1e-6);
    near(r.sec, 0.5556, 0.0005);
    near(r.pumpKW, 44.4, 0.05);
  });

  it("recuperare 0.5, TDS 2000: concentratul are 4000 mg/L, permeatul 50", () => {
    const r = roState(100, 0.5, 12, 2000);
    near(r.concTds, 4000, 1e-6);
    near(r.permeate, 50, 1e-9);
  });

  it("energia specifică crește când recuperarea scade (aceeași presiune)", () => {
    expect(roState(100, 0.5, 12, 1000).sec).toBeGreaterThan(roState(100, 0.8, 12, 1000).sec);
  });

  it("puterea pompei nu depinde de recuperare", () => {
    near(roState(100, 0.5, 12, 1000).pumpKW, roState(100, 0.9, 12, 1000).pumpKW, 1e-9);
  });
});
