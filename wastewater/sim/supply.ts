// Power supply of the plant (lesson 11): which breaker feeds which bus, what each source carries, short-circuit levels
// and the I/O count of lesson 12. Pure: no DOM, no three.js. The data is in ../power.ts.
import { CHP_KW, GEN_KVA, GEN_XD, IO_AREAS, PLANT_LOADS, TRAFO_KVA } from "../power";

/** T1 incomer on bus A, T2 incomer on bus B, tie between the buses, generator on bus A, CHP on bus B. */
export type Breaker = "Q1" | "Q2" | "Q3" | "QG" | "QC";
export type Source = "T1" | "T2" | "GEN";

export interface Supply {
  /** The transformer has voltage on its 20 kV side. */
  t1: boolean;
  t2: boolean;
  /** The generator set is running. */
  gen: boolean;
  closed: Record<Breaker, boolean>;
}

const closedSet = (...on: Breaker[]): Record<Breaker, boolean> => ({
  Q1: on.includes("Q1"),
  Q2: on.includes("Q2"),
  Q3: on.includes("Q3"),
  QG: on.includes("QG"),
  QC: on.includes("QC"),
});

/** The breaker positions the automatic transfer would choose. */
export function autoSupply(t1: boolean, t2: boolean): Supply {
  if (t1 && t2) return { t1, t2, gen: false, closed: closedSet("Q1", "Q2", "QC") };
  if (t1) return { t1, t2, gen: false, closed: closedSet("Q1", "Q3", "QC") };
  if (t2) return { t1, t2, gen: false, closed: closedSet("Q2", "Q3", "QC") };
  return { t1, t2, gen: true, closed: closedSet("QG", "Q3") };
}

/** A bus is live from its own closed and healthy incomer (bus A also from the generator), else through the closed tie. */
export function busSource(s: Supply): { A: Source | null; B: Source | null } {
  const ownA: Source | null = s.closed.Q1 && s.t1 ? "T1" : s.closed.QG && s.gen ? "GEN" : null;
  const ownB: Source | null = s.closed.Q2 && s.t2 ? "T2" : null;
  return { A: ownA ?? (s.closed.Q3 ? ownB : null), B: ownB ?? (s.closed.Q3 ? ownA : null) };
}

export function canClose(s: Supply, b: Breaker): { ok: boolean; reason: string } {
  const c = s.closed;
  const no = (reason: string) => ({ ok: false, reason });
  switch (b) {
    case "Q1":
      if (!s.t1) return no("Transformer 1 has no voltage.");
      if (c.QG) return no("The generator is on bus A: open QG first, never run it with the mains.");
      if (c.Q2 && c.Q3) return no("Q1, Q2 and Q3 closed together would put the transformers in parallel.");
      break;
    case "Q2":
      if (!s.t2) return no("Transformer 2 has no voltage.");
      if (c.QG) return no("The generator is on bus A: open QG first, never run it with the mains.");
      if (c.Q1 && c.Q3) return no("Q1, Q2 and Q3 closed together would put the transformers in parallel.");
      break;
    case "Q3":
      if (c.Q1 && c.Q2) return no("Both incomers are closed: the tie would put the transformers in parallel.");
      break;
    case "QG":
      if (!s.gen) return no("The generator is not running.");
      if (c.Q1 || c.Q2) return no("Open Q1 and Q2 first: the generator never runs with the mains.");
      break;
    case "QC": {
      const bus = busSource(s).B;
      if (bus !== "T1" && bus !== "T2") return no("Bus B is not fed from the mains: the CHP needs the mains.");
      break;
    }
  }
  return { ok: true, reason: "" };
}

/** Loss-of-mains protection: the CHP breaker opens as soon as bus B is not fed by a transformer. */
export function tripLossOfMains(s: Supply): Supply {
  const bus = busSource(s).B;
  if (!s.closed.QC || bus === "T1" || bus === "T2") return s;
  return { ...s, closed: { ...s.closed, QC: false } };
}

/** Which conductors of the single line have voltage. The stub under a breaker belongs to its bus. */
export function liveNets(s: Supply): Record<"A" | "B" | "T1" | "T2" | "GEN" | "CHP", boolean> {
  const src = busSource(s);
  return { A: src.A !== null, B: src.B !== null, T1: s.t1, T2: s.t2, GEN: s.gen, CHP: s.closed.QC };
}

interface Power {
  kW: number;
  kVA: number;
}

export interface Demand {
  /** Load of both buses before the CHP. */
  kW: number;
  kVA: number;
  A: Power;
  B: Power;
  /** Apparent power through each source over its rating; 0 when it feeds nothing. */
  t1: number;
  t2: number;
  gen: number;
}

/** Active and reactive power of one bus; on the generator only the part of each load that stays on it counts. */
function busPower(bus: "A" | "B", source: Source | null): { p: number; q: number } {
  let p = 0;
  let q = 0;
  if (source === null) return { p, q };
  for (const l of PLANT_LOADS) {
    const own = bus === "A" ? l.kWA : l.kWB;
    const kW = source === "GEN" ? (l.genKW * own) / (l.kWA + l.kWB) : own;
    p += kW;
    q += kW * Math.tan(Math.acos(l.cosPhi));
  }
  return { p, q };
}

export function demand(s: Supply): Demand {
  const src = busSource(s);
  const a = busPower("A", src.A);
  const b = busPower("B", src.B);
  const through = (source: Source): number => {
    let p = 0;
    let q = 0;
    if (src.A === source) {
      p += a.p;
      q += a.q;
    }
    if (src.B === source) {
      p += b.p;
      q += b.q;
    }
    // the CHP (cos phi 1) is on bus B and runs only against the mains
    if (source !== "GEN" && src.B === source && s.closed.QC) p = Math.max(0, p - CHP_KW);
    return Math.hypot(p, q) / (source === "GEN" ? GEN_KVA : TRAFO_KVA);
  };
  return {
    kW: a.p + b.p,
    kVA: Math.hypot(a.p + b.p, a.q + b.q),
    A: { kW: a.p, kVA: Math.hypot(a.p, a.q) },
    B: { kW: b.p, kVA: Math.hypot(b.p, b.q) },
    t1: through("T1"),
    t2: through("T2"),
    gen: through("GEN"),
  };
}

/** Three-phase fault current at the 0.4 kV bus behind a transformer, kA. */
export function shortCircuitKA(kva: number, uk: number, c = 1.1): number {
  return (c * kva) / (Math.sqrt(3) * 0.4) / uk / 1000;
}

/** Fault current of the generator set (subtransient reactance), kA. */
export function genFaultKA(): number {
  return GEN_KVA / (Math.sqrt(3) * 0.4) / GEN_XD / 1000;
}

export interface IoTotals {
  di: number;
  do: number;
  ai: number;
  diSpare: number;
  doSpare: number;
  aiSpare: number;
}

/** I/O points of the plant: DOL and soft starter 4 DI + 1 DO, drive 3 DI + 1 DO, valve 4 DI + 2 DO, UV bank 3 DI + 1 DO, analog 1 AI. */
export function ioTotals(): IoTotals {
  let di = 0;
  let dout = 0;
  let ai = 0;
  for (const a of IO_AREAS) {
    di += 4 * (a.dol + a.soft + a.valves) + 3 * (a.vfd + a.uv);
    dout += a.dol + a.soft + a.vfd + 2 * a.valves + a.uv;
    ai += a.analog;
  }
  return { di, do: dout, ai, diSpare: Math.ceil(1.2 * di), doSpare: Math.ceil(1.2 * dout), aiSpare: Math.ceil(1.2 * ai) };
}
