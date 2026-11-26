// Lesson 4: primary settling. A round tank cut open toward the camera so that the conical floor shows, with the hopper,
// centre well, the turning scraper bridge, a V-notch weir with launder and the scum skimmer; part of the second tank
// behind it; a small pump room with two progressive cavity pumps and a panel.
// `set` reads: tanks 1|2 (with 1 the second tank stands empty).
import * as THREE from "three";
import { at, box, C, cyl, part, withThickMul, xcyl, type Pt } from "../../learn/toon";
import {
  handrail, makeFlow, makeGearmotor, makeMotor, makePanel, partsOf, pipeElbow, rectTank, roundTank, W, walkway,
  waterDisc, type Flow,
} from "../kit";
import type { WwScene } from "./types";

const SLAB = 0.3;
const WALL = 0.2;
const FL = SLAB + WALL; // top of the tank floor
const R = 2.0; // inner radius
const H = 1.5; // wall height above the floor
const TOP = FL + H;
const R_WATER = R - 0.4; // inside the weir plate; between plate and wall is the launder
const WATER_H = 1.2;
const LAUNDER_Y = FL + 0.95;
const CUT_FROM = 0;
const CUT_TO = 1.8; // radians from +z toward +x
const CUT_LEN = 2 * Math.PI - (CUT_TO - CUT_FROM);
const T1 = { x: -0.9, z: 1.0 };
const T2 = { x: -3.4, z: -3.0 };
const ROOM = { x: 3.3, z: 0.7, floor: SLAB + 0.12 };
const PUMP_X = 3.0;
const PUMP_Z = [0.2, 1.1];
const AXIS_Y = ROOM.floor + 0.29;
const SPIN = 0.3; // rad/s

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** The tank body shared by both tanks: shell, conical floor fill, water inside the weir. */
function makeBasin(): { group: THREE.Group; water: THREE.Group } {
  const group = new THREE.Group();
  group.add(at(roundTank(R, H, WALL, CUT_FROM, CUT_TO), 0, SLAB, 0));
  const profile = [[0.001, 0], [R, 0], [R, 0.55], [0.4, 0.05], [0.001, 0.05]].map(([x, y]) => new THREE.Vector2(x, y));
  group.add(at(part(new THREE.LatheGeometry(profile, 48), C.concrete, { hull: false, side: THREE.DoubleSide }), 0, FL, 0));
  const water = at(waterDisc(R_WATER, WATER_H, W.SETTLED, CUT_FROM, CUT_TO), 0, FL, 0);
  group.add(water);
  return { group, water };
}

/** Centre well: an open ring cut on the same side as the tank. */
function makeWellRing(): THREE.Group {
  const geom = new THREE.CylinderGeometry(0.5, 0.5, 0.8, 32, 1, true, CUT_TO, CUT_LEN);
  return at(part(geom, C.steel, { hull: false, side: THREE.DoubleSide }), 0, FL + 1.0, 0);
}

/** Weir plate with `n` V-notches along the arc from `a0` over `len` radians, as one strip (angle from +z toward +x). */
function weirPlate(r: number, y0: number, yTop: number, notch: number, n: number, a0: number, len: number): THREE.BufferGeometry {
  const pos: number[] = [];
  const idx: number[] = [];
  const steps = 2 * n;
  for (let k = 0; k <= steps; k++) {
    const a = a0 + (len * k) / steps;
    const top = k % 2 === 0 ? yTop : yTop - notch;
    pos.push(r * Math.sin(a), y0, r * Math.cos(a), r * Math.sin(a), top, r * Math.cos(a));
    if (k < steps) idx.push(2 * k, 2 * k + 2, 2 * k + 1, 2 * k + 1, 2 * k + 2, 2 * k + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Points on a circle of radius r around (cx, cz), angle from +z toward +x. */
function arc(cx: number, cz: number, r: number, a0: number, a1: number, n: number, y: number): Pt[] {
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [cx + r * Math.sin(a), y, cz + r * Math.cos(a)];
  });
}

/** Progressive cavity pump, shaft along x, centre of the stator at the origin, standing on y = 0. */
function makePcPump(): THREE.Group {
  const g = new THREE.Group();
  g.add(at(box(1.8, 0.08, 0.5, C.steelD), 0.15, 0.04, 0));
  g.add(at(box(0.4, 0.32, 0.4, C.steel), -0.55, 0.29, 0));
  g.add(at(xcyl(0.15, 0.8, C.steel), 0, 0.29, 0));
  g.add(at(xcyl(0.11, 0.25, C.shaft, 20), 0.5, 0.29, 0));
  g.add(at(makeMotor(0.17, 0.45), 0.8, 0, 0));
  return g;
}

export function createPrimary(): WwScene {
  return withThickMul(1.4, build);
}

function build(): WwScene {
  const group = new THREE.Group();
  const parts = partsOf(group);
  const local = (id: string, p: { x: number; z: number }): THREE.Group => parts.reg(id, at(new THREE.Group(), p.x, 0, p.z));
  const flows: Flow[] = [];
  const addFlow = (points: Pt[], color: number, n: number): void => {
    const f = makeFlow(points, color, n, 0.07);
    group.add(f.group);
    flows.push(f);
  };

  group.add(at(box(10.8, SLAB, 8.7, C.terrain), -0.4, SLAB / 2, -1.05));

  // ---------- tank 1 ----------
  const basin = makeBasin();
  group.add(at(basin.group, T1.x, 0, T1.z));

  const well = local("well", T1);
  well.add(makeWellRing());
  well.add(pipeElbow([[-3.7, FL + 0.5, 0], [-0.6, FL + 0.5, 0]], 0.1));
  addFlow([[T1.x - 3.7, FL + 0.5, T1.z], [T1.x - 0.6, FL + 0.5, T1.z]], W.RAW, 6);

  const hopper = local("hopper", T1);
  hopper.add(at(cyl(0.38, 0.1, W.SLUDGE, 28), 0, FL + 0.06, 0));
  parts.reg("hopper", pipeElbow([[T1.x + 0.4, AXIS_Y, T1.z], [2.2, AXIS_Y, 1.0]], 0.1));
  addFlow([[T1.x + 0.3, AXIS_Y, T1.z], [2.2, AXIS_Y, 1.0], [2.45, AXIS_Y, PUMP_Z[0] ?? 0]], W.SLUDGE, 6);

  // scraper: hub, shaft, beam with walkway and drive, two blades along the cone
  const scraper = local("scraper", T1);
  scraper.add(at(cyl(0.3, 0.3, C.steelD), 0, TOP + 0.25, 0));
  scraper.add(at(cyl(0.08, TOP + 0.15 - (FL + 0.2), C.shaft, 20), 0, (TOP + 0.15 + FL + 0.2) / 2, 0));
  scraper.add(at(box(2.2, 0.18, 0.3, C.steel), 1.15, TOP + 0.3, 0));
  scraper.add(at(walkway(2.0, 0.6), 1.2, TOP + 0.39, 0));
  for (const z of [-0.3, 0.3]) scraper.add(handrail([[0.3, TOP + 0.39, z], [2.1, TOP + 0.39, z]]));
  scraper.add(at(box(0.35, 0.25, 0.4, C.steelD), R + 0.05, TOP + 0.12, 0));
  scraper.add(at(makeGearmotor(0.45), 2.05, TOP + 0.39, 0));
  const slope = Math.atan2(0.55, R - 0.4);
  for (const ry of [0, Math.PI]) {
    const arm = at(new THREE.Group(), 0, FL + 0.2, 0, ry);
    const tilt = at(new THREE.Group(), 0.4, 0, 0);
    tilt.rotation.z = slope;
    tilt.add(at(box(1.7, 0.1, 0.12, C.steel), 0.85, 0, 0));
    tilt.add(at(box(1.7, 0.22, 0.04, C.steelD), 0.85, -0.15, 0));
    arm.add(tilt);
    scraper.add(arm);
  }

  // scum skimmer on the same bridge, and the scum box on the wall
  const skimmer = local("scum", T1);
  for (const x of [1.4, 1.7]) skimmer.add(at(box(0.04, 0.55, 0.04, C.steelD), x, TOP + 0.2 - 0.275, 0.35));
  skimmer.add(at(box(0.9, 0.28, 0.04, C.steelD), 1.55, FL + WATER_H, 0.35, 0.7));
  const scumA = 2.5;
  const scumBox = local("scum", T1);
  scumBox.add(at(box(0.7, 0.4, 0.5, C.steel), (R - 0.35) * Math.sin(scumA), FL + WATER_H - 0.1, (R - 0.35) * Math.cos(scumA), scumA));
  const scumY = FL + WATER_H - 0.1;
  scumBox.add(pipeElbow([[(R - 0.1) * Math.sin(scumA), scumY, (R - 0.1) * Math.cos(scumA)], [3.0 * Math.sin(scumA), scumY, 3.0 * Math.cos(scumA)]], 0.06));

  // V-notch weir plate and launder, with the settled water falling along it to the outlet
  const weir = local("weir", T1);
  const launderRing = new THREE.RingGeometry(R - 0.4, R, 48, 1, CUT_TO - Math.PI / 2, CUT_LEN).rotateX(-Math.PI / 2);
  weir.add(at(part(launderRing, C.concrete, { hull: false, side: THREE.DoubleSide }), 0, LAUNDER_Y, 0));
  weir.add(part(weirPlate(R - 0.4, LAUNDER_Y, FL + WATER_H + 0.1, 0.12, 18, CUT_TO, CUT_LEN), C.steel, { hull: false, side: THREE.DoubleSide }));
  weir.add(pipeElbow([[0, LAUNDER_Y + 0.1, -R + 0.2], [0, LAUNDER_Y + 0.1, -2.6], [0, SLAB + 0.5, -2.6]], 0.14));
  const out: Pt[] = [[T1.x, LAUNDER_Y + 0.15, T1.z - 2.6]];
  addFlow([...arc(T1.x, T1.z, R - 0.2, CUT_TO, Math.PI, 6, LAUNDER_Y + 0.15), ...out], W.SETTLED, 6);
  addFlow([...arc(T1.x, T1.z, R - 0.2, 2 * Math.PI, Math.PI, 6, LAUNDER_Y + 0.15), ...out], W.SETTLED, 6);

  // ---------- tank 2, only partly seen: stands full or empty ----------
  const basin2 = makeBasin();
  group.add(at(basin2.group, T2.x, 0, T2.z));
  group.add(at(makeWellRing(), T2.x, 0, T2.z));
  group.add(at(box(2.2, 0.18, 0.3, C.steel), T2.x + 1.15, TOP + 0.3, T2.z));
  group.add(at(cyl(0.3, 0.3, C.steelD), T2.x, TOP + 0.25, T2.z));

  // ---------- pump room: two progressive cavity pumps, suction header, discharge header, panel ----------
  group.add(at(rectTank(2.6, 2.0, 1.6, 0.12, ["+x", "+z"]), ROOM.x, SLAB, ROOM.z));
  parts.reg("pump", pipeElbow([[2.2, AXIS_Y, PUMP_Z[0] ?? 0], [2.2, AXIS_Y, PUMP_Z[1] ?? 0]], 0.1));
  for (const z of PUMP_Z) {
    parts.reg("pump", at(makePcPump(), PUMP_X, ROOM.floor, z));
    parts.reg("pump", pipeElbow([[2.2, AXIS_Y, z], [2.45, AXIS_Y, z]], 0.1));
    parts.reg("pump", pipeElbow([[PUMP_X, AXIS_Y + 0.15, z], [PUMP_X, 1.4, z], [PUMP_X, 1.4, -2.0]], 0.1));
  }
  parts.reg("pump", at(makePanel(0.5, 1.3, 0.35, ["P-302", "A  B"]), 4.3, ROOM.floor, 0));

  // ---------- state ----------
  const set = (s: Record<string, number>): void => {
    basin2.water.visible = (s.tanks ?? 2) >= 2;
  };
  set({});

  let angle = 0;
  const update = (dt: number): boolean => {
    angle += dt * SPIN;
    scraper.rotation.y = angle;
    skimmer.rotation.y = angle;
    for (const f of flows) f.update(dt);
    return true;
  };

  return {
    group,
    groundY: 0,
    anchors: {
      well: v(T1.x, FL + 1.4, T1.z),
      scraper: v(T1.x + 1.2, TOP + 0.6, T1.z),
      weir: v(T1.x - 1.8, LAUNDER_Y + 0.25, T1.z - 0.8),
      scum: v(T1.x + (R - 0.35) * Math.sin(scumA), FL + WATER_H + 0.2, T1.z + (R - 0.35) * Math.cos(scumA)),
      hopper: v(T1.x + 0.5, FL + 0.2, T1.z + 0.3),
      pump: v(PUMP_X, AXIS_Y + 0.4, 0.65),
    },
    target: v(-0.4, 1.0, -1.1),
    extent: { w: 14, h: 6.5 },
    highlight: parts.highlight,
    set,
    update,
  };
}
