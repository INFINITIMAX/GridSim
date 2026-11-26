// Lesson 6: the blower room, two walls and no roof. Three turbo blowers with outlet pipes (silencer, check valve,
// butterfly valve) into a header with a pressure transmitter, three motorised air valves leaving the room,
// VFD cabinets, intake louvre, room fan, PLC panel, cable trays.
// set(): speed 0..1 (air drops and fan), running 0..2 (blowers on duty, the third is standby); other keys ignored.
import * as THREE from "three";
import { at, box, C, cyl, part, withThickMul, xcyl } from "../../learn/toon";
import {
  makeBlower, makeFlow, makeInstrument, makeMotorValve, makePanel, partsOf, pipeElbow, tagPlate, type Flow,
} from "../kit";
import type { WwScene } from "./types";

const BZ = -1.7; // row of blowers and the header
const BX = [-2.6, -1.0, 0.6];
const OUT_DX = -0.315; // outlet flange of the blower, at 0.9 scale
const OUT_Y = 1.17;
const HDR_Y = 2.7;
const HDR_X0 = -3.0;
const HDR_X1 = 3.4;
const BRANCH_X = [1.5, 2.2, 2.9];
const BRANCH_Y = 1.6;
const BRANCH_END = 3.4;
const WALL_H = 3.3;
const AIR = 0xdfe6ee;
const FAN_SPEED = 8;

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export function createBlowers(): WwScene {
  return withThickMul(1.4, build);
}

/** Vertical silencer, 0.5 tall, base on y = 0. */
function silencer(): THREE.Group {
  const g = new THREE.Group();
  g.add(at(cyl(0.17, 0.5, C.steel, 24), 0, 0.25, 0));
  for (const y of [0.02, 0.48]) g.add(at(cyl(0.21, 0.04, C.shaft, 24), 0, y, 0));
  g.add(at(cyl(0.05, 0.1, C.steelD, 12), 0.19, 0.25, 0));
  return g;
}

/** Vertical check valve, 0.3 tall, base on y = 0. */
function checkValve(): THREE.Group {
  const g = new THREE.Group();
  g.add(at(cyl(0.13, 0.3, C.steelD, 24), 0, 0.15, 0));
  for (const y of [0.02, 0.28]) g.add(at(cyl(0.17, 0.04, C.shaft, 24), 0, y, 0));
  g.add(at(box(0.16, 0.12, 0.1, C.steelD), 0.16, 0.15, 0));
  return g;
}

/** Vertical butterfly valve with a blue actuator on the side, 0.2 tall, base on y = 0. */
function butterfly(): THREE.Group {
  const g = new THREE.Group();
  g.add(at(cyl(0.12, 0.2, C.steel, 24), 0, 0.1, 0));
  for (const y of [0.02, 0.18]) g.add(at(cyl(0.16, 0.04, C.shaft, 24), 0, y, 0));
  g.add(at(xcyl(0.025, 0.3, C.shaft, 12), 0.2, 0.1, 0));
  g.add(at(box(0.16, 0.14, 0.14, C.gen), 0.36, 0.1, 0));
  return g;
}

/** Cable tray along x with a bundle of cables, centred, its floor on y = 0. */
function tray(len: number): THREE.Group {
  const g = new THREE.Group();
  g.add(box(len, 0.04, 0.34, C.steelD));
  for (const s of [-1, 1]) g.add(at(box(len, 0.1, 0.03, C.steelD), 0, 0.07, s * 0.155));
  g.add(at(box(len * 0.92, 0.05, 0.18, 0x2b3038, { edges: false }), 0, 0.045, 0));
  return g;
}

/** Wall fan: frame ring and a cross of blades on a hub, facing +x. `blades` turns about x. */
function wallFan(): { group: THREE.Group; blades: THREE.Group } {
  const group = new THREE.Group();
  group.add(part(new THREE.TorusGeometry(0.42, 0.04, 8, 28).rotateY(Math.PI / 2), C.steelD));
  const blades = new THREE.Group();
  blades.add(xcyl(0.07, 0.1, C.steelD, 16));
  blades.add(box(0.03, 0.7, 0.12, C.shaft));
  blades.add(box(0.03, 0.12, 0.7, C.shaft));
  blades.position.x = 0.04;
  group.add(blades);
  return { group, blades };
}

function build(): WwScene {
  const group = new THREE.Group();
  const P = partsOf(group);

  // ---------- room: slab and two walls ----------
  group.add(at(box(9.0, 0.3, 6.8, C.concrete), -0.25, -0.15, 0.2));
  group.add(at(box(8.35, WALL_H, 0.2, C.white), 0.075, WALL_H / 2, -3.0));
  group.add(at(box(0.2, WALL_H, 6.2, C.white), -4.0, WALL_H / 2, 0));

  // ---------- blowers, each with its outlet pipe, silencer, check valve and butterfly valve ----------
  const risers: Flow[] = [];
  BX.forEach((bx, i) => {
    P.reg("blowers", at(makeBlower(0.9), bx, 0, BZ));
    const ox = bx + OUT_DX;
    P.reg("blowers", at(cyl(0.09, HDR_Y - OUT_Y, C.pipe, 16), ox, (HDR_Y + OUT_Y) / 2, BZ));
    P.reg("blowers", at(silencer(), ox, 1.2, BZ));
    P.reg("blowers", at(checkValve(), ox, 1.83, BZ));
    P.reg("blowers", at(butterfly(), ox, 2.3, BZ));
    P.reg("blowers", at(tagPlate(`B-501${"ABC"[i]}`), bx + 0.25, 1.8, -2.88));
    const f = makeFlow([[ox, OUT_Y, BZ], [ox, HDR_Y, BZ]], AIR, 4, 0.06);
    P.reg("blowers", f.group);
    risers.push(f);
  });

  // ---------- header with the pressure transmitter, branches with motorised air valves ----------
  P.reg("header", pipeElbow([[HDR_X0, HDR_Y, BZ], [HDR_X1, HDR_Y, BZ]], 0.15));
  group.add(at(box(0.16, HDR_Y, 0.16, C.steelD), HDR_X1 - 0.1, HDR_Y / 2, BZ));
  P.reg("header", at(makeInstrument("PIT-501", 0.55), -0.5, HDR_Y + 0.15, BZ));
  const headerFlow = makeFlow([[HDR_X0, HDR_Y, BZ], [HDR_X1, HDR_Y, BZ]], AIR, 10, 0.08);
  P.reg("header", headerFlow.group);
  const branches = BRANCH_X.map((x) => {
    P.reg("avalves", pipeElbow([[x, HDR_Y, BZ], [x, BRANCH_Y, BZ], [x, BRANCH_Y, BRANCH_END]], 0.1));
    P.reg("avalves", at(makeMotorValve(0.1), x, BRANCH_Y, 1.0, Math.PI / 2));
    const f = makeFlow([[x, HDR_Y, BZ], [x, BRANCH_Y, BZ], [x, BRANCH_Y, BRANCH_END]], AIR, 6, 0.06);
    P.reg("avalves", f.group);
    return f;
  });

  // ---------- drives along the left wall, PLC on the back wall ----------
  "ABC".split("").forEach((l, i) => P.reg("vfd", at(makePanel(0.7, 1.9, 0.5, [`VFD-501${l}`, "50 Hz"]), -3.65, 0, -0.6 + i * 0.8, Math.PI / 2)));
  P.reg("plc", at(makePanel(0.9, 1.7, 0.45, ["PLC-501", "AIC-501"]), 3.55, 0, -2.675));

  // ---------- cable trays ----------
  group.add(at(tray(7.4), -0.2, 3.05, -2.72));
  group.add(at(tray(3.9), -3.72, 2.85, -0.76, Math.PI / 2));

  // ---------- intake louvre and room fan on the left wall ----------
  P.reg("filter", at(box(0.08, 1.0, 1.5, C.steelD), -3.86, 1.5, 2.2));
  for (let k = 0; k < 6; k++) {
    const slat = P.reg("filter", at(box(0.12, 0.04, 1.4, C.base), -3.8, 1.1 + k * 0.16, 2.2));
    slat.rotation.z = -0.5;
  }
  const fan = wallFan();
  P.reg("filter", at(fan.group, -3.8, 2.2, -1.5));

  // ---------- state ----------
  const flows = [...risers, headerFlow, ...branches];
  let speed = 0.6;
  let running = 2;
  const apply = () => {
    const on = running > 0 ? speed : 0;
    risers.forEach((f, i) => f.setRate(i < running ? speed : 0));
    headerFlow.setRate(on);
    for (const f of branches) f.setRate(on);
  };
  apply();

  return {
    group,
    anchors: {
      blowers: v(BX[1] ?? 0, 1.0, BZ + 0.5),
      header: v(-0.5, HDR_Y + 0.2, BZ),
      avalves: v(BRANCH_X[1] ?? 0, BRANCH_Y + 0.4, 1.0),
      vfd: v(-3.65, 1.9, 0.2),
      filter: v(-3.8, 1.5, 2.2),
      plc: v(3.55, 1.7, -2.45),
    },
    target: v(0, 1.3, 0),
    extent: { w: 11.2, h: 5.6 },
    groundY: -0.3,
    highlight: P.highlight,
    set: (s) => {
      speed = s.speed ?? speed;
      running = s.running ?? running;
      apply();
    },
    update: (dt) => {
      const fanOn = running > 0 && speed > 0;
      if (fanOn) fan.blades.rotation.x += FAN_SPEED * speed * dt;
      let moving = fanOn;
      for (const f of flows) moving = f.update(dt) || moving;
      return moving;
    },
  };
}
