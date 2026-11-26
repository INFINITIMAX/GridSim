// Lesson 11: the electrical building (two walls, no roof) and its yard. Inside: medium-voltage switchgear (4 panels), main
// switchboard (two halves and a tie panel), drives, UPS with batteries, cable trays. Outside: two transformers in bays,
// the generator set in an open container, the cable entry pole.
// set(): t1, t2 (that transformer has voltage, 0/1) and gen (the set runs, 0/1): lamps and fans; other keys ignored.
import * as THREE from "three";
import { at, box, C, cyl, part, rbox, tube, withThickMul, xcyl, zcyl } from "../../learn/toon";
import { makeMcc, makePanel, partsOf, tagPlate } from "../kit";
import type { WwScene } from "./types";

const WALL_H = 3.0;
const TRAY_Y = 2.3;
const BACK_Z = -2.95; // row of switchgear against the back wall
const MV_X = [-4.4, -3.7, -3.0, -2.3];
const VFD_Z = [-1.8, -1.0, -0.2];
const PAD = 0.12; // top of a transformer bay
const TZ = -2.45;
const GX = 3.4; // centre of the generator container
const GZ = 2.5;
const T_FAN = 5;
const G_FAN = 9;
const OFF = 0x6b7480;
const GREEN = 0x45d07a;
const AMBER = 0xe8b931;
const PORCELAIN = 0xb08968;
const WOOD = 0x8a6b4a;

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export function createElectrical(): WwScene {
  return withThickMul(1.4, build);
}

/** A lamp that is grey when off and glows in its own colour when on. */
interface Lamp {
  mesh: THREE.Mesh;
  mat: THREE.MeshLambertMaterial;
  on: number;
}

function makeLamp(on: number, r: number): Lamp {
  const mat = new THREE.MeshLambertMaterial({ color: OFF });
  return { mesh: new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat), mat, on };
}

function light(l: Lamp, lit: boolean): void {
  l.mat.color.setHex(lit ? l.on : OFF);
  l.mat.emissive.setHex(lit ? l.on : 0);
}

/** Cooling fan facing +z: ring and a cross of blades. `blades` turns about z. */
function fan(r: number): { group: THREE.Group; blades: THREE.Group } {
  const group = new THREE.Group();
  group.add(part(new THREE.TorusGeometry(r, r * 0.12, 8, 28), C.steelD));
  const blades = new THREE.Group();
  blades.add(zcyl(r * 0.2, r * 0.2, 0.06, C.steelD, 14));
  blades.add(box(r * 1.7, r * 0.2, 0.02, C.shaft));
  blades.add(box(r * 0.2, r * 1.7, 0.02, C.shaft));
  group.add(blades);
  return { group, blades };
}

/** Cable tray along x with a bundle of cables, centred, its floor on y = 0. */
function tray(len: number): THREE.Group {
  const g = new THREE.Group();
  g.add(box(len, 0.04, 0.34, C.steelD));
  for (const s of [-1, 1]) g.add(at(box(len, 0.1, 0.03, C.steelD), 0, 0.07, s * 0.155));
  g.add(at(box(len * 0.92, 0.05, 0.18, 0x2b3038, { edges: false }), 0, 0.045, 0));
  return g;
}

/** Medium-voltage cubicle, 0.7 wide, base on y = 0, front toward +z. */
function mvPanel(): THREE.Group {
  const g = new THREE.Group();
  g.add(at(box(0.7, 0.08, 0.74, C.steelD), 0, 0.04, 0));
  g.add(at(box(0.66, 1.92, 0.7, C.white), 0, 1.04, 0));
  g.add(at(box(0.56, 1.0, 0.02, C.white), 0, 0.8, 0.36));
  g.add(at(box(0.4, 0.3, 0.02, C.lcd, { lw: 1.1 }), 0, 1.55, 0.36));
  g.add(at(box(0.03, 0.2, 0.03, C.shaft, { edges: false }), 0.2, 0.85, 0.38));
  return g;
}

/** Battery rack with two shelves of six blocks, base on y = 0. */
function batteryRack(): THREE.Group {
  const g = new THREE.Group();
  g.add(at(box(1.5, 0.06, 0.6, C.steelD), 0, 0.03, 0));
  for (const sx of [-1, 1]) g.add(at(box(0.05, 1.3, 0.5, C.steelD), sx * 0.72, 0.71, 0));
  for (const y of [0.3, 0.8]) {
    g.add(at(box(1.4, 0.04, 0.5, C.steelD), 0, y, 0));
    for (let i = 0; i < 6; i++) g.add(at(box(0.2, 0.22, 0.4, C.gen), -0.55 + i * 0.22, y + 0.13, 0));
  }
  g.add(at(box(1.5, 0.05, 0.55, C.steelD), 0, 1.38, 0));
  return g;
}

/** Oil transformer, base on y = 0, HV bushings on the lid, LV cable box at the back (-z) with a cable up to the tray. */
function transformer(name: string): { group: THREE.Group; blades: THREE.Group } {
  const g = new THREE.Group();
  g.add(at(box(1.3, 0.1, 0.9, C.steelD), 0, 0.05, 0));
  g.add(at(rbox(0.9, 0.8, 0.62, 0.05, C.steel), 0, 0.5, 0));
  g.add(at(box(0.96, 0.05, 0.68, C.steelD), 0, 0.925, 0));
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g.add(at(box(0.035, 0.62, 0.5, C.steel), s * (0.5 + i * 0.07), 0.5, 0)); // radiator fins
  g.add(at(xcyl(0.11, 0.8, C.steelD), 0, 1.15, -0.18)); // conservator
  for (const sx of [-0.25, 0.25]) g.add(at(box(0.06, 0.2, 0.1, C.steelD), sx, 1.0, -0.18));
  for (const sx of [-0.25, 0, 0.25]) {
    g.add(at(cyl(0.04, 0.4, PORCELAIN, 16), sx, 1.15, 0.12));
    g.add(at(cyl(0.07, 0.03, PORCELAIN, 16), sx, 1.05, 0.12));
  }
  g.add(at(box(0.7, 0.4, 0.2, C.steelD), 0, 0.45, -0.41));
  for (const sx of [-0.24, -0.08, 0.08, 0.24]) g.add(at(cyl(0.03, 0.2, C.white, 12), sx, 0.75, -0.41));
  g.add(tube([[0, 0.85, -0.41], [0, 0.85, -0.65], [0, TRAY_Y - PAD, -0.65]], 0x2b3038, 0.05));
  const f = fan(0.15);
  g.add(at(f.group, 0, 0.3, 0.34));
  const plate = at(tagPlate(name), 0, 0.72, 0.315);
  plate.scale.setScalar(0.8);
  g.add(plate);
  return { group: g, blades: f.blades };
}

/** Generator set in an open container (back and left walls only), centred on the floor, base on y = 0. */
function genSet(): { group: THREE.Group; blades: THREE.Group } {
  const g = new THREE.Group();
  g.add(at(box(3.4, 0.1, 1.7, C.steelD), 0, 0.05, 0));
  g.add(at(box(3.4, 1.9, 0.06, C.steel), 0, 1.0, -0.82));
  g.add(at(box(0.06, 1.9, 1.7, C.steel), -1.67, 1.0, 0));
  for (const dx of [-1.65, 1.65]) g.add(at(box(0.1, 1.9, 0.1, C.steelD), dx, 1.0, 0.8));
  g.add(at(box(3.4, 0.08, 0.08, C.steelD), 0, 1.94, 0.8));
  g.add(at(box(2.8, 0.12, 0.9, C.base), 0.1, 0.16, 0)); // skid
  g.add(at(rbox(1.2, 0.7, 0.7, 0.06, C.steel), -0.45, 0.62, 0)); // engine
  for (let i = 0; i < 4; i++) g.add(at(box(0.18, 0.14, 0.62, C.steelD), -0.85 + i * 0.28, 1.04, 0));
  g.add(at(xcyl(0.16, 0.25, C.red, 24), 0.275, 0.62, 0)); // coupling
  g.add(at(xcyl(0.36, 0.9, C.gen, 32), 0.85, 0.62, 0)); // alternator
  for (const x of [0.6, 1.1]) g.add(at(xcyl(0.38, 0.04, C.gen, 32, { thick: 0.008, lw: 1 }), x, 0.62, 0));
  g.add(at(box(0.3, 0.2, 0.3, C.steelD), 0.85, 1.08, 0));
  g.add(at(box(0.14, 1.1, 1.3, C.steelD), -1.5, 0.77, 0)); // radiator
  const f = fan(0.45);
  g.add(at(f.group, -1.3, 0.77, 0, Math.PI / 2)); // faces +x
  g.add(at(cyl(0.07, 1.8, C.pipe, 16), -0.15, 1.95, -0.35)); // exhaust and silencer
  g.add(at(cyl(0.2, 0.8, C.steelD, 24), -0.15, 2.3, -0.35));
  g.add(at(xcyl(0.2, 1.0, C.white, 24), 0.45, 1.5, -0.55)); // day tank on the back wall
  for (const x of [0.1, 0.8]) g.add(at(box(0.08, 0.3, 0.12, C.steelD), x, 1.25, -0.6));
  const plate = at(tagPlate("G"), 1.3, 1.65, -0.755);
  plate.scale.setScalar(0.8);
  g.add(plate);
  return { group: g, blades: f.blades };
}

/** Wooden pole with a crossarm, insulators, and a conduit down to the cable box, base on y = 0. */
function pole(): THREE.Group {
  const g = new THREE.Group();
  g.add(at(cyl(0.1, 3.6, WOOD, 16), 0, 1.8, 0));
  g.add(at(box(1.3, 0.08, 0.1, 0x6e5238), 0, 3.3, 0));
  for (const dx of [-0.5, 0, 0.5]) g.add(at(cyl(0.03, 0.2, C.white, 12), dx, 3.44, 0));
  g.add(at(cyl(0.035, 3.0, C.steelD, 12), 0, 1.55, 0.13));
  g.add(at(box(0.3, 0.5, 0.2, C.steelD), 0, 0.25, 0.15));
  return g;
}

function build(): WwScene {
  const group = new THREE.Group();
  const P = partsOf(group);

  // ---------- slab, building (back and left walls, floor), cable trench ----------
  group.add(at(box(10.8, 0.3, 7.4, C.concrete), 0, -0.15, 0.1));
  group.add(at(box(6.6, WALL_H, 0.2, C.white), -1.8, WALL_H / 2, -3.4));
  group.add(at(box(0.2, WALL_H, 4.8, C.white), -5.0, WALL_H / 2, -0.9));
  group.add(at(box(6.4, 0.03, 4.7, 0xe6e9ec, { edges: false, hull: false }), -1.7, 0.015, -0.95));
  P.reg("mv", at(box(0.34, 0.05, 5.25, C.base), -3.7, 0.025, 0.075));

  // ---------- cable entry pole in front of the building ----------
  P.reg("mv", at(pole(), -3.7, 0, 2.7));

  // ---------- medium-voltage switchgear ----------
  for (const x of MV_X) P.reg("mv", at(mvPanel(), x, 0, BACK_Z));

  // ---------- main switchboard: half A, tie panel, half B, with a lamp bar on each half ----------
  const lampA = makeLamp(GREEN, 0.05);
  const lampB = makeLamp(GREEN, 0.05);
  P.reg("lv", at(makeMcc(2), -1.0, 0, BACK_Z));
  P.reg("lv", at(makeMcc(2), 0.8, 0, BACK_Z));
  P.reg("lv", at(makePanel(0.58, 1.7, 0.5, ["TIE", "Q3"]), -0.1, 0, BACK_Z));
  const statusBar = (cx: number, name: string, l: Lamp) => {
    P.reg("lv", at(box(1.3, 0.14, 0.3, C.white), cx, 1.77, BACK_Z + 0.1));
    const plate = P.reg("lv", at(tagPlate(name), cx - 0.25, 1.77, BACK_Z + 0.255));
    plate.scale.setScalar(0.6);
    l.mesh.position.set(cx + 0.3, 1.77, BACK_Z + 0.255);
    group.add(l.mesh);
  };
  statusBar(-1.0, "T1", lampA);
  statusBar(0.8, "T2", lampB);

  // ---------- drives along the left wall, UPS and batteries ----------
  for (const z of VFD_Z) P.reg("vfd", at(makePanel(0.7, 1.9, 0.5, ["VFD", "50 Hz"]), -4.6, 0, z, Math.PI / 2));
  P.reg("ups", at(makePanel(0.8, 1.7, 0.6, ["UPS-101", "230 V"]), -3.0, 0, 0.6));
  P.reg("ups", at(batteryRack(), -1.3, 0, 0.6));

  // ---------- cable trays: over the switchgear, over the drives, and out to the transformers ----------
  group.add(at(tray(6.2), -1.7, TRAY_Y, -3.1));
  group.add(at(tray(3.3), -4.62, TRAY_Y, -1.25, Math.PI / 2));
  P.reg("tr", at(tray(3.8), 3.4, TRAY_Y, -3.1));
  for (const x of [3.5, 5.25]) P.reg("tr", at(cyl(0.035, TRAY_Y, C.steelD, 12), x, TRAY_Y / 2, -3.1));

  // ---------- two transformers, each on its own bay with a beacon ----------
  const bay = (tx: number, name: string) => {
    const t = transformer(name);
    P.reg("tr", at(box(1.8, 0.1, 1.6, C.concrete), tx, 0.05, TZ));
    P.reg("tr", at(box(1.56, 0.02, 1.36, C.base, { edges: false, hull: false }), tx, 0.11, TZ));
    P.reg("tr", at(t.group, tx, PAD, TZ));
    P.reg("tr", at(cyl(0.025, 0.9, C.steelD, 12), tx - 0.72, PAD + 0.45, TZ + 0.62));
    const l = makeLamp(GREEN, 0.06);
    l.mesh.position.set(tx - 0.72, PAD + 0.95, TZ + 0.62);
    group.add(l.mesh);
    return { blades: t.blades, lamp: l };
  };
  const bay1 = bay(2.55, "T1");
  const bay2 = bay(4.45, "T2");

  // ---------- generator set, its control panel and beacon ----------
  const gs = genSet();
  P.reg("gen", at(gs.group, GX, 0, GZ));
  P.reg("gen", at(makePanel(0.5, 1.3, 0.3, ["GCP", "400 kVA"]), 1.45, 0, 3.0));
  const lampG = makeLamp(AMBER, 0.07);
  lampG.mesh.position.set(GX + 1.65, 2.04, GZ + 0.8);
  group.add(lampG.mesh);

  // ---------- state ----------
  let t1 = 1;
  let t2 = 1;
  let gen = 0;
  const apply = () => {
    light(lampA, t1 > 0);
    light(bay1.lamp, t1 > 0);
    light(lampB, t2 > 0);
    light(bay2.lamp, t2 > 0);
    light(lampG, gen > 0);
  };
  apply();

  return {
    group,
    anchors: {
      mv: v(-3.05, 2.2, BACK_Z),
      tr: v(3.5, 1.7, TZ),
      lv: v(-0.2, 2.0, BACK_Z),
      gen: v(GX, 2.2, GZ),
      vfd: v(-4.6, 1.95, -0.9),
      ups: v(-2.15, 1.9, 0.6),
    },
    target: v(-0.2, 1.2, -0.2),
    extent: { w: 12.4, h: 6.2 },
    groundY: -0.3,
    highlight: P.highlight,
    set: (s) => {
      t1 = s.t1 ?? t1;
      t2 = s.t2 ?? t2;
      gen = s.gen ?? gen;
      apply();
    },
    update: (dt) => {
      if (t1 > 0) bay1.blades.rotation.z += T_FAN * dt;
      if (t2 > 0) bay2.blades.rotation.z += T_FAN * dt;
      if (gen > 0) gs.blades.rotation.z += G_FAN * dt;
      return t1 > 0 || t2 > 0 || gen > 0;
    },
  };
}
