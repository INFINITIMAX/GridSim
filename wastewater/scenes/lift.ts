// Lesson 2: the inlet pumping station. A deep wet well cut open toward the camera (+x, +z), the sewer coming in at
// depth, a coarse rack, three submersible pumps on guide rails, rising pipes through a valve chamber to the header.
// `set` reads: running 0..2, standby 0/1 (pump C replaces pump A), level 0..1, overflow 0/1.
import * as THREE from "three";
import { at, box, C, cyl, part, tube, withThickMul, xcyl, zcyl, type Pt } from "../../learn/toon";
import {
  handrail, makeFlow, makeMcc, makeMotorValve, makePanel, makeSubPump, partsOf, pipeElbow, pipeRun, rectTank,
  tagPlate, W, walkway, waterBox, type Flow,
} from "../kit";
import type { WwScene } from "./types";

const SLAB = 0.3;
const WALL = 0.25;
const FL = SLAB + WALL; // top of the well floor
const DEPTH = 3.2; // inside height of the well
const TOP = FL + DEPTH;
const WELL = { x: -1.0, z: -0.3, w: 4.4, d: 3.2 };
const PUMP_X = -2.8;
const PUMP_Z = [-1.2, -0.2, 0.8];
const RISER_X = -5.0;
const RISER_Y = FL + 0.6;
const HEADER_Y = FL + 2.0;
const HEADER_END_Z = -3.2;
const R_PIPE = 0.1;
const WATER_MIN = 0.6;
const WATER_RANGE = DEPTH - WATER_MIN;

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** A swing check valve on a horizontal pipe of radius r along x: body, two flanges, inspection cover. */
function checkValve(r: number): THREE.Group {
  const g = new THREE.Group();
  g.add(xcyl(r * 1.6, 0.46, C.steelD, 24));
  for (const x of [-0.26, 0.26]) g.add(at(xcyl(r * 2, 0.06, C.steel, 24), x, 0, 0));
  g.add(at(cyl(r * 1.1, 0.12, C.steel, 20), 0, r * 1.6 + 0.05, 0));
  return g;
}

export function createLift(): WwScene {
  return withThickMul(1.4, build);
}

function build(): WwScene {
  const group = new THREE.Group();
  const parts = partsOf(group);
  const tag = (id: string, text: string, x: number, y: number, z: number) => parts.reg(id, at(tagPlate(text), x, y, z));

  group.add(at(box(9.4, SLAB, 6.8, C.terrain), -1.0, SLAB / 2, -0.9));

  // ---------- wet well, water, valve chamber ----------
  parts.reg("well", at(rectTank(WELL.w, WELL.d, DEPTH, WALL, ["+x", "+z"]), WELL.x, SLAB, WELL.z));
  const water = parts.reg("well", at(waterBox(WELL.w, 1, WELL.d, W.RAW), WELL.x, FL, WELL.z));
  parts.reg("valves", at(rectTank(1.8, WELL.d, 2.4, 0.2, ["+x", "+z"]), -4.35, SLAB, WELL.z));

  // ---------- sewer coming in at depth: manhole, pipe, falling water ----------
  group.add(at(cyl(0.55, 2.2, C.concrete), 0.3, SLAB + 1.1, -3.7));
  group.add(at(cyl(0.6, 0.08, C.steelD), 0.3, SLAB + 2.24, -3.7));
  group.add(pipeRun([[0.3, 1.6, -3.7], [0.3, 1.55, -1.7]], 0.35));
  const inflow = makeFlow([[0.3, 1.45, -1.7], [0.3, 1.35, -1.45], [0.3, FL + 0.7, -1.3]], W.RAW, 6, 0.1);
  group.add(inflow.group);

  // ---------- coarse rack, leaning against the flow ----------
  const rack = new THREE.Group();
  for (let i = 0; i < 13; i++) rack.add(at(box(0.05, 2.4, 0.05, C.steelD, { edges: false }), 0, 1.2, -1.5 + i * 0.25));
  for (const y of [0.3, 2.1]) rack.add(at(box(0.1, 0.1, 3.2, C.steel), 0, y, 0));
  rack.rotation.z = -0.3;
  parts.reg("rack", at(rack, -1.5, FL, WELL.z));

  // ---------- pumps, guide rails, chains, riser pipes with check and gate valves ----------
  const flows: Flow[] = [];
  for (const [i, z] of PUMP_Z.entries()) {
    const letter = "ABC"[i] ?? "A";
    parts.reg("pumps", at(makeSubPump(1.4, DEPTH), PUMP_X, FL, z));
    parts.reg("pumps", tube([[PUMP_X, FL + 1.55, z], [PUMP_X, TOP + 0.45, z], [-3.1, TOP + 0.55, z]], 0x2b3038, 0.02));
    parts.reg("pumps", at(box(0.06, 0.6, 0.06, C.steelD), -3.1, TOP + 0.3, z));
    tag("pumps", `P-101${letter}`, -3.1, TOP + 0.3, z + 0.05);
    parts.reg("well", at(box(0.35, 0.04, 0.35, C.steel), -2.65, TOP + 0.02, z + 0.3));
    parts.reg("well", at(box(0.2, 0.03, 0.04, C.shaft, { hull: false }), -2.65, TOP + 0.06, z + 0.3));

    const run: Pt[] = [[PUMP_X - 0.3, RISER_Y, z], [RISER_X, RISER_Y, z], [RISER_X, HEADER_Y, z]];
    parts.reg("valves", pipeElbow(run, R_PIPE));
    parts.reg("valves", at(checkValve(R_PIPE), -3.85, RISER_Y, z));
    parts.reg("valves", at(makeMotorValve(R_PIPE), -4.5, RISER_Y, z));
    const flow = makeFlow([...run, [RISER_X, HEADER_Y, HEADER_END_Z]], W.RAW, 7, 0.07);
    group.add(flow.group);
    flows.push(flow);
  }
  parts.reg("valves", pipeElbow([[RISER_X, HEADER_Y, 0.8], [RISER_X, HEADER_Y, HEADER_END_Z]], R_PIPE * 1.3));

  // ---------- walkway with handrail on the wall top ----------
  parts.reg("well", at(walkway(0.7, 3.0), PUMP_X, TOP, WELL.z));
  parts.reg("well", handrail([[-2.45, TOP, 1.2], [-2.45, TOP, -1.8]]));

  // ---------- level: radar on a bracket, float switch on its cable ----------
  parts.reg("level", at(box(0.12, 0.9, 0.12, C.steelD), -0.9, TOP + 0.45, -2.02));
  parts.reg("level", at(box(0.1, 0.1, 1.0, C.steelD), -0.9, TOP + 0.9, -1.52));
  parts.reg("level", at(cyl(0.11, 0.25, C.white, 20), -0.9, TOP + 0.7, -1.1));
  parts.reg("level", at(part(new THREE.ConeGeometry(0.12, 0.3, 16).rotateX(Math.PI), C.steel), -0.9, TOP + 0.43, -1.1));
  tag("level", "LT-101", -0.9, TOP + 1.15, -1.0);
  parts.reg("level", tube([[-0.9, TOP + 0.85, -1.7], [-0.9, TOP - 0.7, -1.7]], 0x2b3038, 0.015));
  parts.reg("level", at(part(new THREE.SphereGeometry(0.12, 16, 12), C.red), -0.9, TOP - 0.75, -1.7));

  // ---------- ventilation: duct down into the well, fan outside the back wall ----------
  parts.reg("well", at(box(0.35, 2.1, 0.35, C.steel), 0.8, 3.6, -1.72));
  parts.reg("well", at(box(0.35, 0.35, 1.5, C.steel), 0.8, 4.475, -2.46));
  parts.reg("well", at(zcyl(0.3, 0.3, 0.4, C.steelD, 28), 0.8, 4.475, -3.3));
  tag("well", "FN-101", 0.8, 2.9, -1.52);

  // ---------- pump panel and drives outside the gas area ----------
  parts.reg("mcc", at(makeMcc(2), 2.05, SLAB, 1.7));
  parts.reg("mcc", at(makePanel(0.9, 1.7, 0.5, ["PUMPS", "A  B  C"]), 3.1, SLAB, 1.7));
  parts.reg("mcc", tube([[2.05, SLAB + 1.7, 1.7], [2.05, 2.6, 1.4], [1.0, 3.3, 1.2], [-2.45, TOP + 0.05, 1.3]], 0x2b3038, 0.03));

  // ---------- state ----------
  const spill = makeFlow([[1.3, TOP - 0.1, 0.3], [1.6, TOP - 0.5, 0.3], [1.75, SLAB + 0.2, 0.3]], W.RAW, 6, 0.1);
  spill.setRate(0);
  group.add(spill.group);

  const set = (s: Record<string, number>): void => {
    const run = Math.min(2, Math.max(0, Math.round(s.running ?? 0)));
    const lead = s.standby ? 2 : 0;
    flows.forEach((f, i) => f.setRate((i === lead ? run >= 1 : i === 1 && run >= 2) ? 1 : 0));
    water.scale.y = WATER_MIN + WATER_RANGE * Math.min(1, Math.max(0, s.level ?? 0.5));
    spill.setRate(s.overflow ? 1 : 0);
  };
  set({ running: 2, level: 0.5 });

  const update = (dt: number): boolean => {
    let moving = false;
    for (const f of [inflow, spill, ...flows]) if (f.update(dt)) moving = true;
    return moving;
  };

  return {
    group,
    groundY: 0,
    anchors: {
      rack: v(-1.3, FL + 1.3, WELL.z),
      well: v(0.6, FL + 1.0, 0.6),
      pumps: v(PUMP_X, FL + 1.1, PUMP_Z[1] ?? 0),
      level: v(-0.9, TOP + 0.7, -1.1),
      valves: v(-4.2, RISER_Y + 0.5, 0.9),
      mcc: v(2.05, SLAB + 1.9, 1.7),
    },
    target: v(-1, 2.0, -0.5),
    extent: { w: 11.6, h: 7 },
    highlight: parts.highlight,
    set,
    update,
  };
}
