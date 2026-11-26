// Alimentarea cu energie (lecția 11): valorile de control din docs/wastewater/spec.md, "Step 2", scrise de mână,
// plus parcurgerea exhaustivă a stărilor întreruptoarelor (blocajele nu pot fi ocolite prin nicio secvență de închideri permise).
import { afterEach, describe, expect, it, vi } from "vitest";
import { GEN_STEPS, PLANT_LOADS } from "../../wastewater/power";
import { autoSupply, tripLossOfMains, busSource, canClose, demand, genFaultKA, ioTotals, liveNets, shortCircuitKA } from "../../wastewater/sim/supply";
import type { Breaker, Supply } from "../../wastewater/sim/supply";

function near(actual: number, expected: number, tol: number, what = ""): void {
  expect(Math.abs(actual - expected), `${what} actual=${actual} expected=${expected} tol=${tol}`).toBeLessThanOrEqual(tol);
}

const BR: Breaker[] = ["Q1", "Q2", "Q3", "QG", "QC"];

function mk(t1: boolean, t2: boolean, gen: boolean, closed: Breaker[]): Supply {
  return {
    t1,
    t2,
    gen,
    closed: { Q1: closed.includes("Q1"), Q2: closed.includes("Q2"), Q3: closed.includes("Q3"), QG: closed.includes("QG"), QC: closed.includes("QC") },
  };
}
function withClosed(s: Supply, b: Breaker, v: boolean): Supply {
  return { ...s, closed: { ...s.closed, [b]: v } };
}
function openList(s: Supply): Breaker[] {
  return BR.filter((b) => s.closed[b]);
}

describe("autoSupply: cele patru stări automate", () => {
  it("ambele transformatoare: Q1, Q2, QC; generatorul oprit; bara A din T1, bara B din T2", () => {
    const s = autoSupply(true, true);
    expect(openList(s)).toEqual(["Q1", "Q2", "QC"]);
    expect([s.t1, s.t2, s.gen]).toEqual([true, true, false]);
    expect(busSource(s)).toEqual({ A: "T1", B: "T2" });
  });

  it("doar T1: Q1, Q3, QC; ambele bare din T1", () => {
    const s = autoSupply(true, false);
    expect(openList(s)).toEqual(["Q1", "Q3", "QC"]);
    expect([s.t1, s.t2, s.gen]).toEqual([true, false, false]);
    expect(busSource(s)).toEqual({ A: "T1", B: "T1" });
  });

  it("doar T2: Q2, Q3, QC; ambele bare din T2", () => {
    const s = autoSupply(false, true);
    expect(openList(s)).toEqual(["Q2", "Q3", "QC"]);
    expect([s.t1, s.t2, s.gen]).toEqual([false, true, false]);
    expect(busSource(s)).toEqual({ A: "T2", B: "T2" });
  });

  it("fără rețea: generatorul pornit, QG și Q3 închise, QC deschis; ambele bare de pe generator", () => {
    const s = autoSupply(false, false);
    expect(openList(s)).toEqual(["Q3", "QG"]);
    expect([s.t1, s.t2, s.gen]).toEqual([false, false, true]);
    expect(busSource(s)).toEqual({ A: "GEN", B: "GEN" });
  });
});

describe("busSource: cazuri la margine", () => {
  it("incomer închis dar transformator fără tensiune: bara nu e vie din el", () => {
    // Q1 închis, T1 mort, nimic altceva: bara A moartă, B moartă.
    expect(busSource(mk(false, true, false, ["Q1"]))).toEqual({ A: null, B: null });
  });

  it("T2 mort cu Q2 închis: bara B vine din T1 prin tie", () => {
    expect(busSource(mk(true, false, false, ["Q1", "Q2", "Q3"]))).toEqual({ A: "T1", B: "T1" });
  });

  it("tie închis fără nicio sursă: ambele bare moarte", () => {
    expect(busSource(mk(false, false, false, ["Q3"]))).toEqual({ A: null, B: null });
  });

  it("tie deschis: B nu primește de la A", () => {
    expect(busSource(mk(true, true, false, ["Q1"]))).toEqual({ A: "T1", B: null });
  });

  it("QG închis dar grupul nu merge: bara A moartă", () => {
    expect(busSource(mk(false, false, false, ["QG"])).A).toBeNull();
  });

  it("generatorul alimentează doar bara A direct; B doar prin tie", () => {
    expect(busSource(mk(false, false, true, ["QG"]))).toEqual({ A: "GEN", B: null });
  });
});

describe("canClose: fiecare blocaj, ambele sensuri", () => {
  function refused(s: Supply, b: Breaker): void {
    const r = canClose(s, b);
    expect(r.ok, `${b} trebuia refuzat`).toBe(false);
    expect(r.reason.trim(), `${b}: motiv gol`).not.toBe("");
  }
  function allowed(s: Supply, b: Breaker): void {
    expect(canClose(s, b).ok, `${b} trebuia permis: ${canClose(s, b).reason}`).toBe(true);
  }

  it("Q3: refuzat cu Q1 și Q2 închise (fără paralelare)", () => {
    refused(mk(true, true, false, ["Q1", "Q2"]), "Q3");
  });
  it("Q3: permis cu doar Q1 închis", () => {
    allowed(mk(true, true, false, ["Q1"]), "Q3");
  });
  it("Q3: permis cu generatorul pe bara A (QG închis)", () => {
    allowed(mk(false, false, true, ["QG"]), "Q3");
  });

  it("Q1: refuzat cu Q2 și Q3 închise", () => {
    refused(mk(true, true, false, ["Q2", "Q3"]), "Q1");
  });
  it("Q1: refuzat cu QG închis", () => {
    refused(mk(true, true, true, ["QG"]), "Q1");
  });
  it("Q1: refuzat când T1 nu are tensiune", () => {
    refused(mk(false, true, false, ["Q2"]), "Q1");
  });
  it("Q1: permis cu Q2 închis (fără tie, fără generator, T1 viu)", () => {
    allowed(mk(true, true, false, ["Q2"]), "Q1");
  });

  it("Q2: refuzat cu Q1 și Q3 închise", () => {
    refused(mk(true, true, false, ["Q1", "Q3"]), "Q2");
  });
  it("Q2: refuzat cu QG închis", () => {
    refused(mk(true, true, true, ["QG"]), "Q2");
  });
  it("Q2: refuzat când T2 nu are tensiune", () => {
    refused(mk(true, false, false, ["Q1"]), "Q2");
  });
  it("Q2: permis cu Q1 închis (T2 viu)", () => {
    allowed(mk(true, true, false, ["Q1"]), "Q2");
  });

  it("QG: refuzat cu Q1 închis", () => {
    refused(mk(true, true, true, ["Q1"]), "QG");
  });
  it("QG: refuzat cu Q2 închis", () => {
    refused(mk(true, true, true, ["Q2"]), "QG");
  });
  it("QG: refuzat când grupul nu merge", () => {
    refused(mk(false, false, false, []), "QG");
  });
  it("QG: permis cu Q1 și Q2 deschise și grupul pornit", () => {
    allowed(mk(false, false, true, []), "QG");
  });

  it("QC: refuzat când bara B e moartă", () => {
    refused(mk(true, true, false, ["Q1"]), "QC");
  });
  it("QC: refuzat când bara B e pe generator (prin tie)", () => {
    refused(mk(false, false, true, ["QG", "Q3"]), "QC");
  });
  it("QC: permis când bara B e din T2", () => {
    allowed(mk(true, true, false, ["Q1", "Q2"]), "QC");
  });
  it("QC: permis când bara B e din T1 prin tie", () => {
    allowed(mk(true, false, false, ["Q1", "Q3"]), "QC");
  });
});

describe("blocajele nu pot fi ocolite", () => {
  /** Încălcările invariantelor fizice; listă goală = stare permisă. */
  function violations(s: Supply): string[] {
    const c = s.closed;
    const v: string[] = [];
    if (c.Q1 && c.Q2 && c.Q3) v.push("Q1+Q2+Q3");
    if (c.QG && (c.Q1 || c.Q2)) v.push("QG cu Q1 sau Q2");
    if (c.Q1 && !s.t1) v.push("Q1 pe T1 mort");
    if (c.Q2 && !s.t2) v.push("Q2 pe T2 mort");
    if (c.QG && !s.gen) v.push("QG cu grupul oprit");
    return v;
  }
  function* allStates(): Generator<Supply> {
    for (const t1 of [false, true])
      for (const t2 of [false, true])
        for (const gen of [false, true])
          for (let mask = 0; mask < 32; mask++) yield mk(t1, t2, gen, BR.filter((_, i) => (mask >> i) & 1));
  }

  it("din orice stare validă (2^5 x stări transformatoare x generator), orice închidere permisă dă o stare validă", () => {
    let allowed = 0;
    let refused = 0;
    for (const s of allStates()) {
      if (violations(s).length) continue;
      for (const b of BR) {
        if (s.closed[b]) continue;
        const r = canClose(s, b);
        if (!r.ok) {
          refused++;
          expect(r.reason.trim(), `${b} refuzat fără motiv`).not.toBe("");
          continue;
        }
        allowed++;
        const post = withClosed(s, b, true);
        expect(violations(post), `${b} din ${JSON.stringify(s)}`).toEqual([]);
        if (b === "QC") expect(["T1", "T2"], `QC din ${JSON.stringify(s)}`).toContain(busSource(s).B);
      }
    }
    expect(allowed, "controlul testului: există închideri permise").toBeGreaterThan(50);
    expect(refused, "controlul testului: există închideri refuzate").toBeGreaterThan(50);
  });
});

describe("demand: valorile de control", () => {
  it("normal: total 403.60 kW / 431.16 kVA, bara A 180.05 / 191.87, bara B 223.55 / 239.30", () => {
    const d = demand(autoSupply(true, true));
    near(d.kW, 403.6, 0.01, "kW");
    near(d.kVA, 431.16, 0.01, "kVA");
    near(d.A.kW, 180.05, 0.01, "A kW");
    near(d.A.kVA, 191.87, 0.01, "A kVA");
    near(d.B.kW, 223.55, 0.01, "B kW");
    near(d.B.kVA, 239.3, 0.01, "B kVA");
  });

  it("normal, cu CHP: T1 0.3046, T2 0.2046, generatorul 0", () => {
    const d = demand(autoSupply(true, true));
    near(d.t1, 0.3046, 0.0002, "t1");
    near(d.t2, 0.2046, 0.0002, "t2");
    expect(d.gen).toBe(0);
  });

  it("pe generator: 270.95 kW, 290.74 kVA, încărcare 0.727, transformatoarele 0", () => {
    const d = demand(autoSupply(false, false));
    near(d.kW, 270.95, 0.01, "kW");
    near(d.kVA, 290.74, 0.01, "kVA");
    near(d.gen, 0.727, 0.0006, "gen");
    expect(d.t1).toBe(0);
    expect(d.t2).toBe(0);
    near(d.A.kW + d.B.kW, 270.95, 0.01, "A+B pe generator");
    expect(d.A.kW).toBeGreaterThan(0);
    expect(d.B.kW).toBeGreaterThan(0);
  });

  it("un transformator pierdut, cu CHP: 0.5007 pe T1 (T2 mort: 0); fără CHP (QC deschis) 0.6844", () => {
    const d = demand(autoSupply(true, false));
    near(d.t1, 0.5007, 0.0003, "t1 cu CHP");
    expect(d.t2).toBe(0);
    const open = demand(withClosed(autoSupply(true, false), "QC", false));
    near(open.t1, 0.6844, 0.0003, "t1 fără CHP");
  });

  it("CHP scade doar transformatorul care alimentează bara B: la T2 singur, T2 poartă reducerea", () => {
    const d = demand(autoSupply(false, true));
    near(d.t2, 0.5007, 0.0003, "t2");
    expect(d.t1).toBe(0);
  });

  it("CHP nu reduce nimic pe generator, nici dacă QC e închis cu forța", () => {
    const forced = demand(mk(false, false, true, ["QG", "Q3", "QC"]));
    near(forced.gen, 0.727, 0.0006, "gen");
  });

  it("kW/kVA sunt sarcina înainte de CHP: cu și fără QC aceleași valori", () => {
    const a = demand(autoSupply(true, true));
    const b = demand(withClosed(autoSupply(true, true), "QC", false));
    near(a.kW, b.kW, 1e-9);
    near(a.kVA, b.kVA, 1e-9);
  });

  it("o bară moartă are cerere zero", () => {
    // Q1 închis, tie deschis: B moartă.
    const d = demand(mk(true, true, false, ["Q1"]));
    expect(d.B).toEqual({ kW: 0, kVA: 0 });
    near(d.A.kW, 180.05, 0.01);
    near(d.kW, 180.05, 0.01);
    expect(d.t2).toBe(0);
    // Nimic închis: totul zero.
    const dead = demand(mk(true, true, false, []));
    expect(dead.kW).toBe(0);
    expect(dead.kVA).toBe(0);
    expect(dead.A).toEqual({ kW: 0, kVA: 0 });
    expect(dead.B).toEqual({ kW: 0, kVA: 0 });
    // Incomer închis pe transformator fără tensiune: bară moartă.
    const noVolt = demand(mk(false, true, false, ["Q1", "Q2"]));
    expect(noVolt.A).toEqual({ kW: 0, kVA: 0 });
    near(noVolt.B.kW, 223.55, 0.01);
  });
});

describe("demand: CHP nu coboară sub 0 kW", () => {
  afterEach(() => {
    vi.doUnmock("../../wastewater/power");
    vi.resetModules();
  });

  it("cu o sarcină de 50 kW pe B și CHP de 127 kW, transformatorul vede putere activă 0, nu negativă", async () => {
    vi.resetModules();
    vi.doMock("../../wastewater/power", async (orig) => {
      const real = await orig<typeof import("../../wastewater/power")>();
      return {
        ...real,
        PLANT_LOADS: [{ tag: "X-1", name: "test", drive: "DOL", kWA: 0, kWB: 50, genKW: 0, cosPhi: 0.8, src: ["assumed"] }],
      };
    });
    const m = await import("../../wastewater/sim/supply");
    const d = m.demand(mk(false, true, false, ["Q2", "QC"]));
    near(d.B.kW, 50, 1e-9, "sarcina B înainte de CHP");
    // Activ 0 după tăiere, reactiv 37.5 kvar rămâne: 37.5 / 630. Fără tăiere ar fi ~0.136.
    expect(d.t2).toBeGreaterThanOrEqual(0);
    near(d.t2, 37.5 / 630, 0.001, "t2");
  });
});

describe("curenți de scurtcircuit", () => {
  it("630 kVA, uk 4 %: 25.01 kA cu c = 1.1, 22.73 kA cu c = 1", () => {
    near(shortCircuitKA(630, 0.04), 25.01, 0.01);
    near(shortCircuitKA(630, 0.04, 1), 22.73, 0.01);
  });
  it("generatorul: 4.81 kA", () => {
    near(genFaultKA(), 4.81, 0.01);
  });
});

describe("ioTotals", () => {
  it("198 DI / 62 DO / 36 AI, cu rezervă 20 % rotunjită în sus: 238 / 75 / 44", () => {
    const t = ioTotals();
    expect([t.di, t.do, t.ai]).toEqual([198, 62, 36]);
    expect([t.diSpare, t.doSpare, t.aiSpare]).toEqual([238, 75, 44]);
  });
});

describe("GEN_STEPS", () => {
  it("suma treptelor = 270.95 = suma genKW din PLANT_LOADS", () => {
    const steps = GEN_STEPS.reduce((a, s) => a + s.kW, 0);
    const loads = PLANT_LOADS.reduce((a, l) => a + l.genKW, 0);
    near(steps, 270.95, 0.01, "trepte");
    near(loads, 270.95, 0.01, "genKW");
    near(steps, loads, 0.01, "trepte vs genKW");
  });
  it("timpii cresc strict, iar nicio treaptă nu depășește 30 % din 320 kW (96 kW)", () => {
    for (let i = 1; i < GEN_STEPS.length; i++) expect(GEN_STEPS[i]!.t, `treapta ${i}`).toBeGreaterThan(GEN_STEPS[i - 1]!.t);
    for (const s of GEN_STEPS) expect(s.kW, s.label).toBeLessThanOrEqual(96);
  });
});

describe("pierderea rețelei pe CHP", () => {
  it("QC se deschide când bara B nu mai e alimentată dintr-un trafo și rămâne închis altfel", () => {
    const normal = autoSupply(true, true);
    expect(tripLossOfMains(normal).closed.QC).toBe(true);
    const deadB = { ...normal, closed: { ...normal.closed, Q2: false } };
    expect(tripLossOfMains(deadB).closed.QC).toBe(false);
    const viaTie = { ...normal, closed: { ...normal.closed, Q2: false, Q3: true } };
    expect(tripLossOfMains(viaTie).closed.QC).toBe(true);
    const onGen = { ...autoSupply(false, false), closed: { Q1: false, Q2: false, Q3: true, QG: true, QC: true } };
    expect(tripLossOfMains(onGen).closed.QC).toBe(false);
  });
});

describe("ce fire au tensiune", () => {
  it("la un trafo pierdut, T1 e mort, dar bara A rămâne vie prin cuplă", () => {
    expect(liveNets(autoSupply(false, true))).toEqual({ A: true, B: true, T1: false, T2: true, GEN: false, CHP: true });
  });

  it("Q1 deschis de mână: bara A moare, deși trafo 1 are tensiune", () => {
    const s = autoSupply(true, true);
    const open = { ...s, closed: { ...s.closed, Q1: false } };
    expect(liveNets(open)).toEqual({ A: false, B: true, T1: true, T2: true, GEN: false, CHP: true });
  });

  it("pe generator: ambele bare vii, trafo-urile și CHP-ul moarte", () => {
    expect(liveNets(autoSupply(false, false))).toEqual({ A: true, B: true, T1: false, T2: false, GEN: true, CHP: false });
  });
});
