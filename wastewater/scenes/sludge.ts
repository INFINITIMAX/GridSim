// Sludge line (lesson 9): drum thickener, digester cut open, double-membrane gas holder, CHP engine, flare, centrifuge.
// set() reads `gas` (0..1, height of the gas holder membrane) and ignores the rest.
import * as THREE from "three";
import { at, box, C, cyl, part, rbox, tube, withThickMul, xcyl, type Pt } from "../../learn/toon";
import {
  makeFlow, makeGearmotor, makeMotor, makePanel, makePump, partsOf, pipeElbow, roundTank, tagPlate, waterDisc, W,
  type Flow,
} from "../kit";
import type { WwScene } from "./types";

const SL = 0.3; // slab top

// thickener
const THX = -3.4;
const THZ = 1.9;
// digester: inner radius, height, wall
const DX = -2.4;
const DZ = -1.4;
const DR = 1.15;
const DH = 2.6;
const CUT_FROM = 0.2;
const CUT_TO = 1.5;
const DOME_R = 1.6;
const DOME_A = 0.8; // half angle of the cap
const DOME_CY = DH - DOME_R * Math.cos(DOME_A);
const APEX = DOME_CY + DOME_R;
// gas holder
const HX = 0.5;
const HZ = -2.1;
const RING_H = 0.9;
const HOLD_A = 1.1;
// flare
const FLX = 1.9;
const FLZ = 0.8;
const STACK_TOP = 2.7;
// CHP container
const CHX = 3.4;
const CHZ = -1.6;
// centrifuge and skip
const CFX = 2.9;
const CFZ = 2.0;

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const A = (x: number, y: number, z: number) => v(x, y + SL, z);

/** A spherical cap standing on y = 0 with base radius about R sin(a). */
function cap(R: number, a: number): THREE.BufferGeometry {
  return new THREE.SphereGeometry(R, 40, 12, 0, 2 * Math.PI, 0, a).translate(0, -R * Math.cos(a), 0);
}

export function createSludge(): WwScene {
  return withThickMul(1.4, build);
}

function build(): WwScene {
  const group = new THREE.Group();
  group.add(at(box(11, SL, 6.9, C.concrete), 0, SL / 2, 0.05));
  const deck = at(new THREE.Group(), 0, SL, 0);
  group.add(deck);
  const P = partsOf(deck);
  const flows: Flow[] = [];
  const flow = (pts: Pt[], color: number, n: number) => {
    const f = makeFlow(pts, color, n);
    deck.add(f.group);
    flows.push(f);
  };
  const tag = (text: string, x: number, y: number, z: number) => {
    const p = tagPlate(text);
    p.position.set(x, y, z);
    p.scale.setScalar(0.7);
    return p;
  };

  // ---------- 1. drum thickener ----------
  P.reg("thickener", at(box(2.0, 0.12, 1.1, C.steelD), THX, 0.06, THZ));
  for (const dx of [-0.96, 0.96]) P.reg("thickener", at(box(0.08, 1.45, 0.95, C.steel), THX + dx, 0.845, THZ));
  P.reg("thickener", at(box(1.84, 1.45, 0.08, C.steel), THX, 0.845, THZ - 0.45));
  const drum = P.reg("thickener", at(new THREE.Group(), THX, 0.95, THZ));
  drum.add(xcyl(0.4, 1.6, C.bucket, 32));
  drum.add(xcyl(0.06, 2.1, C.shaft, 16));
  for (const x of [-0.7, 0, 0.7]) drum.add(at(xcyl(0.42, 0.06, C.steelD, 32), x, 0, 0));
  drum.add(at(box(0.3, 0.06, 0.08, C.red, { edges: false, hull: false }), 0.35, 0.42, 0));
  P.reg("thickener", at(xcyl(0.04, 1.7, C.pipe, 16), THX, 1.5, THZ - 0.2));
  P.reg("thickener", at(box(0.5, 0.69, 0.3, C.concrete), THX - 1.35, 0.345, THZ));
  P.reg("thickener", at(makeMotor(0.14, 0.4), THX - 1.35, 0.69, THZ, Math.PI));
  P.reg("thickener", at(cyl(0.25, 0.8, C.white, 24), THX + 0.6, 0.4, 2.85));
  P.reg("thickener", at(cyl(0.27, 0.04, C.steelD, 24), THX + 0.6, 0.82, 2.85));
  P.reg("thickener", pipeElbow([[THX - 0.3, 0.7, THZ - 1.4], [THX - 0.3, 0.7, THZ - 0.3]], 0.07, C.pipe));
  P.reg("thickener", at(box(0.4, 0.36, 0.6, C.steelD), THX - 0.5, 0.3, THZ));
  // lid over the back of the drum, with a hatch propped open at the front
  P.reg("thickener", at(box(2.0, 0.06, 0.55, C.steel), THX, 1.6, THZ - 0.225));
  const hatch = P.reg("thickener", at(new THREE.Group(), THX, 1.6, THZ + 0.05));
  hatch.rotation.x = -1.0;
  hatch.add(at(box(1.0, 0.05, 0.45, C.steel), 0, 0, 0.225));
  // feed pump P-901 (suction faces +x), pipe up and along to the digester
  P.reg("thickener", at(makePump(0.5), -4.3, 0, 0.9, Math.PI));
  P.reg("thickener", tag("P-901", -4.3, 0.12, 1.2));
  P.reg("thickener", pipeElbow([[THX - 0.5, 0.21, THZ - 0.3], [THX - 0.5, 0.21, 0.9]], 0.07, C.pipe));
  const feed: Pt[] = [[-4.075, 0.5, 0.9], [-4.075, 0.95, 0.9], [-4.075, 0.95, DZ], [-3.65, 0.95, DZ]];
  P.reg("digester", pipeElbow(feed, 0.07, C.pipe));
  flow(feed, W.SLUDGE, 5);

  // ---------- 2. digester: cut open, sludge, draft tube with mixer, heating coil, dome ----------
  P.reg("digester", at(roundTank(DR, DH, 0.15, CUT_FROM, CUT_TO), DX, 0, DZ));
  deck.add(at(waterDisc(DR - 0.02, 2.1, W.SLUDGE, CUT_FROM, CUT_TO), DX, 0, DZ));
  P.reg("digester", at(part(new THREE.CylinderGeometry(0.34, 0.34, 1.5, 28, 1, true), C.steel, { hull: false, side: THREE.DoubleSide }), DX, 1.3, DZ));
  const mixer = P.reg("digester", at(new THREE.Group(), DX, 0, DZ));
  mixer.add(at(cyl(0.04, 2.3, C.shaft, 12), 0, 1.95, 0));
  mixer.add(at(cyl(0.28, 0.04, C.steelD, 24), 0, 0.8, 0));
  mixer.add(at(box(0.8, 0.03, 0.14, C.steelD), 0, 0.86, 0));
  mixer.add(at(box(0.14, 0.03, 0.8, C.steelD), 0, 0.86, 0));
  const coil: Pt[] = [];
  for (let i = 0; i <= 36; i++) {
    const a = (2 * Math.PI * 3 * i) / 36;
    coil.push([DX + Math.sin(a), 0.5 + (1.2 * i) / 36, DZ + Math.cos(a)]);
  }
  P.reg("digester", tube(coil, C.red, 0.035, { thick: 0.008 }));
  P.reg("digester", at(part(new THREE.SphereGeometry(DOME_R, 40, 12, 0, 2 * Math.PI, 0, DOME_A), C.bucket), DX, DOME_CY, DZ));
  P.reg("digester", at(makeGearmotor(0.5), DX, APEX, DZ));
  const psv = P.reg("digester", at(new THREE.Group(), DX - 0.5, 3.0, DZ));
  psv.add(at(cyl(0.1, 0.28, C.steelD, 20), 0, 0.14, 0));
  psv.add(at(part(new THREE.ConeGeometry(0.12, 0.16, 16), C.red), 0, 0.36, 0));
  // heating loop: pump P-902 (suction toward the digester), heat exchanger, back into the sludge
  P.reg("digester", at(makePump(0.45), DX, 0, 0.7, -Math.PI / 2));
  P.reg("digester", tag("P-902", DX, 0.12, 1.0));
  P.reg("digester", pipeElbow([[DX, 0.19, DZ + 1.3], [DX, 0.19, 0.34]], 0.07, C.pipe));
  P.reg("digester", at(xcyl(0.22, 1.3, C.steel, 28), -0.75, 1.1, 0.5));
  for (const x of [-1.45, -0.05]) P.reg("digester", at(xcyl(0.26, 0.1, C.steelD, 28), x, 1.1, 0.5));
  for (const x of [-1.2, -0.3]) {
    P.reg("digester", at(box(0.12, 0.88, 0.4, C.steelD), x, 0.44, 0.5));
    P.reg("digester", at(cyl(0.05, 0.3, C.red, 16), x, 1.47, 0.5));
  }
  const loop: Pt[] = [[DX, 0.4, 0.5], [DX, 1.1, 0.5], [-1.5, 1.1, 0.5]];
  const back: Pt[] = [[0.05, 1.1, 0.5], [0.15, 1.1, 0.5], [0.15, 1.1, -0.8], [-1.5, 1.1, -0.8]];
  P.reg("digester", pipeElbow(loop, 0.07, C.pipe));
  P.reg("digester", pipeElbow(back, 0.07, C.pipe));
  flow([...loop, ...back], W.SLUDGE, 5);

  // ---------- 3. gas: neck and flame trap on the dome, pipe to the holder ----------
  P.reg("holder", at(cyl(0.1, 0.12, C.steelD, 20), DX + 0.55, 2.99, DZ));
  const gas: Pt[] = [
    [DX + 0.55, 3.0, DZ], [DX + 0.55, 3.35, DZ], [-0.85, 3.35, DZ], [-0.85, 0.45, DZ], [-0.85, 0.45, HZ], [HX - 1.05, 0.45, HZ],
  ];
  P.reg("holder", pipeElbow(gas, 0.07, W.GAS));
  flow(gas, W.GAS, 5);
  const trap = P.reg("holder", at(new THREE.Group(), -0.85, 1.6, DZ));
  trap.add(cyl(0.15, 0.32, C.steelD, 24));
  for (const y of [-0.18, 0.18]) trap.add(at(cyl(0.19, 0.04, C.shaft, 24), 0, y, 0));

  // ---------- 4. double-membrane gas holder ----------
  P.reg("holder", at(cyl(1.1, RING_H, C.concrete, 40), HX, RING_H / 2, HZ));
  P.reg("holder", at(part(cap(1.25, HOLD_A), C.white, { opacity: 0.5, hull: false, edges: false }), HX, RING_H, HZ));
  const membrane = P.reg("holder", at(part(cap(1.2, HOLD_A), W.GAS, { hull: false, edges: false }), HX, RING_H, HZ));
  P.reg("holder", pipeElbow([[HX + 1.05, 0.45, HZ], [2.5, 0.45, HZ]], 0.07, W.GAS));

  // ---------- 5. CHP engine and generator in an open container ----------
  P.reg("chp", at(box(3.0, 0.1, 1.6, C.steelD), CHX, 0.05, CHZ));
  P.reg("chp", at(box(3.0, 1.8, 0.06, C.steel), CHX, 1.0, CHZ - 0.77));
  for (const dx of [-1.47, 1.47]) P.reg("chp", at(box(0.06, 1.8, 1.6, C.steel), CHX + dx, 1.0, CHZ));
  for (const dx of [-1.45, 1.45]) P.reg("chp", at(box(0.1, 1.8, 0.1, C.steelD), CHX + dx, 1.0, CHZ + 0.75));
  P.reg("chp", at(box(3.0, 0.08, 0.08, C.steelD), CHX, 1.9, CHZ + 0.75));
  P.reg("chp", at(box(1.5, 0.1, 0.8, C.steelD), 2.95, 0.15, CHZ));
  P.reg("chp", at(rbox(1.3, 0.7, 0.7, 0.06, C.steel), 2.95, 0.8, CHZ));
  for (let i = 0; i < 4; i++) P.reg("chp", at(box(0.18, 0.14, 0.62, C.steelD), 2.5 + i * 0.3, 1.22, CHZ));
  P.reg("chp", at(cyl(0.09, 1.5, C.pipe, 20), 3.3, 1.9, CHZ - 0.3));
  P.reg("chp", at(cyl(0.22, 0.8, C.steelD, 24), 3.3, 1.9, CHZ - 0.3));
  P.reg("chp", at(box(0.9, 0.3, 0.6, C.steelD), 4.1, 0.25, CHZ));
  P.reg("chp", at(xcyl(0.4, 1.0, C.gen, 32), 4.1, 0.8, CHZ));
  P.reg("chp", at(box(0.3, 0.2, 0.3, C.steelD), 4.1, 1.3, CHZ));
  P.reg("chp", tag("G-904", CHX, 1.55, CHZ - 0.73));
  P.reg("chp", at(makePanel(0.5, 1.2, 0.3, ["CHP", "130 kW"]), 5.2, 0, -1.3));

  // ---------- 6. flare ----------
  P.reg("flare", pipeElbow([[HX, 0.45, HZ + 1.1], [HX, 0.45, FLZ], [FLX - 0.2, 0.45, FLZ]], 0.07, W.GAS));
  P.reg("flare", at(box(0.8, 0.1, 0.8, C.concrete), FLX, 0.05, FLZ));
  P.reg("flare", at(cyl(0.17, 2.6, C.steelD, 24), FLX, 1.4, FLZ));
  P.reg("flare", at(cyl(0.22, 0.08, C.steelD, 24), FLX, STACK_TOP, FLZ));
  const flame = P.reg("flare", at(new THREE.Group(), FLX, STACK_TOP + 0.04, FLZ));
  flame.add(at(part(new THREE.ConeGeometry(0.2, 0.6, 16), C.red, { edges: false, hull: false, emissive: 0x7a2a1a }), 0, 0.3, 0));
  flame.add(at(part(new THREE.ConeGeometry(0.12, 0.4, 16), W.GAS, { edges: false, hull: false, emissive: 0x8a5a10 }), 0, 0.2, 0));

  // ---------- 7. centrifuge with cake conveyor and skip ----------
  P.reg("centrifuge", at(box(2.1, 0.12, 0.9, C.steelD), CFX, 0.06, CFZ));
  for (const dx of [-0.35, 0.65]) P.reg("centrifuge", at(box(0.15, 0.63, 0.7, C.steelD), CFX + dx, 0.435, CFZ));
  P.reg("centrifuge", at(xcyl(0.36, 1.3, C.white, 32), CFX + 0.1, 1.1, CFZ));
  for (const dx of [-0.25, 0.2, 0.65]) P.reg("centrifuge", at(xcyl(0.38, 0.05, C.steelD, 32), CFX + dx, 1.1, CFZ));
  P.reg("centrifuge", at(xcyl(0.26, 0.4, C.steelD, 24), CFX - 0.75, 1.1, CFZ));
  // digested sludge from the digester wall, under the heating loop, up into the centrifuge inlet
  const cake: Pt[] = [[-1.12, 0.22, -1.63], [-0.75, 0.22, -1.63], [-0.75, 0.22, 1.3], [2.1, 0.22, 1.3], [2.1, 0.22, CFZ], [2.1, 0.95, CFZ]];
  P.reg("digester", pipeElbow(cake, 0.07, C.pipe));
  flow(cake, W.SLUDGE, 6);
  P.reg("centrifuge", at(xcyl(0.2, 0.3, C.steelD, 24), CFX + 0.95, 1.1, CFZ));
  P.reg("centrifuge", at(makeMotor(0.15, 0.5), CFX - 0.3, 0.12, CFZ - 0.6));
  P.reg("centrifuge", at(box(0.3, 0.3, 0.4, C.steelD), 3.35, 0.56, CFZ));
  const belt = at(new THREE.Group(), 4.05, 0.8, CFZ);
  belt.rotation.z = Math.atan2(0.7, 1.4);
  belt.add(box(1.565, 0.06, 0.4, C.steelD));
  for (const z of [-0.22, 0.22]) belt.add(at(box(1.565, 0.1, 0.04, C.shaft), 0, 0.04, z));
  P.reg("centrifuge", belt);
  P.reg("centrifuge", at(box(0.08, 0.9, 0.4, C.steelD), 4.3, 0.45, CFZ));
  P.reg("centrifuge", at(box(0.9, 0.06, 0.8, C.red), 4.95, 0.03, CFZ));
  for (const dz of [-0.4, 0.4]) P.reg("centrifuge", at(box(0.9, 0.6, 0.06, C.red), 4.95, 0.3, CFZ + dz));
  for (const dx of [-0.45, 0.45]) P.reg("centrifuge", at(box(0.06, 0.6, 0.8, C.red), 4.95 + dx, 0.3, CFZ));
  deck.add(at(box(0.8, 0.15, 0.7, W.SLUDGE, { edges: false, hull: false }), 4.95, 0.12, CFZ));

  let clock = 0;
  const set = (state: Record<string, number>) => {
    const g = Math.min(1, Math.max(0, state.gas ?? 0));
    membrane.scale.y = 0.25 + 0.75 * g;
    flame.scale.setScalar(g > 0.9 ? 1 : 0.35);
  };
  set({ gas: 0.5 });

  return {
    group,
    groundY: 0,
    anchors: {
      thickener: A(THX, 1.75, THZ),
      digester: A(DX, 3.6, DZ),
      holder: A(HX, 1.7, HZ),
      chp: A(CHX, 2.3, CHZ),
      flare: A(FLX, 3.0, FLZ),
      centrifuge: A(CFX, 1.6, CFZ),
    },
    target: v(-0.3, 1.4, -0.4),
    extent: { w: 12.6, h: 6.5 },
    highlight: (id) => P.highlight(id),
    update: (dt) => {
      clock += dt;
      drum.rotation.x += 0.5 * dt;
      mixer.rotation.y += 1.2 * dt;
      flame.scale.y = flame.scale.x *(1 + 0.12 * Math.sin(clock * 14));
      for (const f of flows) f.update(dt);
      return true;
    },
    set,
  };
}
