// Lesson thumbnails, in lesson order, drawn with the kit.
import * as THREE from "three";
import { at, box, C, cyl, part, xcyl } from "../learn/toon";
import {
  makeBlower, makeBubbles, makeMcc, makePanel, makePump, pipeElbow, rectTank, roundTank, W, waterBox, waterDisc,
} from "./kit";

/** A cut-open round tank with water, and a scraper bridge over it. */
function roundThumb(color: number): THREE.Group {
  const g = new THREE.Group();
  g.add(roundTank(0.9, 0.5, 0.08, 0.2, 1.4));
  g.add(waterDisc(0.9, 0.38, color, 0.2, 1.4));
  g.add(at(box(1.9, 0.05, 0.1, C.steelD), 0, 0.6, 0));
  return g;
}

function plantThumb(): THREE.Group {
  const g = new THREE.Group();
  g.add(at(roundTank(0.7, 0.4, 0.07, 0.2, 1.4), 0, 0, 0));
  g.add(at(waterDisc(0.7, 0.3, W.SETTLED, 0.2, 1.4), 0, 0, 0));
  g.add(at(rectTank(1.8, 0.8, 0.35, 0.06, ["+z"]), 2.2, 0, 0));
  g.add(at(waterBox(1.8, 0.25, 0.8, W.MIXED), 2.2, 0, 0));
  g.add(pipeElbow([[0.85, 0.25, 0], [1.2, 0.25, 0]], 0.07, W.SETTLED));
  return g;
}

function screenThumb(): THREE.Group {
  const g = new THREE.Group();
  g.add(rectTank(1.6, 0.8, 0.4, 0.06, ["+z"]));
  g.add(waterBox(1.6, 0.25, 0.8, W.RAW));
  for (let k = 0; k < 7; k++) {
    const bar = at(box(0.03, 0.55, 0.03, C.steelD, { edges: false, hull: false }), 0.1, 0.28, -0.3 + k * 0.1);
    bar.rotation.z = 0.35;
    g.add(bar);
  }
  return g;
}

function bioThumb(): THREE.Group {
  const g = new THREE.Group();
  g.add(rectTank(2.0, 0.8, 0.4, 0.06, ["+z"]));
  g.add(waterBox(2.0, 0.3, 0.8, W.MIXED));
  const b = makeBubbles(1.8, 0.3, 0.7, 24);
  b.setDensity(1);
  g.add(b.group);
  return g;
}

function secondaryThumb(): THREE.Group {
  const g = new THREE.Group();
  g.add(roundTank(0.9, 0.5, 0.08, 0.2, 1.4));
  g.add(waterDisc(0.9, 0.38, W.CLEAR, 0.2, 1.4));
  g.add(waterDisc(0.9, 0.12, W.SLUDGE, 0.2, 1.4));
  return g;
}

function uvThumb(): THREE.Group {
  const g = new THREE.Group();
  g.add(rectTank(1.8, 0.6, 0.4, 0.06, ["+z"]));
  g.add(waterBox(1.8, 0.25, 0.6, W.CLEAR));
  for (const x of [-0.5, 0, 0.5]) {
    g.add(at(box(0.2, 0.08, 0.5, C.shaft), x, 0.42, 0));
    for (const z of [-0.15, 0, 0.15]) g.add(at(cyl(0.015, 0.3, C.white, 8, { edges: false, hull: false }), x, 0.25, z));
  }
  return g;
}

function sludgeThumb(): THREE.Group {
  const g = new THREE.Group();
  g.add(at(cyl(0.5, 1.0, C.concrete, 32), 0, 0.5, 0));
  g.add(at(part(new THREE.SphereGeometry(0.5, 32, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.45, 1), C.steelD), 0, 1.0, 0));
  g.add(at(part(new THREE.SphereGeometry(0.45, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.8, 1), C.white), 1.1, 0.0, 0));
  g.add(at(part(new THREE.TorusGeometry(0.45, 0.025, 8, 36).rotateX(Math.PI / 2), W.GAS, { edges: false, thick: 0.008 }), 1.1, 0.0, 0));
  return g;
}

function roThumb(): THREE.Group {
  const g = new THREE.Group();
  for (const [y, z] of [[0.25, -0.3], [0.25, 0], [0.25, 0.3], [0.55, -0.15], [0.55, 0.15]] as const) g.add(at(xcyl(0.12, 1.8, C.white, 24), 0, y, z));
  for (const x of [-0.7, 0.7]) g.add(at(box(0.08, 0.7, 0.8, C.steelD), x, 0.35, 0));
  return g;
}

export const THUMB_MAKERS: readonly (() => THREE.Group)[] = [
  plantThumb,
  () => makePump(1.2),
  screenThumb,
  () => roundThumb(W.SETTLED),
  bioThumb,
  () => makeBlower(1),
  secondaryThumb,
  uvThumb,
  sludgeThumb,
  roThumb,
  () => makeMcc(3),
  () => makePanel(0.9, 1.6, 0.5, ["PLC 01", "RUN"]),
];
