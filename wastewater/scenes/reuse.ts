// Back to drinking water (lesson 10): a skid-mounted train. MF rack, break tank, high-pressure pump, RO rack of 3 x 4 vessels,
// concentrate line, UV/AOP reactor with dosing tank, product tank with sampling panel.
// set() reads `recovery` (0..1, permeate stream against concentrate stream) and ignores the rest.
import * as THREE from "three";
import { at, box, C, cyl, tube, withThickMul, xcyl, zcyl, type Pt } from "../../learn/toon";
import {
  makeFlow, makeInstrument, makeMotorValve, makePanel, makePump, partsOf, pipeElbow, rectTank, tagPlate, W,
  type Flow,
} from "../kit";
import type { WwScene } from "./types";

const SL = 0.3; // slab top
const MF_X = [-4.8, -4.35, -3.9, -3.45];
const MF_Z = [-2.1, -1.5];
const TIER_Y = [0.62, 0.98, 1.34];
const COL_Z = [-1.44, -1.08, -0.72, -0.36];
const RX = 1.85; // RO vessels centre
const VESSEL_LEN = 2.2;
const AXIS_Y = 1.0; // height of the UV reactor and of the product pipes

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const A = (x: number, y: number, z: number) => v(x, y + SL, z);

/** One RO pressure vessel along x with end caps, centred on x = 0. */
function makeVessel(): THREE.Group {
  const g = new THREE.Group();
  g.add(xcyl(0.14, VESSEL_LEN, C.white, 24));
  for (const s of [-1, 1]) g.add(at(xcyl(0.15, 0.1, C.steelD, 24), (s * VESSEL_LEN) / 2, 0, 0));
  return g;
}

export function createReuse(): WwScene {
  return withThickMul(1.4, build);
}

function build(): WwScene {
  const group = new THREE.Group();
  group.add(at(box(11.2, SL, 6.4, C.concrete), 0, SL / 2, 0));
  const deck = at(new THREE.Group(), 0, SL, 0);
  group.add(deck);
  const P = partsOf(deck);
  const permeate: Flow[] = [];
  const flows: Flow[] = [];
  const flow = (pts: Pt[], color: number, n: number) => {
    const f = makeFlow(pts, color, n);
    deck.add(f.group);
    flows.push(f);
    return f;
  };
  const tag = (text: string, x: number, y: number, z: number) => {
    const p = tagPlate(text);
    p.position.set(x, y, z);
    p.scale.setScalar(0.7);
    return p;
  };

  // ---------- microfiltration rack on its skid ----------
  P.reg("mf", at(box(2.5, 0.12, 1.7, C.steelD), -4.1, 0.06, -1.8));
  for (const x of MF_X) for (const z of MF_Z) P.reg("mf", at(cyl(0.15, 1.7, C.white, 24), x, 1.17, z));
  for (const z of MF_Z) {
    P.reg("mf", at(xcyl(0.07, 1.9, C.pipe, 16), -4.1, 0.25, z));
    P.reg("mf", at(xcyl(0.07, 1.75, W.CLEAR, 16), -4.025, 2.15, z));
  }
  for (const z of [-2.35, -1.25]) {
    P.reg("mf", at(box(2.1, 0.06, 0.06, C.steelD), -4.1, 2.4, z));
    for (const x of [-5.15, -3.05]) P.reg("mf", at(box(0.08, 2.3, 0.08, C.steelD), x, 1.27, z));
  }
  P.reg("mf", at(zcyl(0.07, 0.07, 0.6, C.pipe, 16), -5.05, 0.25, -1.8));
  P.reg("mf", at(zcyl(0.07, 0.07, 0.6, W.CLEAR, 16), -3.15, 2.15, -1.8));
  // feed pump P-A01 and its pipes
  P.reg("mf", at(makePump(0.45), -4.0, 0, -0.5));
  P.reg("mf", tag("P-A01", -4.0, 0.12, -0.2));
  P.reg("mf", pipeElbow([[-5.5, 0.19, -0.5], [-4.4, 0.19, -0.5]], 0.07, W.CLEAR));
  const mfFeed: Pt[] = [[-4.2, 0.5, -0.5], [-4.2, 0.85, -0.5], [-5.2, 0.85, -0.5], [-5.2, 0.85, -1.8], [-5.2, 0.25, -1.8], [-5.05, 0.25, -1.8]];
  P.reg("mf", pipeElbow(mfFeed, 0.07, C.pipe));
  flow(mfFeed, W.CLEAR, 5);

  // ---------- break tank ----------
  deck.add(at(cyl(0.75, 1.6, C.bucket, 36), -2.3, 0.8, -1.9));
  deck.add(at(cyl(0.1, 0.15, C.steelD, 20), -2.3, 1.675, -1.9));
  deck.add(at(makeInstrument("LIT-A01", 0.7), -1.3, 0, -1.5));
  const filtrate: Pt[] = [[-3.15, 2.15, -1.8], [-2.3, 2.15, -1.8], [-2.3, 1.6, -1.8]];
  deck.add(pipeElbow(filtrate, 0.07, W.CLEAR));
  flow(filtrate, W.CLEAR, 4);

  // ---------- high-pressure pump with its VFD ----------
  P.reg("hp", at(makePump(0.75), -1.0, 0, 1.0));
  P.reg("hp", tag("P-A02", -1.0, 0.12, 1.55));
  P.reg("hp", at(makePanel(0.5, 1.1, 0.32, ["VFD", "55 kW"]), 0.2, 0, 1.1));
  P.reg("hp", pipeElbow([[-2.3, 0.32, -1.15], [-2.3, 0.32, 1.0], [-1.6, 0.32, 1.0]], 0.07, W.CLEAR));
  const hpOut: Pt[] = [[-1.34, 0.45, 1.0], [-1.34, 0.62, 1.0], [-1.34, 0.62, -0.15], [0.62, 0.62, -0.15]];
  P.reg("hp", pipeElbow(hpOut, 0.09, C.pipe));
  flow(hpOut, W.CLEAR, 6);

  // ---------- RO rack: 3 tiers x 4 vessels, feed headers left, permeate and concentrate headers right ----------
  P.reg("ro", at(box(3.4, 0.12, 1.9, C.steelD), 1.9, 0.06, -0.9));
  for (const y of TIER_Y) {
    for (const z of COL_Z) P.reg("ro", at(makeVessel(), RX, y, z));
    for (const x of [1.2, 2.5]) P.reg("ro", at(box(0.08, 0.04, 1.6, C.steelD), x, y - 0.17, -0.9));
    P.reg("ro", at(zcyl(0.06, 0.06, 1.5, C.pipe, 16), 0.62, y, -0.9));
    P.reg("ro", at(zcyl(0.05, 0.05, 1.5, W.CLEAR, 16), 3.3, y, -0.9));
  }
  for (const x of [1.2, 2.5]) {
    for (const z of [-1.75, -0.05]) P.reg("ro", at(box(0.08, 1.55, 0.08, C.steelD), x, 0.895, z));
    P.reg("ro", at(box(0.06, 0.06, 1.8, C.steelD), x, 1.65, -0.9));
  }
  P.reg("ro", at(cyl(0.08, 0.8, C.pipe, 16), 0.62, 0.98, -0.15));
  P.reg("ro", at(cyl(0.07, 0.8, W.CLEAR, 16), 3.3, 0.98, -1.65));
  // permeate line to the UV/AOP reactor, on to the product tank
  const perm: Pt[] = [[3.3, AXIS_Y, -1.65], [3.3, AXIS_Y, -2.3], [3.8, AXIS_Y, -2.3]];
  P.reg("ro", pipeElbow(perm, 0.07, W.CLEAR));

  // ---------- concentrate: headers, riser, line with a motorised valve ----------
  for (const y of TIER_Y) P.reg("conc", at(zcyl(0.06, 0.06, 1.5, W.SETTLED, 16), 3.08, y, -0.9));
  P.reg("conc", at(cyl(0.08, 0.8, W.SETTLED, 16), 3.08, 0.98, -0.15));
  P.reg("conc", pipeElbow([[3.08, 0.62, -0.15], [3.08, 0.62, 1.05]], 0.07, W.SETTLED));
  P.reg("conc", at(makeMotorValve(0.07), 3.08, 0.62, 1.3, Math.PI / 2));
  P.reg("conc", pipeElbow([[3.08, 0.62, 1.55], [3.08, 0.62, 3.1]], 0.07, W.SETTLED));
  const conc = flow([[3.08, 0.62, -0.15], [3.08, 0.62, 3.1]], W.SETTLED, 5);

  // ---------- UV/AOP reactor with dosing tank in a bund ----------
  P.reg("aop", at(xcyl(0.32, 1.4, C.shaft, 32), 4.5, AXIS_Y, -2.3));
  for (const x of [3.85, 5.15]) P.reg("aop", at(xcyl(0.36, 0.08, C.steelD, 28), x, AXIS_Y, -2.3));
  for (const x of [4.0, 5.0]) P.reg("aop", at(box(0.1, 0.68, 0.5, C.steelD), x, 0.34, -2.3));
  P.reg("aop", at(box(0.4, 0.3, 0.4, C.white), 4.85, 1.47, -2.3));
  P.reg("aop", at(rectTank(1.1, 0.9, 0.18, 0.06), 4.3, 0, -0.9));
  P.reg("aop", at(cyl(0.28, 0.9, C.white, 24), 4.3, 0.45, -0.9));
  P.reg("aop", at(cyl(0.3, 0.04, C.steelD, 24), 4.3, 0.92, -0.9));
  P.reg("aop", tube([[4.3, 0.95, -0.9], [4.3, 1.55, -0.9], [4.3, 1.55, -2.3], [4.3, 1.3, -2.3]], C.red, 0.03, { thick: 0.008 }));

  // ---------- product tank, sampling panel, outlet ----------
  P.reg("tank", at(cyl(0.65, 1.5, C.white, 36), 4.5, 0.75, 1.5));
  P.reg("tank", at(makePanel(0.5, 0.9, 0.3, ["TOC", "pH"]), 3.7, 0, 2.5));
  P.reg("tank", pipeElbow([[3.9, 0.45, 1.5], [3.9, 0.45, 2.3]], 0.03, C.pipe));
  P.reg("tank", pipeElbow([[4.5, 0.3, 2.15], [4.5, 0.3, 3.1]], 0.08, W.CLEAR));
  const out: Pt[] = [[5.25, AXIS_Y, -2.3], [5.38, AXIS_Y, -2.3], [5.38, AXIS_Y, 1.5], [5.1, AXIS_Y, 1.5]];
  P.reg("tank", pipeElbow(out, 0.07, W.CLEAR));
  permeate.push(flow([...perm, [5.25, AXIS_Y, -2.3], ...out.slice(1)], W.CLEAR, 6));
  permeate.push(flow([[4.5, 0.3, 2.15], [4.5, 0.3, 3.1]], W.CLEAR, 3));

  const set = (state: Record<string, number>) => {
    const r = Math.min(1, Math.max(0, state.recovery ?? 0.8));
    for (const f of permeate) f.setRate(r);
    conc.setRate(1 - r);
  };
  set({ recovery: 0.8 });

  return {
    group,
    groundY: 0,
    anchors: {
      mf: A(-4.1, 2.5, -1.8),
      hp: A(-1.0, 1.0, 1.0),
      ro: A(RX, 1.9, -0.9),
      conc: A(3.08, 1.0, 1.3),
      aop: A(4.5, 1.8, -2.3),
      tank: A(4.5, 1.7, 1.5),
    },
    target: v(0, 1.0, -0.2),
    extent: { w: 12.4, h: 5.2 },
    highlight: (id) => P.highlight(id),
    update: (dt) => {
      for (const f of flows) f.update(dt);
      return true;
    },
    set,
  };
}
