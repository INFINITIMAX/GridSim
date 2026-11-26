// Cifrele afișate în tab-ul Power („basis”) trebuie să fie cele din simulatoare, nu doar asemănătoare.
import { describe, expect, it } from "vitest";
import { LESSONS, STEP_LABELS } from "../../wastewater/content";
import { PLANT_LOADS, TRAFO_KVA, TRAFO_UK } from "../../wastewater/power";
import { autoSupply, demand, genFaultKA, ioTotals, shortCircuitKA } from "../../wastewater/sim/supply";
import type { Supply } from "../../wastewater/sim/supply";
import { aerationKWhd, recyclePumpKWhd } from "../../wastewater/sim/aeration";
import { biogas } from "../../wastewater/sim/biogas";
import { pumpPowerKW } from "../../wastewater/sim/lift";
import { WATER_ORDER } from "../../wastewater/sim/order";
import { roState } from "../../wastewater/sim/ro";

const basis = (n: number, tag: string) =>
  LESSONS.find((l) => l.n === n)?.loads.find((x) => x.tag.startsWith(tag))?.basis ?? "";

describe("basis = simulator", () => {
  it.each([
    ["P-101, lecția 1", 1, "P-101", pumpPowerKW(1250).toFixed(1)],
    ["P-101, lecția 2", 2, "P-101", pumpPowerKW(1250).toFixed(1)],
    ["B-501", 6, "B-501", (aerationKWhd([0, 0, 240, 240, 240]) / 24).toFixed(1)],
    ["P-402", 5, "P-402", ((0.004 * 55338) / 24).toFixed(1)],
    ["P-601", 7, "P-601", ((0.008 * 1.5 * 18446) / 24).toFixed(1)],
    ["P-602", 7, "P-602", ((0.05 * 385) / 24).toFixed(1)],
    ["G-904", 9, "G-904", Math.floor(biogas(4000).kWel).toString()],
    ["P-A02", 10, "P-A02", roState(100, 0.8, 12, 1000).pumpKW.toFixed(1)],
  ])("%s", (_name, n, tag, value) => {
    expect(basis(n as number, tag as string)).toContain(value);
  });

  it("fiecare pas al exercițiului de ordonare are etichetă", () => {
    expect(Object.keys(STEP_LABELS).sort()).toEqual([...WATER_ORDER].sort());
  });
});

describe("lecțiile 11 și 12: cifrele scrise = rezultatele rotunjite din sim/supply.ts", () => {
  const textOf = (n: number) => {
    const l = LESSONS.find((x) => x.n === n)!;
    return [l.intro.text, ...l.rows.map((r) => r.text), ...l.parts.map((p) => p.text), ...l.loops.map((x) => x.text), ...l.loads.map((x) => x.basis)].join("\n");
  };
  const normal = demand(autoSupply(true, true));
  const oneOut = demand(withQc(autoSupply(true, false), false));
  const onGen = demand(autoSupply(false, false));
  const r = Math.round;

  function withQc(s: Supply, v: boolean): Supply {
    return { ...s, closed: { ...s.closed, QC: v } };
  }

  it.each([
    ["cerere totală", "404 kW", () => `${r(normal.kW)} kW`],
    ["putere aparentă", "431 kVA", () => `${r(normal.kVA)} kVA`],
    ["un transformator, CHP oprit", "68 %", () => `${r(oneOut.t1 * 100)} %`],
    ["pe generator", "271 kW", () => `${r(onGen.kW)} kW`],
    ["scurtcircuit transformator", "25 kA", () => `${r(shortCircuitKA(TRAFO_KVA, TRAFO_UK))} kA`],
    ["scurtcircuit generator", "5 kA", () => `${r(genFaultKA())} kA`],
  ])("lecția 11, %s: %s", (_what, written, computed) => {
    expect(written).toBe(computed());
    expect(textOf(11)).toMatch(new RegExp(`(^|[^\\d.])${written}`));
  });

  it("lecția 12: 198 / 62 / 36 sunt intrările și ieșirile din ioTotals", () => {
    const t = ioTotals();
    const rows = LESSONS.find((x) => x.n === 12)!.rows.map((x) => x.text).join("\n");
    expect([t.di, t.do, t.ai]).toEqual([198, 62, 36]);
    expect(rows).toMatch(new RegExp(`(^|\\D)${t.di} digital`));
    expect(rows).toMatch(new RegExp(`(^|\\D)${t.do} outputs`));
    expect(rows).toMatch(new RegExp(`(^|\\D)${t.ai} analog`));
  });
});

describe("PLANT_LOADS = simulatoare (toleranță 0,06 kW pe unitate)", () => {
  const load = (prefix: string) => PLANT_LOADS.find((x) => x.tag.startsWith(prefix))!;
  const TOL = 0.06;

  it("P-101: două pompe pe cele două bare, 41.9 kW fiecare", () => {
    const l = load("P-101");
    const one = pumpPowerKW(1250);
    expect(Math.abs(l.kWA - one)).toBeLessThanOrEqual(TOL);
    expect(Math.abs(l.kWB - one)).toBeLessThanOrEqual(TOL);
    expect(Math.abs(l.genKW - 2 * one)).toBeLessThanOrEqual(2 * TOL);
  });

  it("B-501: o suflantă pe fiecare bară, jumătate din aerarea cu kLa 240 în trei bazine", () => {
    const l = load("B-501");
    const one = aerationKWhd([0, 0, 240, 240, 240]) / 24 / 2;
    expect(Math.abs(l.kWA - one)).toBeLessThanOrEqual(TOL);
    expect(Math.abs(l.kWB - one)).toBeLessThanOrEqual(TOL);
    expect(Math.abs(l.genKW - one)).toBeLessThanOrEqual(TOL);
  });

  it("P-402: ambele pompe pe bara B, 0.004 kWh/m³ · 55338 m³/d", () => {
    const l = load("P-402");
    expect(l.kWA).toBe(0);
    expect(Math.abs(l.kWB - recyclePumpKWhd(55338, 0, 0) / 24)).toBeLessThanOrEqual(2 * TOL);
  });

  it("P-601: câte o pompă pe bară, 0.008 kWh/m³ · 1.5 · 18446 m³/d pentru două", () => {
    const l = load("P-601");
    const both = recyclePumpKWhd(0, 1.5 * 18446, 0) / 24;
    expect(Math.abs(l.kWA - both / 2)).toBeLessThanOrEqual(TOL);
    expect(Math.abs(l.kWB - both / 2)).toBeLessThanOrEqual(TOL);
    expect(Math.abs(l.genKW - both)).toBeLessThanOrEqual(2 * TOL);
  });
});
