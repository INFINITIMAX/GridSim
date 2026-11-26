// Lesson 3: screens and grit. Two step-screen channels (cut open toward +z), the screenings chute and wash press with
// a red skip, an aerated grit chamber with a travelling bridge, the grit classifier, the grit blowers and a Parshall flume.
// `set` reads: clog 0..0.9 (upstream level rises), rake 0/1 (the rakes travel).
import * as THREE from "three";
import { at, box, C, part, tube, withThickMul, xcyl, type Pt } from "../../learn/toon";
import {
  handrail, makeBlower, makeBubbles, makeFlow, makeGearmotor, makeInstrument, makeMotor, partsOf, pipeElbow,
  rectTank, W, walkway, waterBox, type Flow,
} from "../kit";
import type { WwScene } from "./types";

const SLAB = 0.3;
const WALL = 0.15;
const FL = SLAB + WALL; // top of the channel floors
const CH_H = 1.2;
const CH_TOP = FL + CH_H;
const Z0 = -1.9; // centre line of the back strip (channels, grit chamber, flume)
const ZC = [Z0 - 0.8, Z0 + 0.8]; // the two channels
const XS = [-4.2, -3.6]; // screens, staggered so that both chutes reach the same hopper
const SCREEN_LEN = 1.9;
const INCLINE = 0.3;
const RAKE_TRAVEL = 1.55;
const GRIT_TOP = FL + 1.8;
const GRIT_X = 0.6;
const WATER_DOWN = 0.55;
const WATER_UP = 0.5;
const SCREW_ANGLE = 0.35;

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** One step screen in a channel at z = 0 (group origin: bottom of the screen on the floor). */
function makeScreen(): { group: THREE.Group; rake: THREE.Group } {
  const group = new THREE.Group();
  const inc = new THREE.Group();
  inc.rotation.z = -INCLINE;
  for (let i = 0; i < 7; i++) inc.add(at(box(0.04, SCREEN_LEN, 0.05, C.steelD, { edges: false }), 0, SCREEN_LEN / 2, -0.51 + i * 0.17));
  for (const z of [-0.6, 0.6]) inc.add(at(box(0.06, SCREEN_LEN, 0.06, C.steel), 0, SCREEN_LEN / 2, z));
  const rake = new THREE.Group();
  rake.add(at(box(0.1, 0.12, 1.2, C.red), -0.1, 0, 0));
  for (let i = 0; i < 5; i++) rake.add(at(box(0.2, 0.04, 0.05, C.steelD, { edges: false }), -0.02, 0, -0.48 + i * 0.24));
  inc.add(rake);
  group.add(inc);
  const headX = SCREEN_LEN * Math.sin(INCLINE);
  const headY = SCREEN_LEN * Math.cos(INCLINE);
  group.add(at(box(0.5, 0.3, 1.3, C.steel), headX, headY + 0.1, 0));
  group.add(at(makeGearmotor(0.6), headX, headY + 0.25, 0));
  return { group, rake };
}

/** A sloped chute (box with two lips) from (z0, y0) down to (z1, y1) at the given x. */
function chute(x: number, z0: number, y0: number, z1: number, y1: number): THREE.Group {
  const len = Math.hypot(z1 - z0, y1 - y0);
  const g = new THREE.Group();
  g.add(box(0.4, 0.05, len, C.steel));
  for (const s of [-0.2, 0.2]) g.add(at(box(0.04, 0.14, len, C.steel, { hull: false }), s, 0.07, 0));
  g.rotation.x = Math.atan2(y0 - y1, z1 - z0);
  return at(g, x, (y0 + y1) / 2, (z0 + z1) / 2);
}

/** An inclined screw conveyor with its motor on the high end and two legs; origin at the low end, `y0` high. */
function makeScrew(len: number, y0: number): THREE.Group {
  const g = new THREE.Group();
  const tubeG = new THREE.Group();
  tubeG.add(at(xcyl(0.22, len, C.steel), len / 2, 0, 0));
  for (const x of [0.05, len - 0.05]) tubeG.add(at(xcyl(0.26, 0.08, C.steelD), x, 0, 0));
  tubeG.add(at(box(0.3, 0.3, 0.3, C.steelD), len - 0.2, -0.25, 0));
  tubeG.add(at(makeMotor(0.15, 0.4), len, -0.27, 0));
  tubeG.rotation.z = SCREW_ANGLE;
  g.add(tubeG);
  const floor = SLAB - y0;
  for (const x of [1.0, len - 0.4]) {
    const h = x * Math.sin(SCREW_ANGLE) - 0.22 - floor;
    g.add(at(box(0.14, h, 0.5, C.steelD), x * Math.cos(SCREW_ANGLE), floor + h / 2, 0));
  }
  return g;
}

/** Open-top skip, 0.9 x 0.7 x 0.9, standing on y = 0. */
function makeSkip(color: number): THREE.Group {
  const g = new THREE.Group();
  g.add(at(box(0.9, 0.7, 0.9, color), 0, 0.35, 0));
  g.add(at(box(0.78, 0.02, 0.78, C.steelD, { edges: false, hull: false }), 0, 0.71, 0));
  return g;
}

export function createHeadworks(): WwScene {
  return withThickMul(1.4, build);
}

function build(): WwScene {
  const group = new THREE.Group();
  const parts = partsOf(group);
  const flows: Flow[] = [];
  const addFlow = (points: Pt[], n: number): void => {
    const f = makeFlow(points, W.RAW, n, 0.07);
    group.add(f.group);
    flows.push(f);
  };

  group.add(at(box(10.3, SLAB, 7.2, C.terrain), -0.35, SLAB / 2, -0.4));

  // ---------- channels with divider, water (the upstream part follows the clog), screens ----------
  parts.reg("screens", at(rectTank(3.2, 3.0, CH_H, WALL, ["+z"]), -3.4, SLAB, Z0));
  parts.reg("screens", at(box(3.2, CH_H, 0.2, C.concrete), -3.4, FL + CH_H / 2, Z0));
  const upWater: THREE.Group[] = [];
  const upX = [-4.6, -4.3];
  const upW = [0.8, 1.4];
  const downX = [-3.0, -2.7];
  const downW = [2.4, 1.8];
  const rakes: THREE.Group[] = [];
  for (const [i, z] of ZC.entries()) {
    upWater.push(parts.reg("screens", at(waterBox(upW[i] ?? 1, 1, 1.4, W.RAW), upX[i] ?? 0, FL, z)));
    parts.reg("screens", at(waterBox(downW[i] ?? 1, WATER_DOWN, 1.4, W.RAW), downX[i] ?? 0, FL, z));
    const screen = makeScreen();
    parts.reg("screens", at(screen.group, XS[i] ?? 0, FL, z));
    rakes.push(screen.rake);
    addFlow([[-5.0, FL + WATER_DOWN + 0.03, z], [-1.8, FL + WATER_DOWN + 0.03, z]], 6);
  }
  parts.reg("screens", at(walkway(0.7, 3.0), -2.2, CH_TOP, Z0));
  parts.reg("screens", handrail([[-1.85, CH_TOP, ZC[0] ?? 0], [-1.85, CH_TOP, (ZC[1] ?? 0) + 0.7]]));

  // ---------- level sensors before and after the screens ----------
  parts.reg("dp", at(makeInstrument("LT-201A", 0.7), -4.7, CH_TOP, Z0));
  parts.reg("dp", at(makeInstrument("LT-201B", 0.7), -2.8, CH_TOP, Z0));
  parts.reg("dp", tube([[-4.7, CH_TOP + 0.8, Z0], [-3.7, CH_TOP + 1.3, Z0], [-2.8, CH_TOP + 0.8, Z0]], 0x2b3038, 0.02));

  // ---------- screenings: chutes, hopper, wash press, red skip ----------
  const headX = SCREEN_LEN * Math.sin(INCLINE);
  const headY = FL + SCREEN_LEN * Math.cos(INCLINE);
  for (const [i, z] of ZC.entries()) parts.reg("press", chute((XS[i] ?? 0) + headX, z + 0.2, headY - 0.1, 0.9, 1.55));
  parts.reg("press", at(part(new THREE.CylinderGeometry(0.85, 0.3, 0.6, 4).rotateY(Math.PI / 4), C.steel), -3.3, 1.2, 1.1));
  parts.reg("press", at(makeScrew(2.6, 0.75), -3.7, 0.75, 1.1));
  parts.reg("press", at(makeSkip(C.red), -1.45, SLAB, 1.1));

  // ---------- aerated grit chamber: water, rolling flow, air pipe with bubbles, hopper, travelling bridge ----------
  parts.reg("grit", at(rectTank(4.0, 3.0, 1.8, WALL, ["+z"]), GRIT_X, SLAB, Z0));
  parts.reg("grit", at(waterBox(4.0, 1.1, 3.0, W.RAW), GRIT_X, FL, Z0));
  const roll: Pt[] = [];
  for (let i = 0; i < 9; i++) {
    const t = i * 1.2;
    roll.push([-1.3 + i * 0.5, FL + 0.7 + 0.4 * Math.sin(t), Z0 + 0.6 * Math.cos(t)]);
  }
  addFlow(roll, 8);
  parts.reg("grit", at(part(new THREE.CylinderGeometry(0.6, 0.2, 0.35, 4).rotateY(Math.PI / 4), C.concrete), 0.3, FL + 0.17, Z0 + 0.7));
  parts.reg("grit", pipeElbow([[0.3, FL + 0.15, Z0 + 0.7], [0.3, FL + 0.15, 1.15]], 0.07));

  const bridge = new THREE.Group();
  const railY = GRIT_TOP + 0.04;
  for (const z of [Z0 - 1.575, Z0 + 1.6]) {
    bridge.add(at(box(0.35, 0.2, 0.3, C.steelD), 0, railY + 0.14, z));
  }
  bridge.add(at(box(0.3, 0.15, 3.4, C.steel), 0, railY + 0.35, Z0));
  bridge.add(at(walkway(0.5, 3.3), 0, railY + 0.45, Z0));
  bridge.add(handrail([[-0.25, railY + 0.45, Z0 + 1.6], [-0.25, railY + 0.45, Z0 - 1.6]]));
  bridge.add(at(makeGearmotor(0.4), 0, railY + 0.45, Z0 - 1.2));
  bridge.add(at(box(0.12, 1.0, 0.12, C.steelD), 0.15, railY - 0.5, Z0 + 0.2));
  parts.reg("grit", bridge);
  parts.reg("grit", at(box(4.4, 0.08, 0.12, C.steelD), GRIT_X, railY, Z0 - 1.575));
  parts.reg("grit", at(box(4.4, 0.08, 0.12, C.steelD), GRIT_X, railY, Z0 + 1.6));
  for (const x of [-1.2, GRIT_X, 2.4]) parts.reg("grit", at(box(0.15, GRIT_TOP - SLAB, 0.15, C.concrete), x, (GRIT_TOP + SLAB) / 2, Z0 + 1.6));

  // ---------- grit classifier with its skip ----------
  parts.reg("grit", at(box(0.9, 0.5, 0.9, C.steel), 0.3, 0.75, 1.6));
  parts.reg("grit", at(makeScrew(2.0, 0.75), 0.3, 0.75, 1.6));
  parts.reg("grit", at(makeSkip(C.steelD), 2.1, SLAB, 1.6));

  // ---------- grit blowers and the air pipe into the chamber ----------
  const blowerX = 3.9;
  for (const z of [2.0, 2.8]) parts.reg("gritair", at(makeBlower(0.5), blowerX, SLAB, z));
  const outX = blowerX - 0.175;
  const outY = SLAB + 0.65;
  parts.reg("gritair", pipeElbow([[outX, outY, 2.8], [outX, 1.9, 2.8], [outX, 1.9, -0.1], [-0.9, 1.9, -0.1], [-0.9, 1.9, Z0 + 1.1], [-0.9, FL + 0.3, Z0 + 1.1], [2.2, FL + 0.3, Z0 + 1.1]], 0.07));
  parts.reg("gritair", pipeElbow([[outX, outY, 2.0], [outX, 1.9, 2.0]], 0.07));
  const bubbles = makeBubbles(3.1, 1.2, 0.4, 40);
  parts.reg("gritair", at(bubbles.group, 0.65, FL + 0.3, Z0 + 1.1));

  // ---------- Parshall flume at the end ----------
  const flumeX = 3.0;
  parts.reg("flow", at(box(1.5, 0.1, 1.3, C.concrete), flumeX + 0.75, SLAB + 0.05, Z0));
  for (const [k, half] of [0.55, 0.25, 0.45].entries()) {
    for (const s of [-1, 1]) parts.reg("flow", at(box(0.5, 0.6, 0.08, C.concrete), flumeX + 0.25 + k * 0.5, SLAB + 0.4, Z0 + s * (half + 0.04)));
  }
  parts.reg("flow", at(makeInstrument("FIT-201", 1.0), flumeX + 0.75, SLAB, Z0 + 0.7));
  addFlow([[flumeX, SLAB + 0.2, Z0], [flumeX + 1.5, SLAB + 0.2, Z0]], 5);

  // ---------- state ----------
  let rakeOn = false;
  let phase = 0;
  let sway = 0;
  const set = (s: Record<string, number>): void => {
    const clog = Math.min(0.9, Math.max(0, s.clog ?? 0));
    for (const w of upWater) w.scale.y = WATER_DOWN + (WATER_UP * clog) / 0.9;
    rakeOn = (s.rake ?? 0) >= 1;
    if (!rakeOn) for (const r of rakes) r.position.y = 0;
  };
  set({});
  bubbles.setDensity(1);

  const update = (dt: number): boolean => {
    for (const f of flows) f.update(dt);
    bubbles.update(dt);
    if (rakeOn) {
      phase += dt * 0.4;
      rakes.forEach((r, i) => {
        const p = (phase + i * 0.5) % 2;
        r.position.y = 0.15 + RAKE_TRAVEL * (p < 1 ? p : 2 - p);
      });
    }
    sway += dt * 0.3;
    bridge.position.x = GRIT_X + 1.6 * Math.sin(sway);
    return true;
  };

  return {
    group,
    groundY: 0,
    anchors: {
      screens: v(-3.3, 2.0, ZC[1] ?? 0),
      dp: v(-3.7, CH_TOP + 1.3, Z0),
      press: v(-2.5, 1.45, 1.1),
      grit: v(GRIT_X, 1.9, Z0),
      gritair: v(blowerX, 0.9, 2.4),
      flow: v(flumeX + 0.75, 1.0, Z0 + 0.7),
    },
    target: v(-0.3, 1.2, -0.5),
    extent: { w: 12.2, h: 6.5 },
    highlight: parts.highlight,
    set,
    update,
  };
}
