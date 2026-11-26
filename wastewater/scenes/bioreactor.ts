// Lesson 5: the biological reactor. Five cells in a row, front wall cut away: two with mixers (anoxic), three with
// diffuser grids and bubbles (aerated), air header on top with down-pipes, internal recycle pump, oxygen probe.
// set(): k3, k4, k5 = bubble density of cells 3 to 5, 0..1 (the other keys are ignored).
import * as THREE from "three";
import { at, box, C, cyl, tube, withThickMul, xcyl, zcyl, type Pt } from "../../learn/toon";
import {
  handrail, makeBubbles, makeFlow, makeInstrument, makeMixer, makeSubPump, makeValve, partsOf, pipeElbow, rectTank,
  tagPlate, walkway, waterBox, W,
} from "../kit";
import type { WwScene } from "./types";

const CW = 1.5; // width of one cell
const N = 5;
const TW = CW * N;
const D = 2.4;
const H = 1.7; // wall height
const WATER = 1.3;
const WALK_Y = 1.75;
const WALK_Z = -1.0;
const HDR_Y = 2.5;
const HDR_Z = -1.45; // air header, behind the back wall
const DOWN_Z = -0.55; // the down-pipes inside the tank
const FLOOR_Y = 0.1; // axis of the diffuser pipes
const REC_Y = 1.6;
const REC_Z = 1.45;
const PROP_SPEED = 3;

const cx = (i: number) => -TW / 2 + (i + 0.5) * CW;
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export function createBioreactor(): WwScene {
  return withThickMul(1.4, build);
}

/** Cross pipe and three pipes with four discs each, on the floor of one cell (centred on the cell). */
function diffuserGrid(): THREE.Group {
  const g = new THREE.Group();
  g.add(at(xcyl(0.04, 0.95, C.pipe, 12), 0, FLOOR_Y, DOWN_Z));
  for (const x of [-0.45, 0, 0.45]) {
    g.add(at(zcyl(0.04, 0.04, 1.55, C.pipe, 12), x, FLOOR_Y, 0.225));
    for (let k = 0; k < 4; k++) g.add(at(cyl(0.11, 0.05, C.bucket, 14, { edges: false }), x, FLOOR_Y + 0.045, -0.25 + k * 0.4));
  }
  return g;
}

function build(): WwScene {
  const group = new THREE.Group();
  const P = partsOf(group);

  group.add(at(box(9.2, 0.3, 5.0, C.concrete), 0, -0.15, -0.1));
  group.add(rectTank(TW, D, H, 0.12, ["+z"]));
  for (let i = 1; i < N; i++) group.add(at(box(0.1, H, D, C.concrete), -TW / 2 + i * CW, H / 2, 0));
  for (let i = 0; i < N; i++) P.reg(i < 2 ? "anoxic" : "aerated", at(waterBox(CW - 0.1, WATER, D, W.MIXED), cx(i), 0, 0));

  // ---------- mixers in the two anoxic cells ----------
  const props: THREE.Object3D[] = [];
  for (let i = 0; i < 2; i++) {
    const m = P.reg("mixers", at(makeMixer(0.9, 1.9), cx(i), 0, 0.1));
    const prop = m.getObjectByName("prop");
    if (prop) props.push(prop);
    P.reg("mixers", at(tagPlate(`MX-40${i + 1}`), cx(i), 1.5, 0.19));
  }

  // ---------- air: header on top, down-pipes with valves, diffuser grids, bubbles ----------
  P.reg("diffusers", pipeElbow([[-TW / 2 - 0.2, HDR_Y, HDR_Z], [TW / 2 + 0.2, HDR_Y, HDR_Z]], 0.12));
  for (const x of [-TW / 2 - 0.2, 0, TW / 2 + 0.2]) group.add(at(box(0.14, HDR_Y, 0.14, C.steelD), x, HDR_Y / 2, HDR_Z));
  const bubbles = [2, 3, 4].map((i) => {
    P.reg("diffusers", at(diffuserGrid(), cx(i), 0, 0));
    P.reg("diffusers", pipeElbow([[cx(i), HDR_Y, HDR_Z], [cx(i), HDR_Y, DOWN_Z], [cx(i), FLOOR_Y, DOWN_Z]], 0.07));
    const valve = P.reg("diffusers", at(makeValve(0.07), cx(i), 1.9, DOWN_Z));
    valve.rotation.z = Math.PI / 2;
    const b = makeBubbles(CW - 0.2, WATER - 0.1, D - 0.3, 60);
    P.reg("aerated", at(b.group, cx(i), 0.15, 0));
    return b;
  });
  const dens = [1, 1, 0.35]; // kLa 240, 240, 84 of 240
  bubbles.forEach((b, i) => b.setDensity(dens[i] ?? 0));

  // ---------- walkway with handrail ----------
  group.add(at(walkway(TW, 0.5), 0, WALK_Y, WALK_Z));
  group.add(handrail([[-TW / 2, WALK_Y, WALK_Z + 0.25], [TW / 2, WALK_Y, WALK_Z + 0.25]]));

  // ---------- oxygen probe on a swing arm, transmitter on the walkway ----------
  const px = cx(4) + 0.45;
  P.reg("probe", at(cyl(0.05, 0.8, C.steelD, 16), px, WALK_Y + 0.4, -0.85));
  P.reg("probe", at(zcyl(0.03, 0.03, 0.9, C.shaft, 12), px, WALK_Y + 0.8, -0.4));
  P.reg("probe", at(cyl(0.035, 1.6, C.shaft, 12), px, 1.75, 0.05));
  P.reg("probe", at(cyl(0.055, 0.15, C.red, 14), px, 0.95 + 0.075, 0.05));
  P.reg("probe", at(makeInstrument("AIT-501", 0.7), cx(4) - 0.4, WALK_Y, WALK_Z));
  P.reg("probe", tube([[cx(4) - 0.4, WALK_Y + 0.65, WALK_Z], [cx(4), 2.3, -0.9], [px, WALK_Y + 0.8, -0.85]], 0x2b3038, 0.012, { thick: 0.004 }));

  // ---------- internal recycle: submersible pump in the last cell, pipe over the front back to cell 1 ----------
  const x4 = cx(4);
  const x0 = cx(0);
  const rec: Pt[] = [[x4, 0.2, 0.7], [x4, 0.2, 1.0], [x4, REC_Y, 1.0], [x4, REC_Y, REC_Z], [x0, REC_Y, REC_Z], [x0, REC_Y, 0.9]];
  P.reg("recycle", at(makeSubPump(0.8, H), x4, 0, 0.7));
  P.reg("recycle", pipeElbow(rec, 0.08));
  P.reg("recycle", at(makeValve(0.08), cx(2), REC_Y, REC_Z));
  for (const i of [1, 3]) P.reg("recycle", at(box(0.14, REC_Y - 0.1, 0.14, C.steelD), cx(i), (REC_Y - 0.1) / 2, REC_Z));
  P.reg("recycle", at(tagPlate("P-402A"), x4, 1.0, 1.09));
  const recFlow = makeFlow(rec, W.MIXED, 8, 0.1);
  recFlow.setRate(0.6);
  P.reg("recycle", recFlow.group);

  const anchors: Record<string, THREE.Vector3> = {
    anoxic: v(-TW / 2 + CW, WATER + 0.1, 0.9),
    mixers: v(cx(1), 0.9, 0.1),
    aerated: v(cx(3), WATER, 0.7),
    diffusers: v(cx(3), 0.2, 0),
    recycle: v((cx(1) + cx(3)) / 2, REC_Y, REC_Z),
    probe: v(px, 1.1, 0.05),
  };

  return {
    group,
    anchors,
    target: v(0, 1.0, 0),
    extent: { w: 10, h: 5.4 },
    groundY: -0.3,
    highlight: P.highlight,
    set: (s) => {
      (["k3", "k4", "k5"] as const).forEach((k, i) => {
        const d = s[k];
        if (d !== undefined) bubbles[i]?.setDensity(d);
      });
    },
    update: (dt) => {
      for (const p of props) p.rotation.x += PROP_SPEED * dt;
      for (const b of bubbles) b.update(dt);
      recFlow.update(dt);
      return true;
    },
  };
}
