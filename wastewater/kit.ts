// Shared equipment makers of the wastewater scenes: motors, pumps, blower, valves, pipes, tanks, water, flow drops, bubbles.
import * as THREE from "three";
import { at, box, C, cyl, decal, part, rbox, setGlow, textTex, tube, xcyl, type PartOpts, type Pt } from "../learn/toon";

/** Colours of the water along its path (desaturated), the sludge and the gas. */
export const W = { RAW: 0x9a8f72, SETTLED: 0xa9ab86, MIXED: 0x8f7250, CLEAR: C.water, SLUDGE: 0x5d5044, GAS: 0xe8b931 };

const BLUE = 0x34558f;
const UP = new THREE.Vector3(0, 1, 0);
const THIN: PartOpts = { thick: 0.008, lw: 1 };
const LAMPS = [0x45d07a, 0xe8b931, 0xff5a3c];
const vec = (p: Pt) => new THREE.Vector3(...p);

/** A lamp lens facing +z. */
function lamp(x: number, y: number, z: number, color: number, r: number): THREE.Group {
  const l = at(cyl(r, 0.03, color, 14, { thick: 0.006 }), x, y, z);
  l.rotation.x = Math.PI / 2;
  return l;
}

/** A green display, w x h, facing +z, with centred lines of text. */
function lcd(w: number, h: number, lines: string[]): THREE.Group {
  const g = new THREE.Group();
  g.add(box(w, h, 0.03, C.lcd, { lw: 1.1 }));
  const tex = textTex(256, 128, (x, tw, th) => {
    x.fillStyle = "#1f3a2a";
    x.font = `500 ${lines.length > 1 ? 44 : 60}px "JetBrains Mono"`;
    x.textAlign = "center";
    x.textBaseline = "middle";
    lines.forEach((t, i) => x.fillText(t, tw / 2, (th * (i + 1)) / (lines.length + 1)));
  });
  g.add(at(decal(w * 0.92, h * 0.85, tex, 0), 0, 0, 0.017));
  return g;
}

function plateTex(text: string, bg: string, fg: string): THREE.CanvasTexture {
  return textTex(256, 92, (x, w, h) => {
    x.fillStyle = bg;
    x.fillRect(0, 0, w, h);
    x.fillStyle = fg;
    x.font = '700 56px "Barlow Semi Condensed"';
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText(text, w / 2, h / 2);
  });
}

/** A cylinder along the segment a-b. */
function seg(a: THREE.Vector3, b: THREE.Vector3, r: number, color: number, o: PartOpts = {}): THREE.Group {
  const dir = b.clone().sub(a);
  const g = part(new THREE.CylinderGeometry(r, r, dir.length(), 20), color, { edges: false, thick: 0.014, ...o });
  g.position.copy(a).add(b).multiplyScalar(0.5);
  g.quaternion.setFromUnitVectors(UP, dir.normalize());
  return g;
}

/** A pipe flange at p, facing along dir. */
function flange(p: THREE.Vector3, dir: THREE.Vector3, r: number): THREE.Group {
  const g = part(new THREE.CylinderGeometry(r * 1.5, r * 1.5, Math.max(0.03, r * 0.3), 24), C.steel, { thick: 0.01, lw: 1 });
  g.position.copy(p);
  g.quaternion.setFromUnitVectors(UP, dir);
  return g;
}

function endFlanges(g: THREE.Group, vs: THREE.Vector3[], r: number): void {
  const first = vs[0];
  const second = vs[1];
  const last = vs[vs.length - 1];
  const prev = vs[vs.length - 2];
  if (!first || !second || !last || !prev) return;
  g.add(flange(first, second.clone().sub(first).normalize(), r));
  g.add(flange(last, last.clone().sub(prev).normalize(), r));
}

// ---------- drives and pumps ----------

export function makeMotor(r: number, len: number): THREE.Group {
  const g = new THREE.Group();
  const y = r + 0.12;
  g.add(at(xcyl(r, len, C.gen, 32), 0, y, 0));
  const n = Math.max(3, Math.floor(len / (r * 0.4)));
  for (let i = 0; i < n; i++) g.add(at(xcyl(r * 1.07, 0.03, C.gen, 32, THIN), -len * 0.37 + (i / (n - 1)) * len * 0.74, y, 0));
  g.add(at(xcyl(r * 0.92, len * 0.16, C.steelD, 32), len * 0.58, y, 0)); // fan cover
  g.add(at(xcyl(r * 0.8, len * 0.08, BLUE, 32), -len * 0.54, y, 0)); // end bell
  g.add(at(xcyl(r * 0.16, r * 0.7, C.shaft, 16), -len * 0.58 - r * 0.35, y, 0));
  g.add(at(box(r * 0.8, r * 0.45, r * 0.7, BLUE), 0, y + r + r * 0.2, 0)); // terminal box
  for (const sx of [-0.3, 0.3]) g.add(at(box(len * 0.22, 0.12, r * 1.5, C.base), sx * len, 0.06, 0));
  return g;
}

export function makePump(s: number): THREE.Group {
  const g = new THREE.Group();
  const p = new THREE.Group(); // built for s = 1
  const y = 0.42;
  p.add(at(box(1.6, 0.08, 0.5, C.steelD), 0, 0.04, 0));
  p.add(at(xcyl(0.14, 0.23, C.steel, 24), -0.685, y, 0)); // suction
  p.add(at(xcyl(0.2, 0.04, C.shaft, 28), -0.8, y, 0));
  p.add(at(xcyl(0.3, 0.24, C.steel, 32), -0.45, y, 0)); // volute
  p.add(at(xcyl(0.2, 0.1, C.steelD, 28), -0.28, y, 0));
  p.add(at(cyl(0.1, 0.4, C.steel, 24), -0.45, 0.8, 0)); // discharge up
  p.add(at(cyl(0.16, 0.04, C.shaft, 28), -0.45, 1.0, 0));
  p.add(at(box(0.18, 0.19, 0.22, C.base), -0.15, 0.175, 0)); // bearing stand
  p.add(at(xcyl(0.15, 0.3, C.steelD, 28), -0.15, y, 0));
  p.add(at(rbox(0.28, 0.24, 0.3, 0.03, C.red), 0.15, y, 0)); // coupling guard
  p.add(at(makeMotor(0.22, 0.5), 0.55, 0.08, 0));
  p.scale.setScalar(s);
  g.add(p);
  return g;
}

export function makeSubPump(s: number, rail: number): THREE.Group {
  const g = new THREE.Group();
  const p = new THREE.Group(); // built for s = 1
  p.add(at(box(0.5, 0.1, 0.36, C.steelD), 0, 0.05, 0)); // discharge foot
  p.add(at(xcyl(0.08, 0.1, C.pipe, 20), 0.28, 0.14, 0));
  p.add(at(xcyl(0.12, 0.04, C.steel, 24), 0.34, 0.14, 0));
  p.add(at(cyl(0.2, 0.2, C.steel, 28), 0, 0.2, 0)); // volute
  p.add(at(cyl(0.15, 0.55, C.gen, 28), 0, 0.575, 0)); // motor
  for (const fy of [0.4, 0.55, 0.7]) p.add(at(cyl(0.165, 0.03, C.gen, 28, THIN), 0, fy, 0));
  p.add(at(cyl(0.06, 0.1, C.steelD, 16), 0, 0.9, 0));
  p.add(at(part(new THREE.TorusGeometry(0.07, 0.015, 8, 18).rotateX(Math.PI / 2), C.shaft, { edges: false, thick: 0.008 }), 0, 0.98, 0));
  p.add(at(box(0.14, 0.06, 0.5, C.steelD), 0, 0.75, 0)); // guide claw
  p.scale.setScalar(s);
  g.add(p);
  const top = Math.max(rail, 0.3);
  for (const sz of [-0.2, 0.2]) g.add(seg(new THREE.Vector3(0, 0.1, sz * s), new THREE.Vector3(0, top, sz * s), 0.018, C.shaft));
  g.add(at(box(0.1 * s, 0.03, 0.46 * s, C.steelD), 0, top, 0));
  return g;
}

export function makeBlower(s: number): THREE.Group {
  const g = new THREE.Group();
  const b = new THREE.Group(); // built for s = 1
  b.add(at(box(1.5, 0.05, 1.0, C.steelD), 0, 0.025, 0));
  b.add(at(rbox(1.46, 1.25, 0.96, 0.04, C.white), 0, 0.675, 0));
  b.add(at(box(0.62, 0.9, 0.02, C.white), -0.3, 0.65, 0.49)); // door
  b.add(at(box(0.03, 0.2, 0.03, C.shaft, { edges: false }), -0.04, 0.65, 0.51));
  for (let i = 0; i < 5; i++) b.add(at(box(0.5, 0.02, 0.02, C.steelD, { edges: false, hull: false }), 0.36, 0.2 + i * 0.05, 0.49)); // louvres
  b.add(at(lcd(0.32, 0.16, ["1480 rpm"]), 0.38, 1.0, 0.495));
  LAMPS.forEach((c, i) => b.add(lamp(0.26 + i * 0.12, 0.8, 0.5, c, 0.035)));
  b.add(at(cyl(0.09, 0.1, C.pipe, 24), -0.35, 1.3, 0)); // air outlet
  b.add(at(cyl(0.15, 0.04, C.steel, 28), -0.35, 1.32, 0));
  b.add(at(cyl(0.22, 0.04, C.steelD, 28), 0.35, 1.32, 0)); // cooling fan grille
  b.scale.setScalar(s);
  g.add(b);
  return g;
}

export function makeGearmotor(s: number): THREE.Group {
  const g = new THREE.Group();
  const m = new THREE.Group(); // built for s = 1
  m.add(at(cyl(0.05, 0.1, C.shaft, 16), 0, 0.05, 0));
  m.add(at(rbox(0.38, 0.3, 0.34, 0.04, C.steel), 0, 0.25, 0));
  m.add(at(cyl(0.2, 0.04, C.steelD, 28), 0, 0.42, 0));
  m.add(at(cyl(0.16, 0.34, C.gen, 28), 0, 0.61, 0));
  for (const fy of [0.5, 0.58, 0.66, 0.74]) m.add(at(cyl(0.17, 0.025, C.gen, 28, THIN), 0, fy, 0));
  m.add(at(cyl(0.15, 0.12, C.steelD, 28), 0, 0.84, 0));
  m.add(at(box(0.14, 0.1, 0.12, BLUE), 0.2, 0.64, 0));
  m.scale.setScalar(s);
  g.add(m);
  return g;
}

export function makeMixer(s: number, h: number): THREE.Group {
  const g = new THREE.Group();
  const y = 0.4 * s;
  const mx = 0.12 * s;
  const mz = -0.3 * s;
  g.add(at(box(0.2 * s, 0.03, 0.2 * s, C.steelD), mx, 0.015, mz));
  g.add(at(cyl(0.03 * s, h, C.shaft, 12), mx, h / 2, mz)); // guide mast
  g.add(at(box(0.16 * s, 0.04, 0.16 * s, C.steelD), mx, h, mz));
  g.add(at(cyl(0.06 * s, 0.14 * s, C.steelD, 16), mx, y, mz)); // claw on the mast
  g.add(at(box(0.08 * s, 0.08 * s, 0.18 * s, C.steelD), mx, y, mz * 0.7));
  g.add(at(xcyl(0.13 * s, 0.5 * s, C.gen, 28), 0, y, 0));
  for (const fx of [-0.15, -0.05, 0.05, 0.15]) g.add(at(xcyl(0.14 * s, 0.025 * s, C.gen, 28, THIN), fx * s, y, 0));
  g.add(at(xcyl(0.09 * s, 0.1 * s, C.steelD, 20), 0.3 * s, y, 0));
  const prop = at(new THREE.Group(), -0.32 * s, y, 0);
  prop.name = "prop";
  prop.add(xcyl(0.05 * s, 0.1 * s, C.shaft, 16));
  for (let k = 0; k < 3; k++) {
    const arm = new THREE.Group();
    arm.rotation.x = (k * 2 * Math.PI) / 3;
    arm.add(at(box(0.03 * s, 0.3 * s, 0.09 * s, C.shaft), 0, 0.17 * s, 0, 0.5));
    prop.add(arm);
  }
  g.add(prop);
  return g;
}

// ---------- instruments and cabinets ----------

export function tagPlate(text: string): THREE.Mesh {
  return decal(0.5, 0.18, plateTex(text, "#eef1f3", "#1c2531"), 0);
}

export function makeInstrument(tag: string, h: number): THREE.Group {
  const g = new THREE.Group();
  g.add(at(box(0.22, 0.03, 0.22, C.steelD), 0, 0.015, 0));
  g.add(at(cyl(0.025, h, C.shaft, 12), 0, h / 2, 0));
  g.add(at(rbox(0.17, 0.2, 0.15, 0.03, C.white), 0, h + 0.1, 0));
  g.add(at(cyl(0.03, 0.06, C.steelD, 12), 0, h + 0.23, 0));
  g.add(at(box(0.1, 0.06, 0.02, C.lcd, { lw: 1.1 }), 0, h + 0.13, 0.08));
  g.add(at(box(0.3, 0.105, 0.015, C.red), 0, h * 0.5, 0.035));
  g.add(at(decal(0.28, 0.1, plateTex(tag, "#d9442f", "#ffffff"), 0), 0, h * 0.5, 0.0435));
  return g;
}

export function makePanel(w: number, h: number, d: number, lines: [string, string]): THREE.Group {
  const g = new THREE.Group();
  const base = 0.06;
  const bh = h - base;
  g.add(at(box(w * 1.04, base, d * 1.04, C.steelD), 0, base / 2, 0));
  g.add(at(rbox(w, bh, d, 0.03, C.white), 0, base + bh / 2, 0));
  g.add(at(box(w * 0.86, bh * 0.88, 0.02, C.white), 0, base + bh / 2, d / 2 + 0.01));
  const dw = w * 0.56;
  g.add(at(lcd(dw, dw / 2, lines), 0, h * 0.74, d / 2 + 0.035));
  LAMPS.forEach((c, i) => g.add(lamp((i - 1) * w * 0.2, h * 0.55, d / 2 + 0.035, c, Math.min(0.04, w * 0.05))));
  g.add(at(box(0.03, h * 0.15, 0.03, C.shaft, { edges: false }), w * 0.34, h * 0.4, d / 2 + 0.035));
  return g;
}

export function makeMcc(n: number): THREE.Group {
  const g = new THREE.Group();
  g.add(at(box(n * 0.6 + 0.02, 0.08, 0.52, C.steelD), 0, 0.04, 0));
  for (let i = 0; i < n; i++) {
    const cx = (i - (n - 1) / 2) * 0.6;
    g.add(at(box(0.58, 1.62, 0.5, C.white), cx, 0.89, 0));
    for (const dy of [0.3, 0.68, 1.06]) {
      g.add(at(box(0.5, 0.34, 0.02, C.white), cx, dy, 0.26));
      g.add(at(box(0.14, 0.025, 0.03, C.shaft, { edges: false }), cx + 0.14, dy, 0.275));
    }
    g.add(at(lamp(0, 0, 0, C.lcd, 0.07), cx - 0.14, 1.52, 0.26)); // meter
    LAMPS.forEach((c, k) => g.add(lamp(cx + k * 0.09, 1.52, 0.26, c, 0.03)));
  }
  return g;
}

// ---------- valves ----------

/** Pipe stub, two flanges, body and bonnet up to y = 2.5 r. */
function valveBody(r: number): THREE.Group {
  const g = new THREE.Group();
  g.add(xcyl(r, 5 * r, C.pipe, 20, { edges: false }));
  for (const sx of [-1, 1]) g.add(at(xcyl(r * 1.6, Math.max(0.03, r * 0.3), C.steel, 24, THIN), sx * r, 0, 0));
  g.add(xcyl(r * 1.25, 1.7 * r, C.steelD, 24));
  g.add(at(cyl(r * 0.6, 1.4 * r, C.steelD, 20), 0, 1.8 * r, 0));
  g.add(at(cyl(r * 0.8, Math.max(0.03, r * 0.2), C.steel, 20, THIN), 0, 2.4 * r, 0));
  return g;
}

export function makeValve(r: number): THREE.Group {
  const g = valveBody(r);
  g.add(at(cyl(Math.max(0.015, r * 0.12), r, C.shaft, 10, { edges: false }), 0, 3 * r, 0));
  g.add(at(part(new THREE.TorusGeometry(r * 1.1, Math.max(0.015, r * 0.14), 10, 28).rotateX(Math.PI / 2), C.red, { edges: false, thick: 0.01 }), 0, 3.5 * r, 0));
  return g;
}

export function makeMotorValve(r: number): THREE.Group {
  const g = valveBody(r);
  g.add(at(cyl(r * 0.45, r * 0.5, C.steelD, 16), 0, 2.7 * r, 0));
  g.add(at(box(r * 1.6, r * 1.2, r * 1.2, C.gen), 0, 3.5 * r, 0));
  g.add(at(cyl(Math.max(0.015, r * 0.1), r * 0.5, C.shaft, 10, { edges: false }), 0, 4.35 * r, 0));
  g.add(at(part(new THREE.TorusGeometry(r * 0.5, Math.max(0.012, r * 0.08), 8, 20).rotateX(Math.PI / 2), C.red, { edges: false, thick: 0.008 }), 0, 4.6 * r, 0));
  return g;
}

// ---------- pipes, handrails, walkways ----------

export function pipeRun(points: Pt[], r: number, color: number = C.pipe): THREE.Group {
  const g = new THREE.Group();
  g.add(tube(points, color, r));
  endFlanges(g, points.map(vec), r);
  return g;
}

export function pipeElbow(points: Pt[], r: number, color: number = C.pipe): THREE.Group {
  const g = new THREE.Group();
  const vs = points.map(vec);
  for (let i = 1; i < vs.length; i++) {
    const a = vs[i - 1];
    const b = vs[i];
    if (a && b) g.add(seg(a, b, r, color));
  }
  for (const p of vs.slice(1, -1)) g.add(at(part(new THREE.SphereGeometry(r, 16, 12), color, { edges: false, thick: 0.014 }), p.x, p.y, p.z));
  endFlanges(g, vs, r);
  return g;
}

export function handrail(points: Pt[]): THREE.Group {
  const g = new THREE.Group();
  const vs = points.map(vec);
  const lift = (p: THREE.Vector3, dy: number) => p.clone().add(new THREE.Vector3(0, dy, 0));
  for (let k = 1; k < vs.length; k++) {
    const a = vs[k - 1];
    const b = vs[k];
    if (!a || !b) continue;
    const n = Math.max(1, Math.round(a.distanceTo(b) / 0.6));
    for (let i = k === 1 ? 0 : 1; i <= n; i++) {
      const p = a.clone().lerp(b, i / n);
      g.add(at(cyl(0.018, 0.55, C.steel, 8, { edges: false, thick: 0.008 }), p.x, p.y + 0.275, p.z));
    }
    for (const dy of [0.55, 0.28]) g.add(seg(lift(a, dy), lift(b, dy), 0.014, C.steel, { thick: 0.008 }));
  }
  return g;
}

export function walkway(w: number, d: number): THREE.Group {
  const g = new THREE.Group();
  const tex = textTex(32, 32, (x, tw, th) => {
    x.fillStyle = "#ffffff";
    x.fillRect(0, 0, tw, th);
    x.fillStyle = "#6f7c89";
    x.fillRect(0, 0, tw, 3);
    x.fillRect(0, 0, 3, th);
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(w * 6, d * 6);
  g.add(at(box(w, 0.02, d, C.base, { map: tex, edges: false }), 0, -0.01, 0));
  for (const sz of [-1, 1]) g.add(at(box(w, 0.06, 0.04, C.steelD), 0, -0.03, (sz * (d - 0.04)) / 2));
  for (const sx of [-1, 1]) g.add(at(box(0.04, 0.06, d, C.steelD), (sx * (w - 0.04)) / 2, -0.03, 0));
  return g;
}

// ---------- tanks and water ----------

/** Ring (or disc, with r0 = 0) between radii r0 and r1, from angle a0 to a1 (from +z toward +x), `h` tall from y0. */
function sector(r0: number, r1: number, h: number, y0: number, a0: number, a1: number): THREE.BufferGeometry {
  const span = a1 - a0;
  const n = Math.max(2, Math.ceil((span / (2 * Math.PI)) * 72));
  // shape y is -z once the extrusion is turned to stand on y
  const pt = (r: number, a: number) => new THREE.Vector2(r * Math.sin(a), -r * Math.cos(a));
  const arc = (r: number, from: number, to: number, count: number) =>
    Array.from({ length: count + 1 }, (_, i) => pt(r, from + ((to - from) * i) / count));
  let shape: THREE.Shape;
  if (span >= 2 * Math.PI - 1e-6) {
    shape = new THREE.Shape(arc(r1, 0, 2 * Math.PI, n).slice(0, -1));
    if (r0 > 0) shape.holes.push(new THREE.Path(arc(r0, 0, 2 * Math.PI, n).slice(0, -1)));
  } else {
    shape = new THREE.Shape([...arc(r1, a0, a1, n), ...(r0 > 0 ? arc(r0, a1, a0, n) : [new THREE.Vector2(0, 0)])]);
  }
  return new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 1 }).rotateX(-Math.PI / 2).translate(0, y0, 0);
}

/** The arc that is left standing when the arc from `from` to `to` is cut out. */
const remaining = (from?: number, to?: number): [number, number] =>
  from === undefined || to === undefined ? [0, 2 * Math.PI] : [to, from + 2 * Math.PI];

export function rectTank(w: number, d: number, h: number, t: number, cut: ("+x" | "-x" | "+z" | "-z")[] = []): THREE.Group {
  const g = new THREE.Group();
  g.add(at(box(w + 2 * t, t, d + 2 * t, C.concrete), 0, -t / 2, 0)); // floor slab under y = 0
  if (!cut.includes("-x")) g.add(at(box(t, h, d + 2 * t, C.concrete), -(w + t) / 2, h / 2, 0));
  if (!cut.includes("+x")) g.add(at(box(t, h, d + 2 * t, C.concrete), (w + t) / 2, h / 2, 0));
  if (!cut.includes("-z")) g.add(at(box(w, h, t, C.concrete), 0, h / 2, -(d + t) / 2));
  if (!cut.includes("+z")) g.add(at(box(w, h, t, C.concrete), 0, h / 2, (d + t) / 2));
  return g;
}

export function roundTank(r: number, h: number, t: number, cutFrom?: number, cutTo?: number): THREE.Group {
  const g = new THREE.Group();
  g.add(at(cyl(r + t, t, C.concrete, 48), 0, -t / 2, 0)); // floor slab under y = 0
  const [a0, a1] = remaining(cutFrom, cutTo);
  g.add(part(sector(r, r + t, h, 0, a0, a1), C.concrete));
  return g;
}

const WATER: PartOpts = { edges: false, hull: false, opacity: 0.78 };

export function waterBox(w: number, h: number, d: number, color: number): THREE.Group {
  return part(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), color, WATER);
}

export function waterDisc(r: number, h: number, color: number, cutFrom?: number, cutTo?: number): THREE.Group {
  const [a0, a1] = remaining(cutFrom, cutTo);
  return part(sector(0, r, h, 0, a0, a1), color, WATER);
}

// ---------- moving things ----------

export interface Flow {
  group: THREE.Group;
  update(dt: number): boolean;
  setRate(rate: number): void;
}

const FLOW_SPEED = 1.2; // world units per second at rate 1

export function makeFlow(points: Pt[], color: number, n: number, size = 0.07): Flow {
  const group = new THREE.Group();
  const vs = points.map(vec);
  const cum = [0];
  for (let i = 1; i < vs.length; i++) cum.push((cum[i - 1] ?? 0) + (vs[i - 1]?.distanceTo(vs[i] ?? new THREE.Vector3()) ?? 0));
  const total = cum[cum.length - 1] ?? 1;
  const mesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(size, 10, 8),
    new THREE.MeshBasicMaterial({ color, depthTest: false }),
    n,
  );
  mesh.renderOrder = 9;
  mesh.frustumCulled = false;
  mesh.visible = false;
  group.add(mesh);
  const dummy = new THREE.Object3D();
  let phase = 0;
  let rate = 0;
  const place = () => {
    for (let i = 0; i < n; i++) {
      const s = (phase + (i * total) / n) % total;
      let j = 1;
      while (j < cum.length - 1 && (cum[j] ?? 0) < s) j++;
      const a = vs[j - 1];
      const b = vs[j];
      const c0 = cum[j - 1] ?? 0;
      const len = (cum[j] ?? 0) - c0;
      if (a && b) dummy.position.lerpVectors(a, b, len > 0 ? (s - c0) / len : 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  place();
  return {
    group,
    update: (dt) => {
      if (rate === 0) return false;
      phase = (phase + dt * FLOW_SPEED * rate) % total;
      place();
      return true;
    },
    setRate: (r) => {
      rate = Math.min(1, Math.max(0, r));
      mesh.visible = rate > 0;
    },
  };
}

export interface Bubbles {
  group: THREE.Group;
  update(dt: number): boolean;
  setDensity(d: number): void;
}

export function makeBubbles(w: number, h: number, d: number, max: number): Bubbles {
  const group = new THREE.Group();
  const mesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.03, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 }),
    max,
  );
  mesh.frustumCulled = false;
  mesh.count = 0;
  mesh.visible = false;
  group.add(mesh);
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const bubbles = Array.from({ length: max }, () => ({
    x: (rnd() - 0.5) * w,
    y: rnd() * h,
    z: (rnd() - 0.5) * d,
    v: 0.12 + rnd() * 0.12,
    k: 0.6 + rnd() * 0.8,
  }));
  const dummy = new THREE.Object3D();
  const step = (dt: number) => {
    bubbles.forEach((b, i) => {
      if (i >= mesh.count) return;
      b.y = (b.y + b.v * dt) % h;
      dummy.position.set(b.x + Math.sin(b.y * 7 + i) * 0.02, b.y, b.z);
      dummy.scale.setScalar(b.k);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };
  return {
    group,
    update: (dt) => {
      if (mesh.count === 0) return false;
      step(dt);
      return true;
    },
    setDensity: (dens) => {
      mesh.count = Math.round(Math.min(1, Math.max(0, dens)) * max);
      mesh.visible = mesh.count > 0;
      step(0);
    },
  };
}

// ---------- parts registry ----------

export interface Parts {
  reg<T extends THREE.Object3D>(id: string, o: T): T;
  highlight(id: string | null): void;
}

export function partsOf(group: THREE.Group): Parts {
  const byId = new Map<string, THREE.Object3D[]>();
  let lit: string | null = null;
  const glow = (id: string | null, on: boolean) => {
    if (id !== null) for (const o of byId.get(id) ?? []) setGlow(o, on);
  };
  return {
    reg<T extends THREE.Object3D>(id: string, o: T): T {
      group.add(o);
      byId.set(id, [...(byId.get(id) ?? []), o]);
      return o;
    },
    highlight(id) {
      glow(lit, false);
      lit = id;
      glow(lit, true);
    },
  };
}
