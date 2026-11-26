// Lesson 12: the control room (two walls, no roof) and a field area beside it. Room: server rack, PLC cabinet open with two
// CPUs and I/O modules, network switch, red-framed safety relay panel, two desks with four screens. Field: remote I/O panel,
// pump, instrument and junction box. A fibre ring runs along the floor from the switch to the remote I/O and back.
// set(): node 0..7 (0 none, 1 field, 2 rio, 3 plc, 4 net, 5 scada, 6 safety, 7 operator) lights that part; other keys ignored.
import * as THREE from "three";
import { at, box, C, cyl, decal, textTex, withThickMul, type Pt } from "../../learn/toon";
import { makeFlow, makeInstrument, makePanel, makePump, partsOf, pipeElbow, tagPlate } from "../kit";
import type { WwScene } from "./types";

const WALL_H = 3.0;
const BACK_Z = -3.0; // row of cabinets against the back wall
const DESK_X = [-3.2, -0.9];
const DESK_Z = 0.2;
const DARK = 0x2b3038;
const GREEN = 0x45d07a;
const AMBER = 0xe8b931;
const FIBRE = 0xe8a13a;
const NODES: (string | null)[] = [null, "field", "rio", "plc", "net", "scada", "safety", "operator"];

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export function createControl(): WwScene {
  return withThickMul(1.4, build);
}

/** A small lamp lens facing +z. */
function led(color: number): THREE.Group {
  const l = cyl(0.02, 0.03, color, 10, { thick: 0.005, edges: false });
  l.rotation.x = Math.PI / 2;
  return l;
}

type Screen = "mimic" | "trend" | "alarms" | "bars";

/** What a screen shows, drawn without any text: the plant mimic, trend lines, an alarm list, bars. */
function screenTex(kind: Screen): THREE.CanvasTexture {
  return textTex(256, 160, (x, w, h) => {
    x.fillStyle = "#14212e";
    x.fillRect(0, 0, w, h);
    if (kind === "mimic") {
      x.strokeStyle = "#4aa3d9";
      x.lineWidth = 5;
      x.beginPath();
      x.moveTo(8, 80);
      x.lineTo(248, 80);
      x.stroke();
      x.fillStyle = "#2d6f9f";
      for (const bx of [36, 100, 164]) x.fillRect(bx, 48, 44, 64);
      x.fillStyle = "#45d07a";
      for (const bx of [36, 100, 164]) {
        x.beginPath();
        x.arc(bx + 22, 32, 6, 0, 2 * Math.PI);
        x.fill();
      }
      x.strokeStyle = "#e8b931";
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(58, 112);
      x.lineTo(58, 140);
      x.lineTo(186, 140);
      x.lineTo(186, 112);
      x.stroke();
    } else if (kind === "trend") {
      x.strokeStyle = "#2b4258";
      x.lineWidth = 1;
      for (let k = 1; k < 5; k++) {
        x.beginPath();
        x.moveTo(0, (h * k) / 5);
        x.lineTo(w, (h * k) / 5);
        x.stroke();
      }
      x.lineWidth = 3;
      ["#45d07a", "#4aa3d9", "#e8b931"].forEach((c, i) => {
        x.strokeStyle = c;
        x.beginPath();
        for (let px = 0; px <= w; px += 8) {
          const py = 30 + i * 40 + 16 * Math.sin(px / (24 + 7 * i) + i * 2);
          if (px === 0) x.moveTo(px, py);
          else x.lineTo(px, py);
        }
        x.stroke();
      });
    } else if (kind === "alarms") {
      ["#e0442e", "#e8b931", "#e8b931", "#45d07a", "#45d07a", "#45d07a"].forEach((c, i) => {
        x.fillStyle = c;
        x.fillRect(12, 14 + i * 24, 14, 14);
        x.fillStyle = "#5c7186";
        x.fillRect(38, 17 + i * 24, 120 + ((i * 53) % 80), 8);
      });
    } else {
      [0.8, 0.5, 0.65, 0.3, 0.9, 0.55].forEach((f, i) => {
        x.fillStyle = i % 3 === 0 ? "#4aa3d9" : "#45d07a";
        x.fillRect(16 + i * 40, h - 12 - f * (h - 30), 26, f * (h - 30));
      });
    }
  });
}

/** Desk with a keyboard and a chair on its +z side, floor on y = 0, desktop on y = 0.775. */
function desk(): THREE.Group {
  const g = new THREE.Group();
  g.add(at(box(1.9, 0.05, 0.9, C.sand), 0, 0.75, 0));
  for (const sx of [-1, 1]) g.add(at(box(0.05, 0.72, 0.8, C.steelD), sx * 0.9, 0.36, 0));
  g.add(at(box(1.8, 0.4, 0.03, C.steelD), 0, 0.5, -0.38));
  g.add(at(box(0.45, 0.02, 0.15, DARK, { edges: false }), 0, 0.785, 0.12));
  g.add(at(box(0.5, 0.06, 0.5, DARK), 0, 0.45, 0.95)); // chair
  g.add(at(box(0.5, 0.5, 0.06, DARK), 0, 0.75, 1.2));
  g.add(at(cyl(0.03, 0.4, C.steelD, 12), 0, 0.22, 0.95));
  g.add(at(cyl(0.24, 0.04, C.steelD, 20), 0, 0.02, 0.95));
  return g;
}

/** Monitor with a picture, standing on y = 0, screen facing +z. */
function monitor(kind: Screen): THREE.Group {
  const g = new THREE.Group();
  g.add(at(box(0.22, 0.02, 0.16, C.steelD), 0, 0.01, 0));
  g.add(at(cyl(0.03, 0.22, C.steelD, 12), 0, 0.11, 0));
  g.add(at(box(0.62, 0.38, 0.04, DARK), 0, 0.4, 0));
  g.add(at(decal(0.56, 0.32, screenTex(kind), 0), 0, 0.4, 0.0225));
  return g;
}

/** Server rack with six servers, front toward +z, floor on y = 0. */
function serverRack(): THREE.Group {
  const g = new THREE.Group();
  g.add(at(box(0.84, 0.08, 0.94, DARK), 0, 0.04, 0));
  g.add(at(box(0.8, 2.02, 0.9, C.steelD), 0, 1.09, 0));
  for (let i = 0; i < 6; i++) {
    g.add(at(box(0.68, 0.16, 0.04, DARK), 0, 0.5 + i * 0.24, 0.46));
    g.add(at(led(GREEN), 0.26, 0.5 + i * 0.24, 0.485));
  }
  return g;
}

/** PLC cabinet, 1.6 wide, with its door hinged on the left and swung open, floor on y = 0. */
function plcCabinet(): THREE.Group {
  const g = new THREE.Group();
  g.add(at(box(1.58, 2.1, 0.04, C.white), 0, 1.05, -0.28));
  for (const sx of [-1, 1]) g.add(at(box(0.05, 2.1, 0.6, C.white), sx * 0.775, 1.05, 0));
  g.add(at(box(1.6, 0.05, 0.6, C.white), 0, 2.075, 0));
  g.add(at(box(1.6, 0.08, 0.6, C.steelD), 0, 0.04, 0));
  // top rail: power supply, two CPUs, two network modules
  g.add(at(box(0.2, 0.5, 0.2, C.steelD), -0.65, 1.7, -0.15));
  for (const x of [-0.4, -0.15]) g.add(at(box(0.22, 0.5, 0.2, C.gen), x, 1.7, -0.15));
  for (const x of [0.1, 0.35]) g.add(at(box(0.22, 0.5, 0.2, C.steelD), x, 1.7, -0.15));
  for (const x of [-0.65, -0.4, -0.15]) g.add(at(led(GREEN), x, 1.88, -0.04));
  // two rails of I/O modules, wire ducts between the rails
  for (let i = 0; i < 6; i++) {
    g.add(at(box(0.18, 0.45, 0.2, 0xd8dde2), -0.65 + i * 0.2, 1.15, -0.15));
    g.add(at(box(0.18, 0.45, 0.2, C.shaft), -0.65 + i * 0.2, 0.6, -0.15));
  }
  for (const y of [1.41, 0.875]) g.add(at(box(1.4, 0.08, 0.1, C.steelD), 0, y, -0.15));
  const door = at(new THREE.Group(), -0.79, 1.05, 0.3);
  door.rotation.y = -1.9;
  door.add(at(box(0.78, 1.95, 0.04, C.white), 0.39, 0, 0));
  door.add(at(box(0.03, 0.2, 0.04, C.shaft, { edges: false }), 0.7, 0, 0.03));
  g.add(door);
  return g;
}

/** Network rack with three switches, front toward +z, floor on y = 0. */
function networkRack(): THREE.Group {
  const g = new THREE.Group();
  g.add(at(box(0.64, 0.06, 0.54, DARK), 0, 0.03, 0));
  g.add(at(box(0.6, 1.5, 0.5, C.steelD), 0, 0.81, 0));
  for (const y of [0.95, 1.2, 1.45]) {
    g.add(at(box(0.52, 0.12, 0.04, DARK), 0, y, 0.27));
    g.add(at(box(0.34, 0.05, 0.02, C.shaft, { edges: false }), -0.05, y, 0.295));
    g.add(at(led(GREEN), 0.2, y, 0.295));
  }
  return g;
}

/** Safety relay panel in a red frame, front toward +z, floor on y = 0. */
function safetyPanel(): THREE.Group {
  const g = new THREE.Group();
  g.add(at(box(1.0, 0.08, 0.5, C.steelD), 0, 0.04, 0));
  g.add(at(box(0.98, 1.7, 0.45, C.red), 0, 0.93, 0));
  g.add(at(box(0.84, 1.54, 0.02, C.white), 0, 0.93, 0.235));
  for (const y of [1.35, 1.05]) for (const x of [-0.3, -0.1, 0.1, 0.3]) g.add(at(box(0.16, 0.22, 0.04, AMBER, { lw: 1.1 }), x, y, 0.265));
  g.add(at(box(0.14, 0.14, 0.04, AMBER), 0, 0.6, 0.265)); // emergency stop
  const mushroom = at(cyl(0.05, 0.05, C.red, 20), 0, 0.6, 0.31);
  mushroom.rotation.x = Math.PI / 2;
  g.add(mushroom);
  g.add(at(led(GREEN), -0.25, 1.62, 0.26));
  g.add(at(led(C.red), 0.25, 1.62, 0.26));
  return g;
}

function build(): WwScene {
  const group = new THREE.Group();
  const P = partsOf(group);

  // ---------- slab, room (back and left walls, floor), field pad ----------
  group.add(at(box(10.8, 0.3, 7.4, C.concrete), 0, -0.15, 0.1));
  group.add(at(box(6.9, WALL_H, 0.2, C.white), -1.65, WALL_H / 2, -3.4));
  group.add(at(box(0.2, WALL_H, 5.2, C.white), -5.0, WALL_H / 2, -0.7));
  group.add(at(box(6.7, 0.03, 5.2, 0xe6e9ec, { edges: false, hull: false }), -1.55, 0.015, -0.7));
  group.add(at(box(3.2, 0.04, 4.9, C.terrain), 3.8, 0.02, -0.85));

  // ---------- back row: servers, PLC, network, safety ----------
  P.reg("scada", at(serverRack(), -4.3, 0, -2.8));
  P.reg("plc", at(plcCabinet(), -2.8, 0, BACK_Z));
  P.reg("net", at(networkRack(), -1.4, 0, BACK_Z + 0.05));
  P.reg("safety", at(safetyPanel(), 0.0, 0, BACK_Z));

  // ---------- two desks with chairs, four screens ----------
  const screens: Screen[][] = [["mimic", "trend"], ["alarms", "bars"]];
  DESK_X.forEach((dx, i) => {
    P.reg("operator", at(desk(), dx, 0, DESK_Z));
    for (const [k, kind] of (screens[i] ?? []).entries()) P.reg("scada", at(monitor(kind), dx + (k === 0 ? -0.45 : 0.45), 0.775, DESK_Z - 0.05));
  });

  // ---------- field: remote I/O panel, pump with tag, instrument, junction box ----------
  P.reg("rio", at(makePanel(0.9, 1.5, 0.4, ["RIO-1", "24 V DC"]), 4.6, 0, -2.3));
  P.reg("field", at(makePump(0.7), 3.6, 0, 1.0));
  const plate = P.reg("field", at(tagPlate("P-101A"), 3.6, 0.14, 1.3));
  plate.scale.setScalar(0.8);
  P.reg("field", at(makeInstrument("FIT-101", 1.0), 2.9, 0, 0.2));
  for (const x of [4.8, 5.0]) P.reg("field", at(cyl(0.03, 0.75, C.steelD, 12), x, 0.375, 0.2));
  P.reg("field", at(box(0.34, 0.44, 0.2, 0xd8dde2), 4.9, 0.97, 0.2));
  P.reg("field", at(box(0.04, 0.1, 0.03, C.shaft, { edges: false }), 5.0, 0.97, 0.31));
  P.reg("field", pipeElbow([[3.985, 0.55, 1.0], [3.985, 0.9, 1.0], [4.9, 0.9, 1.0], [4.9, 0.9, 0.3]], 0.025, DARK));
  P.reg("field", pipeElbow([[4.9, 1.19, 0.2], [4.9, 1.75, 0.2], [4.9, 1.75, -2.3], [4.9, 1.5, -2.3]], 0.025, DARK));

  // ---------- fibre ring: switch, remote I/O, back to the switch; packets run along it ----------
  const ring: Pt[] = [
    [-1.2, 0.95, -2.6], [-1.2, 0.05, -2.6], [-1.2, 0.05, -1.4], [4.3, 0.05, -1.4], [4.3, 0.05, -1.95], [4.9, 0.05, -1.95],
    [4.9, 0.05, -1.0], [-1.6, 0.05, -1.0], [-1.6, 0.05, -2.6], [-1.6, 0.95, -2.6],
  ];
  P.reg("net", pipeElbow(ring, 0.03, FIBRE));
  const packets = makeFlow([...ring, [-1.2, 0.95, -2.6]], 0xfff3c4, 10, 0.05);
  P.reg("net", packets.group);
  packets.setRate(1);

  // ---------- state ----------
  let node = -1;

  return {
    group,
    anchors: {
      field: v(3.6, 1.6, 1.0),
      rio: v(4.6, 2.0, -2.3),
      plc: v(-2.8, 2.2, BACK_Z),
      net: v(-1.4, 1.9, BACK_Z + 0.05),
      scada: v(-4.3, 2.6, -2.8),
      safety: v(0.0, 2.3, BACK_Z),
    },
    target: v(-0.4, 1.2, -0.3),
    extent: { w: 12.4, h: 6.2 },
    groundY: -0.3,
    highlight: P.highlight,
    set: (s) => {
      const n = Math.round(s.node ?? 0);
      if (n === node) return;
      node = n;
      P.highlight(NODES[n] ?? null);
    },
    update: (dt) => packets.update(dt),
  };
}
