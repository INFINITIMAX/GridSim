// Lesson 7: the final settling tank, cut open on +x/+z. Centre feed column with a flocculation well, rotating
// scraper with its drive, sludge blanket, clear layer, launder with weir, sludge line to a pump station with
// three return pumps and one small waste pump with a flow meter.
// set(): ras 0..1 (speed of the return drops), slr 0..1 (height of the sludge blanket); other keys ignored.
import * as THREE from "three";
import { at, box, C, cyl, part, withThickMul, xcyl } from "../../learn/toon";
import {
  handrail, makeFlow, makeGearmotor, makeInstrument, makePanel, makePump, makeValve, partsOf, pipeElbow, roundTank,
  tagPlate, walkway, waterDisc, W,
} from "../kit";
import type { WwScene } from "./types";

const R = 3.6; // inner radius of the tank
const H = 1.4;
const CUT_FROM = 0;
const CUT_TO = Math.PI / 2;
const ARC0 = CUT_TO; // the wall that is left runs from CUT_TO round to CUT_FROM
const ARC = 2 * Math.PI - (CUT_TO - CUT_FROM);
const R_WEIR = 3.25;
const LAUNDER_Y = 1.0;
const WEIR_TOP = 1.3;
const CLEAR_TOP = 1.25;
const BLANKET_MIN = 0.25;
const BLANKET_RANGE = 0.7;
const COLUMN_TOP = 1.55;
const SCRAPER_SPEED = 0.25;
const PUMP_X = 4.6;
const RAS_Z = [-1.2, -0.4, 0.4];
const WAS_Z = 1.1;
const SUCTION_X = 4.1;
const PIPE_Y = 0.26; // axis of the suction pipes (0.42 * 0.62)
const DISCH_X = 4.32;
const DISCH_Y = 1.2;

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export function createSecondary(): WwScene {
  return withThickMul(1.4, build);
}

/** The part of the wall that is left (a cylinder arc), `y` is its centre. */
function arcWall(r: number, h: number, y: number, color: number): THREE.Group {
  return at(part(new THREE.CylinderGeometry(r, r, h, 64, 1, true, ARC0, ARC), color, { hull: false, side: THREE.DoubleSide }), 0, y, 0);
}

/** A flat ring on the left wall, between radii r0 and r1, at height y. The ring angle is measured from +x, so it is shifted by a quarter turn. */
function arcRing(r0: number, r1: number, y: number, color: number, outline: boolean): THREE.Group {
  const geom = new THREE.RingGeometry(r0, r1, 64, 1, ARC0 - Math.PI / 2, ARC).rotateX(-Math.PI / 2);
  return at(part(geom, color, { hull: false, edges: outline, side: THREE.DoubleSide }), 0, y, 0);
}

/** Electromagnetic flow meter on a pipe along x: body between two flanges, base on the pipe axis y = 0. */
function flowMeter(): THREE.Group {
  const g = new THREE.Group();
  g.add(xcyl(0.11, 0.3, C.steel, 20));
  for (const x of [-0.17, 0.17]) g.add(at(xcyl(0.15, 0.04, C.shaft, 20), x, 0, 0));
  g.add(at(cyl(0.07, 0.12, C.steelD, 14), 0, 0.15, 0));
  return g;
}

function build(): WwScene {
  const group = new THREE.Group();
  const P = partsOf(group);

  group.add(at(box(11.2, 0.3, 9.2, C.concrete), 0.6, -0.15, -0.4));
  group.add(roundTank(R, H, 0.15, CUT_FROM, CUT_TO));

  // ---------- water: clear layer above, sludge blanket below (scaled in y) ----------
  const clear = waterDisc(R_WEIR - 0.05, CLEAR_TOP, W.CLEAR, CUT_FROM, CUT_TO);
  group.add(clear);
  const blanket = P.reg("blanket", waterDisc(R_WEIR - 0.07, 1, W.SLUDGE, CUT_FROM, CUT_TO));

  // ---------- launder and weir at the rim, effluent pipe through the wall at -x ----------
  P.reg("weir", arcRing(R_WEIR, R, LAUNDER_Y, C.concrete, true));
  P.reg("weir", arcWall(R_WEIR, WEIR_TOP - LAUNDER_Y, (WEIR_TOP + LAUNDER_Y) / 2, C.steel));
  P.reg("weir", arcRing(R_WEIR + 0.02, R - 0.02, LAUNDER_Y + 0.07, C.water, false));
  P.reg("weir", pipeElbow([[-R + 0.15, LAUNDER_Y + 0.05, 0], [-4.5, LAUNDER_Y + 0.05, 0]], 0.12, W.CLEAR));

  // ---------- centre feed: pipe from the reactor along the floor, column, flocculation well ----------
  const feed: [number, number, number][] = [[0, 0.25, -4.6], [0, 0.25, 0], [0, 1.0, 0]];
  P.reg("feed", pipeElbow([[0, 0.25, -4.6], [0, 0.25, 0]], 0.16, W.MIXED));
  P.reg("feed", at(cyl(0.3, COLUMN_TOP, C.steel, 28), 0, COLUMN_TOP / 2, 0));
  P.reg("feed", at(part(new THREE.CylinderGeometry(0.95, 0.95, 0.75, 36, 1, true), C.steelD, { hull: false, side: THREE.DoubleSide }), 0, 1.0, 0));
  P.reg("feed", at(box(1.9, 0.05, 0.08, C.steelD), 0, 1.3, 0));
  P.reg("feed", at(box(0.08, 0.05, 1.9, C.steelD), 0, 1.3, 0));
  const feedFlow = makeFlow(feed, W.MIXED, 8, 0.1);
  feedFlow.setRate(0.7);
  P.reg("feed", feedFlow.group);

  // ---------- fixed walkway to the wall with its drive on the centre pier ----------
  group.add(at(walkway(3.5, 0.5), -1.95, COLUMN_TOP, 0));
  for (const z of [-0.25, 0.25]) group.add(handrail([[-0.2, COLUMN_TOP, z], [-3.7, COLUMN_TOP, z]]));
  group.add(at(cyl(0.4, 0.1, C.concrete, 28), 0, COLUMN_TOP + 0.05, 0));
  P.reg("scraper", at(makeGearmotor(0.9), 0, COLUMN_TOP + 0.1, 0));

  // ---------- rotating scraper: two arms with a boom and a blade on the floor ----------
  const scraper = new THREE.Group();
  for (const a of [0, Math.PI]) {
    const arm = new THREE.Group();
    arm.rotation.y = a;
    arm.add(at(box(2.75, 0.08, 0.12, C.steelD), 1.85, 0.55, 0));
    arm.add(at(box(2.7, 0.22, 0.04, C.steel), 1.85, 0.13, 0));
    for (const x of [1.0, 2.6]) arm.add(at(box(0.05, 0.42, 0.05, C.steelD), x, 0.34, 0));
    scraper.add(arm);
  }
  scraper.add(at(cyl(0.4, 0.12, C.steelD, 28), 0, 0.55, 0));
  P.reg("scraper", scraper);

  // ---------- sludge line from the tank floor to the pump station ----------
  P.reg("ras", pipeElbow([[0.35, PIPE_Y, 0.4], [SUCTION_X, PIPE_Y, 0.4]], 0.1, W.SLUDGE));
  P.reg("ras", pipeElbow([[SUCTION_X, PIPE_Y, RAS_Z[0] ?? 0], [SUCTION_X, PIPE_Y, WAS_Z]], 0.1, W.SLUDGE));
  const rasFlow = makeFlow([[0.35, PIPE_Y, 0.4], [SUCTION_X, PIPE_Y, 0.4]], W.SLUDGE, 6, 0.08);
  P.reg("ras", rasFlow.group);

  // ---------- return pumps with a valve and a tag on each riser, common discharge header ----------
  RAS_Z.forEach((z, i) => {
    P.reg("ras", at(makePump(0.62), PUMP_X, 0, z));
    P.reg("ras", pipeElbow([[DISCH_X, 0.4, z], [DISCH_X, DISCH_Y, z]], 0.09));
    const valve = P.reg("ras", at(makeValve(0.09), DISCH_X, 0.8, z));
    valve.rotation.z = Math.PI / 2;
    P.reg("ras", at(tagPlate(`P-601${"ABC"[i]}`), DISCH_X, 1.0, z + 0.12));
  });
  const discharge: [number, number, number][] = [[DISCH_X, DISCH_Y, RAS_Z[0] ?? 0], [DISCH_X, DISCH_Y, 2.4]];
  P.reg("ras", pipeElbow(discharge, 0.1));
  const dischargeFlow = makeFlow(discharge, W.SLUDGE, 8, 0.08);
  P.reg("ras", dischargeFlow.group);
  P.reg("ras", at(makePanel(0.5, 1.2, 0.35, ["P-601", "RAS"]), 5.7, 0, -1.3));

  // ---------- waste pump with its flow meter ----------
  const was: [number, number, number][] = [[4.4, 0.32, WAS_Z], [4.4, 0.6, WAS_Z], [5.7, 0.6, WAS_Z]];
  P.reg("was", at(makePump(0.45), PUMP_X, 0, WAS_Z));
  P.reg("was", pipeElbow(was, 0.06, W.SLUDGE));
  P.reg("was", at(flowMeter(), 5.1, 0.6, WAS_Z));
  P.reg("was", at(makeInstrument("FIT-602", 0.3), 5.1, 0.71, WAS_Z));
  P.reg("was", at(tagPlate("P-602A"), 4.4, 0.45, WAS_Z + 0.1));
  const wasFlow = makeFlow(was, W.SLUDGE, 3, 0.06);
  wasFlow.setRate(0.25);
  P.reg("was", wasFlow.group);

  // ---------- state ----------
  const blanketAnchor = v(0.2, 0.5, 2.4);
  const setBlanket = (slr: number) => {
    const h = BLANKET_MIN + BLANKET_RANGE * Math.min(1, Math.max(0, slr));
    blanket.scale.y = h;
    // the clear layer sits on the blanket: two nested translucent bodies would hide each other
    clear.position.y = h;
    clear.scale.y = (CLEAR_TOP - h) / CLEAR_TOP;
    blanketAnchor.y = h * 0.6;
  };
  setBlanket(0.5);
  const setRas = (ras: number) => {
    rasFlow.setRate(ras);
    dischargeFlow.setRate(ras);
  };
  setRas(0.6);

  return {
    group,
    anchors: {
      feed: v(0, 1.4, 0),
      blanket: blanketAnchor,
      weir: v(3.4, 1.3, 0.2),
      scraper: v(0, 2.3, 0),
      ras: v(PUMP_X, 0.8, RAS_Z[1] ?? 0),
      was: v(PUMP_X, 0.5, WAS_Z),
    },
    target: v(0.8, 0.9, -0.3),
    extent: { w: 14.2, h: 6.5 },
    groundY: -0.3,
    highlight: P.highlight,
    set: (s) => {
      if (s.slr !== undefined) setBlanket(s.slr);
      if (s.ras !== undefined) setRas(s.ras);
    },
    update: (dt) => {
      scraper.rotation.y += SCRAPER_SPEED * dt;
      feedFlow.update(dt);
      rasFlow.update(dt);
      dischargeFlow.update(dt);
      wasFlow.update(dt);
      return true;
    },
  };
}
