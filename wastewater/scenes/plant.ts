// The wastewater plant as one diorama (lesson 1): the sewer on the back-left, the river along the front edge.
import * as THREE from "three";
import { at, box, C, cyl, part, withThickMul, xcyl, type Pt } from "../../learn/toon";
import { makeBubbles, makeMixer, partsOf, pipeElbow, rectTank, roundTank, W, waterBox, waterDisc, type Bubbles } from "../kit";
import type { WwScene } from "./types";

export interface PlantScene extends WwScene {
  /** Sends a drop along the eight steps of the water's path; `onPart` gets the part id of each step. */
  runDrop(onPart: (id: string) => void, onDone: () => void): void;
  /** Stops a running drop without calling its onDone (the lesson changed). */
  stopDrop(): void;
}

const Z0 = 0.2; // the main row
const ZA = -0.75; // the two parallel tanks
const ZB = 1.15;
const PIPE_R = 0.07;
const SCRAPER_SPEED = 0.35;
const DROP_SPEED = 3.2;
const BOT = -0.5;

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export function createPlant(): PlantScene {
  return withThickMul(1.4, build);
}

/** A plain white building with a flat roof, a door and a roof vent. */
function building(w: number, h: number, d: number): THREE.Group {
  const g = new THREE.Group();
  g.add(at(box(w, h, d, C.white), 0, h / 2, 0));
  g.add(at(box(w + 0.1, 0.05, d + 0.1, C.steelD), 0, h + 0.025, 0));
  g.add(at(box(Math.min(0.24, w * 0.3), h * 0.7, 0.02, C.steel), -w * 0.25, h * 0.35, d / 2 + 0.01));
  g.add(at(box(0.16, 0.1, 0.16, C.steelD), w * 0.25, h + 0.1, 0));
  return g;
}

function transformer(): THREE.Group {
  const g = new THREE.Group();
  g.add(at(box(0.6, 0.04, 0.4, C.steelD), 0, 0.02, 0));
  g.add(at(box(0.5, 0.38, 0.34, C.base), 0, 0.23, 0));
  for (const fx of [0.29, 0.33, 0.37]) g.add(at(box(0.025, 0.3, 0.28, C.steelD), fx, 0.23, 0));
  g.add(at(xcyl(0.06, 0.4, C.steel, 20), 0, 0.5, 0));
  for (const bz of [-0.1, 0, 0.1]) g.add(at(cyl(0.025, 0.12, C.white, 12, { thick: 0.008, lw: 1 }), -0.1, 0.48, bz));
  return g;
}

function digesterTank(): THREE.Group {
  const g = new THREE.Group();
  g.add(at(cyl(0.54, 0.1, C.base, 32), 0, 0.05, 0));
  g.add(at(cyl(0.5, 1.0, C.concrete, 32), 0, 0.5, 0));
  for (const y of [0.45, 0.75]) g.add(at(cyl(0.505, 0.03, C.steelD, 32, { thick: 0.008, lw: 1 }), 0, y, 0));
  g.add(at(part(new THREE.SphereGeometry(0.5, 32, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.45, 1), C.steelD), 0, 1.0, 0));
  g.add(at(cyl(0.08, 0.1, C.steel, 12), 0, 1.27, 0));
  return g;
}

function build(): PlantScene {
  const group = new THREE.Group();
  const P = partsOf(group);
  const place = <T extends THREE.Object3D>(id: string, o: T, x: number, y: number, z: number): T => P.reg(id, at(o, x, y, z));
  const pipes = (color: number, ...runs: Pt[][]) => {
    for (const run of runs) group.add(pipeElbow(run, PIPE_R, color));
  };
  const scrapers: THREE.Object3D[] = [];
  const bubbles: Bubbles[] = [];

  // --- terrain and the river along the front edge ---
  group.add(at(box(10.8, 0.5, 7, C.terrain), 0, BOT / 2, -0.1));
  group.add(at(box(10.8, 0.05, 0.6, C.water, { edges: false }), 0, 0.02, 2.95));
  for (const z of [2.58, 3.32]) group.add(at(box(10.8, 0.04, 0.14, C.sand), 0, 0.02, z));

  // --- 1. inlet pumping: pump house and wet well ---
  place("lift", building(0.9, 0.6, 0.8), -4.65, 0, Z0);
  place("lift", cyl(0.28, 0.12, C.concrete, 24), -4.65, 0.06, 1.05);
  place("lift", cyl(0.2, 0.03, C.steelD, 20), -4.65, 0.135, 1.05);
  place("lift", cyl(0.04, 0.4, C.steelD, 10), -4.9, 0.85, Z0);

  // --- 2. headworks: walls with the roof cut away, two screen channels, grit chamber, skip ---
  place("headworks", rectTank(1.3, 0.9, 0.5, 0.05, ["+z", "+x"]), -3.15, 0, Z0);
  for (const dz of [-0.2, 0.2]) {
    place("headworks", waterBox(0.7, 0.14, 0.22, W.RAW), -3.35, 0, Z0 + dz);
    for (let k = 0; k < 4; k++) {
      const bar = place("headworks", box(0.025, 0.4, 0.025, C.steelD, { edges: false, hull: false }), -3.08, 0.2, Z0 + dz - 0.075 + k * 0.05);
      bar.rotation.z = 0.35;
    }
  }
  place("headworks", waterBox(0.3, 0.14, 0.7, W.RAW), -2.75, 0, Z0);
  place("headworks", box(0.3, 0.16, 0.22, C.red), -3.15, 0.08, Z0 - 0.65);

  // --- 3 and 5. round tanks with a turning scraper bridge: two primary, two final ---
  const roundStage = (id: string, cx: number, cz: number, color: number) => {
    place(id, roundTank(0.55, 0.45, 0.06, 0.2, 1.4), cx, 0, cz);
    place(id, waterDisc(0.55, 0.36, color, 0.2, 1.4), cx, 0, cz);
    place(id, cyl(0.06, 0.5, C.concrete, 12), cx, 0.25, cz);
    const bridge = place(id, new THREE.Group(), cx, 0.52, cz);
    bridge.add(box(1.2, 0.04, 0.07, C.steelD));
    bridge.add(at(box(0.08, 0.07, 0.08, C.red), 0.55, 0.05, 0));
    scrapers.push(bridge);
  };
  for (const z of [ZA, ZB]) roundStage("primary", -1.45, z, W.SETTLED);
  for (const z of [ZA, ZB]) roundStage("secondary", 3.2, z, W.CLEAR);

  // --- 4. reactor: five cells, two with mixers, three with bubbles; blower house behind ---
  const BX = 0.95;
  place("bio", rectTank(2.5, 0.9, 0.4, 0.05, ["+z"]), BX, 0, Z0);
  for (const x of [0.2, 0.7, 1.2, 1.7]) place("bio", box(0.04, 0.4, 0.9, C.concrete), x, 0.2, Z0);
  [-0.05, 0.45, 0.95, 1.45, 1.95].forEach((cx, i) => {
    place("bio", waterBox(0.46, 0.3, 0.86, W.MIXED), cx, 0, Z0);
    if (i < 2) {
      place("bio", makeMixer(0.35, 0.7), cx, 0, Z0);
    } else {
      const b = makeBubbles(0.44, 0.3, 0.84, 12);
      b.setDensity(1);
      place("bio", b.group, cx, 0, Z0);
      bubbles.push(b);
    }
  });
  place("bio", building(1.0, 0.5, 0.6), BX, 0, -1.1);

  // --- 6. filter and UV channel along z, outfall into the river ---
  place("polish", rectTank(0.4, 2.0, 0.3, 0.05), 4.6, 0, 0.55);
  place("polish", waterBox(0.4, 0.18, 2.0, W.CLEAR), 4.6, 0, 0.55);
  for (const z of [0, 0.2, 0.4]) place("polish", cyl(0.17, 0.04, C.bucket, 28), 4.6, 0.2, z).rotation.x = Math.PI / 2;
  for (const z of [0.7, 0.95, 1.2]) place("polish", box(0.4, 0.1, 0.14, C.shaft), 4.6, 0.3, z);
  place("polish", box(0.25, 0.4, 0.2, C.white), 5.05, 0.2, 0.95);
  place("polish", box(0.3, 0.12, 0.12, C.concrete), 4.6, 0.06, 2.7);

  // --- 7. sludge and gas: sludge building, two digesters, gas holder, CHP house ---
  place("digester", building(1.4, 0.7, 0.9), -4.2, 0, -2.6);
  place("digester", digesterTank(), -2.4, 0, -2.6);
  place("digester", digesterTank(), -1.2, 0, -2.6);
  place("digester", cyl(0.55, 0.3, C.concrete, 32), 0.2, 0.15, -2.6);
  place("digester", part(new THREE.SphereGeometry(0.55, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.8, 1), C.white), 0.2, 0.3, -2.6);
  place("digester", part(new THREE.TorusGeometry(0.55, 0.025, 8, 36).rotateX(Math.PI / 2), W.GAS, { edges: false, thick: 0.008 }), 0.2, 0.3, -2.6);
  place("digester", building(1.1, 0.6, 0.8), 1.5, 0, -2.6);
  place("digester", cyl(0.045, 0.5, C.steelD, 12), 1.8, 0.9, -2.6);
  place("digester", box(0.5, 0.3, 0.08, C.steelD), 1.5, 0.2, -2.14);

  // --- 8. substation: two transformers, road, generator container, control building ---
  place("substation", box(0.4, 0.02, 2.0, C.base), 4.15, 0.01, -2.45);
  for (const z of [-2.15, -2.85]) place("substation", transformer(), 3.4, 0, z);
  const cont = place("substation", new THREE.Group(), 4.85, 0, -2.85);
  cont.add(at(box(0.55, 0.04, 1.0, C.steelD), 0, 0.02, 0));
  cont.add(at(box(0.55, 0.48, 1.0, C.steel), 0, 0.28, 0));
  cont.add(at(box(0.02, 0.35, 0.28, C.steelD), 0.285, 0.27, -0.25));
  for (let k = 0; k < 4; k++) cont.add(at(box(0.02, 0.04, 0.4, C.steelD, { edges: false, hull: false }), 0.285, 0.15 + k * 0.07, 0.25));
  cont.add(at(cyl(0.04, 0.3, C.steelD, 12), -0.1, 0.67, 0.3));
  place("substation", building(0.8, 0.55, 0.6), 4.85, 0, -1.95);

  // --- pipes, coloured by the stage of the water ---
  pipes(W.RAW,
    [[-5.4, 0.25, Z0], [-5.1, 0.25, Z0]],
    [[-4.2, 0.35, Z0], [-3.8, 0.35, Z0]],
    [[-2.5, 0.3, Z0], [-2.2, 0.3, Z0], [-2.2, 0.3, ZA], [-2.05, 0.3, ZA]],
    [[-2.2, 0.3, Z0], [-2.2, 0.3, ZB], [-2.05, 0.3, ZB]]);
  pipes(W.SETTLED,
    [[-0.85, 0.3, ZA], [-0.6, 0.3, ZA], [-0.6, 0.3, Z0], [-0.35, 0.3, Z0]],
    [[-0.85, 0.3, ZB], [-0.6, 0.3, ZB], [-0.6, 0.3, Z0]]);
  pipes(W.MIXED,
    [[2.25, 0.3, Z0], [2.4, 0.3, Z0], [2.4, 0.3, ZA], [2.6, 0.3, ZA]],
    [[2.4, 0.3, Z0], [2.4, 0.3, ZB], [2.6, 0.3, ZB]]);
  pipes(W.CLEAR,
    [[3.8, 0.3, ZA], [4.05, 0.3, ZA], [4.05, 0.3, Z0], [4.35, 0.3, Z0]],
    [[3.8, 0.3, ZB], [4.05, 0.3, ZB], [4.05, 0.3, Z0]],
    [[4.6, 0.2, 1.6], [4.6, 0.2, 2.5], [4.6, 0.12, 2.75]]);
  pipes(W.SLUDGE,
    [[-1.45, 0.15, -1.36], [-1.45, 0.15, -1.9], [-4.2, 0.15, -1.9], [-4.2, 0.15, -2.15]],
    [[3.2, 0.15, -1.36], [3.2, 0.15, -1.9], [-1.45, 0.15, -1.9]],
    [[-3.5, 0.25, -2.6], [-2.9, 0.25, -2.6]],
    [[-1.9, 0.25, -2.6], [-1.7, 0.25, -2.6]]);
  pipes(W.GAS,
    [[-2.4, 1.3, -2.6], [-2.4, 1.5, -2.6], [0.2, 1.5, -2.6], [0.2, 0.78, -2.6]],
    [[-1.2, 1.3, -2.6], [-1.2, 1.5, -2.6]],
    [[0.2, 1.5, -2.6], [1.5, 1.5, -2.6], [1.5, 0.65, -2.6]]);
  pipes(C.shaft,
    [[BX, 0.3, -0.8], [BX, 0.58, -0.8], [BX, 0.58, -0.42], [1.95, 0.58, -0.42]],
    ...[0.95, 1.45, 1.95].map((x): Pt[] => [[x, 0.58, -0.42], [x, 0.58, Z0], [x, 0.12, Z0]]));

  // --- anchors ---
  const anchors: Record<string, THREE.Vector3> = {
    lift: v(-4.65, 0.95, Z0),
    headworks: v(-3.15, 0.75, Z0),
    primary: v(-1.45, 0.7, ZB),
    bio: v(BX, 0.85, Z0),
    secondary: v(3.2, 0.7, ZB),
    polish: v(4.6, 0.6, 0.55),
    digester: v(-1.8, 1.55, -2.6),
    substation: v(4.5, 0.9, -2.3),
  };

  // --- the drop: lift, screens, grit, primary, bio, secondary, filter, UV ---
  const route: { p: THREE.Vector3; id?: string }[] = [
    { p: v(-5.4, 0.25, Z0) },
    { p: v(-4.65, 0.6, Z0), id: "lift" },
    { p: v(-3.8, 0.35, Z0) },
    { p: v(-3.4, 0.4, Z0), id: "headworks" },
    { p: v(-2.75, 0.4, Z0), id: "headworks" },
    { p: v(-2.2, 0.3, Z0) },
    { p: v(-2.2, 0.3, ZB) },
    { p: v(-1.45, 0.6, ZB), id: "primary" },
    { p: v(-0.6, 0.3, ZB) },
    { p: v(-0.6, 0.3, Z0) },
    { p: v(BX, 0.3, Z0), id: "bio" },
    { p: v(2.4, 0.3, Z0) },
    { p: v(2.4, 0.3, ZB) },
    { p: v(3.2, 0.6, ZB), id: "secondary" },
    { p: v(4.05, 0.3, ZB) },
    { p: v(4.05, 0.3, Z0) },
    { p: v(4.6, 0.25, Z0), id: "polish" },
    { p: v(4.6, 0.25, 1.1), id: "polish" },
    { p: v(4.6, 0.2, 2.5) },
    { p: v(4.6, 0.12, 2.9) },
    { p: v(5.2, 0.1, 2.95) },
  ];
  const cum = [0];
  for (let i = 1; i < route.length; i++) cum.push((cum[i - 1] ?? 0) + (route[i - 1]?.p.distanceTo(route[i]?.p ?? v(0, 0, 0)) ?? 0));
  const total = cum[cum.length - 1] ?? 0;
  const pointAt = (s: number): THREE.Vector3 => {
    let i = 1;
    while (i < route.length - 1 && (cum[i] ?? 0) < s) i++;
    const a = route[i - 1]?.p ?? v(0, 0, 0);
    const b = route[i]?.p ?? a;
    const c0 = cum[i - 1] ?? 0;
    const len = (cum[i] ?? 0) - c0;
    return a.clone().lerp(b, len > 0 ? Math.min(1, Math.max(0, (s - c0) / len)) : 1);
  };

  const dropMat = new THREE.MeshBasicMaterial({ color: 0x2aa4e0, depthTest: false });
  const drops = Array.from({ length: 5 }, (_, k) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.1 - k * 0.012, 14, 10), dropMat);
    m.renderOrder = 9;
    return m;
  });
  const dropGroup = new THREE.Group();
  dropGroup.visible = false;
  for (const m of drops) dropGroup.add(m);
  group.add(dropGroup);

  const run = { on: false, s: 0, next: 0, hold: 0, onPart: (_id: string) => {}, onDone: () => {} };
  const advanceDrop = (dt: number) => {
    if (!run.on) return;
    if (run.s < total) {
      run.s = Math.min(total, run.s + DROP_SPEED * dt);
      while (run.next < route.length && (cum[run.next] ?? 0) <= run.s) {
        const id = route[run.next]?.id;
        if (id) {
          P.highlight(id);
          run.onPart(id);
        }
        run.next++;
      }
      drops.forEach((m, k) => m.position.copy(pointAt(Math.max(0, run.s - k * 0.28))));
    } else {
      run.hold += dt;
      if (run.hold > 0.9) {
        run.on = false;
        dropGroup.visible = false;
        P.highlight(null);
        run.onDone();
      }
    }
  };

  return {
    group,
    anchors,
    groundY: BOT,
    target: v(0, 0.8, -0.1),
    extent: { w: 12.5, h: 9 },
    highlight: P.highlight,
    set: () => {},
    update: (dt) => {
      for (const s of scrapers) s.rotation.y += SCRAPER_SPEED * dt;
      for (const b of bubbles) b.update(dt);
      advanceDrop(dt);
      return true;
    },
    stopDrop: () => {
      run.on = false;
      dropGroup.visible = false;
      P.highlight(null);
    },
    runDrop: (onPart, onDone) => {
      if (run.on) return;
      Object.assign(run, { on: true, s: 0, next: 0, hold: 0, onPart, onDone });
      dropGroup.visible = true;
      P.highlight(null);
    },
  };
}
