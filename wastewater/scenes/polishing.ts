// Filter and UV (lesson 8): a disc filter, a channel with three banks of UV lamps, and the outfall into the river.
// set() reads `banks` (0..3, the number of lit banks) and ignores the rest.
import * as THREE from "three";
import { at, box, C, cyl, tube, withThickMul, xcyl, type Pt } from "../../learn/toon";
import {
  handrail, makeFlow, makeInstrument, makeMotor, makePanel, makePump, partsOf, pipeElbow, rectTank, tagPlate,
  walkway, waterBox, W, type Flow,
} from "../kit";
import type { WwScene } from "./types";

const SL = 0.3; // slab top
const FX = -3.3; // filter tank centre
const CZ = -0.8; // centre line of both tanks
const SHAFT_Y = 0.7;
const DISC_R = 0.62;
const PUMP_X = -3.5;
const PUMP_Z = 1.2;
const BANK_X = [-0.6, 0.45, 1.5];
const WEIR_X = 2.4;
const PIPE_Y = 0.25;

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const A = (x: number, y: number, z: number) => v(x, y + SL, z);

/** One module of lamps hung on a top plate, centred on its own x and z = 0; the lamp rods are returned too. */
function makeBank(): { g: THREE.Group; rods: THREE.Object3D[] } {
  const g = new THREE.Group();
  g.add(at(box(0.62, 0.06, 1.6, C.steelD), 0, 1.13, 0));
  g.add(at(box(0.3, 0.2, 0.3, C.white), 0, 1.26, -0.55));
  for (const z of [-0.62, 0.62]) g.add(at(box(0.62, 0.75, 0.04, C.shaft), 0, 0.745, z));
  const rods: THREE.Object3D[] = [];
  for (const y of [0.45, 0.7]) {
    for (const z of [-0.4, -0.14, 0.14, 0.4]) {
      const rod = at(xcyl(0.035, 0.56, C.shaft, 12), 0, y, z);
      g.add(rod);
      rods.push(rod);
    }
  }
  return { g, rods };
}

/** Lamp rods glow white-blue when lit. Keeps the base emissive of the highlight in step. */
function light(rod: THREE.Object3D, on: boolean): void {
  rod.traverse((o) => {
    const m = (o as THREE.Mesh).material;
    if (m instanceof THREE.MeshLambertMaterial) {
      m.color.setHex(on ? C.white : C.shaft);
      m.emissive.setHex(on ? 0x5fa8d0 : 0);
      m.userData.baseEmissive = m.emissive.getHex();
    }
  });
}

export function createPolishing(): WwScene {
  return withThickMul(1.4, build);
}

function build(): WwScene {
  const group = new THREE.Group();
  group.add(at(box(10.9, SL, 5.3, C.concrete), -0.45, SL / 2, -0.65));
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

  // river strip along the right edge
  deck.add(at(box(1.1, 0.06, 5.3, C.water, { edges: false }), 4.45, 0.03, -0.65));

  // ---------- inlet pipe from the secondary tanks ----------
  P.reg("filter", pipeElbow([[-4.5, 0.5, -3.1], [-4.5, 0.5, -1.5]], 0.14, C.pipe));
  flow([[-4.5, 0.5, -3.1], [-4.5, 0.5, -1.5], [-4.5, 0.4, -1.2]], W.SETTLED, 5);

  // ---------- disc filter ----------
  P.reg("filter", at(rectTank(3.0, 2.0, 1.3, 0.15, ["+z"]), FX, 0, CZ));
  deck.add(at(waterBox(2.96, 0.7, 1.96, W.SETTLED), FX, 0, CZ));
  const drum = P.reg("filter", at(new THREE.Group(), FX, SHAFT_Y, CZ));
  drum.add(at(xcyl(0.07, 3.0, C.shaft, 20), -0.3, 0, 0));
  drum.add(xcyl(0.17, 2.1, C.shaft, 24));
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.4;
    drum.add(at(xcyl(DISC_R, 0.06, C.white, 36), x, 0, 0));
    drum.add(at(box(0.02, 0.35, 0.08, C.red, { edges: false, hull: false }), x + 0.04, 0.4, 0));
  }
  // drive on the left, on a plinth
  P.reg("filter", at(box(0.6, 0.41, 0.4, C.concrete), -5.4, 0.205, CZ));
  P.reg("filter", at(makeMotor(0.17, 0.5), -5.4, 0.41, CZ, Math.PI));
  P.reg("filter", tag("DF-701", -5.4, 0.2, CZ + 0.21));
  // spray bar over the discs, on two brackets, fed from the backwash pump
  P.reg("backwash", at(xcyl(0.04, 3.2, C.pipe, 16), FX, 1.45, CZ));
  for (const x of [-4.88, -1.72]) deck.add(at(box(0.1, 0.15, 0.1, C.steelD), x, 1.375, CZ));
  for (let i = 0; i < 6; i++) P.reg("backwash", at(cyl(0.03, 0.14, C.pipe, 12), FX + (i - 2.5) * 0.4, 1.38, CZ));
  P.reg("backwash", at(makePump(0.55), PUMP_X, 0, PUMP_Z));
  P.reg("backwash", tag("P-702A", PUMP_X, 0.12, PUMP_Z + 0.45));
  P.reg("backwash", pipeElbow([[PUMP_X - 0.25, 0.5, PUMP_Z], [PUMP_X - 0.25, 1.45, PUMP_Z], [PUMP_X - 0.25, 1.45, CZ]], 0.05, C.pipe));
  // walkway along the back rim
  deck.add(at(walkway(3.4, 0.5), FX, 1.3, -2.2));
  deck.add(handrail([[FX - 1.7, 1.3, -2.45], [FX + 1.7, 1.3, -2.45]]));
  // transfer between the two tanks
  deck.add(at(box(0.25, 0.6, 0.6, C.concrete), -1.675, 0.3, CZ));

  // ---------- UV channel ----------
  P.reg("uv", at(rectTank(4.3, 1.4, 1.1, 0.15, ["+z"]), 0.7, 0, CZ));
  deck.add(at(waterBox(3.8, 0.72, 1.36, W.CLEAR), 0.45, 0, CZ));
  deck.add(at(waterBox(0.36, 0.4, 1.36, W.CLEAR), 2.65, 0, CZ));
  P.reg("uv", at(box(0.1, 0.75, 1.36, C.concrete), WEIR_X, 0.375, CZ));
  const rods: THREE.Object3D[][] = BANK_X.map((x) => {
    const bank = makeBank();
    P.reg("uv", at(bank.g, x, 0, CZ));
    return bank.rods;
  });

  // ---------- ballast cabinets behind the channel, with cables to the banks ----------
  BANK_X.forEach((x, i) => {
    P.reg("ballast", at(makePanel(0.5, 1.3, 0.35, [`UV-70${i + 1}`, "15 kW"]), x, 0, -2.55));
    P.reg("ballast", tube([[x, 1.3, -2.55], [x, 1.5, -2.0], [x, 1.3, -1.35]], 0x2b3038, 0.02, { thick: 0.006 }));
  });

  // ---------- instruments in front ----------
  P.reg("sensors", at(makeInstrument("LIT-702", 0.9), -4.7, 0, 0.55));
  P.reg("sensors", at(makeInstrument("TIT-701", 0.9), -1.7, 0, 0.55));
  P.reg("sensors", at(makeInstrument("AIT-703", 0.9), 0.45, 0, 0.55));

  // ---------- outfall: pipe, magnetic flow meter, drop into the river ----------
  P.reg("outfall", pipeElbow([[2.7, PIPE_Y, CZ], [4.1, PIPE_Y, CZ]], 0.12, C.pipe));
  const meter = P.reg("outfall", at(new THREE.Group(), 3.5, PIPE_Y, CZ));
  meter.add(xcyl(0.2, 0.32, C.white, 24));
  meter.add(at(box(0.2, 0.18, 0.2, C.white), 0, 0.29, 0));
  flow([[2.8, PIPE_Y, CZ], [4.1, PIPE_Y, CZ], [4.15, 0.15, CZ], [4.17, 0.04, CZ]], W.CLEAR, 6);

  const set = (state: Record<string, number>) => {
    const lit = Math.round(state.banks ?? 0);
    rods.forEach((bank, i) => bank.forEach((r) => light(r, i < lit)));
  };
  set({ banks: 2 });

  return {
    group,
    groundY: 0,
    anchors: {
      filter: A(FX, 1.7, CZ),
      backwash: A(PUMP_X, 0.9, PUMP_Z),
      uv: A(0.45, 1.5, CZ),
      ballast: A(0.45, 1.5, -2.55),
      sensors: A(0.45, 1.15, 0.55),
      outfall: A(3.5, 0.7, CZ),
    },
    target: v(-0.4, 0.9, -0.4),
    extent: { w: 11.5, h: 5.5 },
    highlight: (id) => P.highlight(id),
    update: (dt) => {
      drum.rotation.x += 0.25 * dt;
      for (const f of flows) f.update(dt);
      return true;
    },
    set,
  };
}
