// Electrical data of the whole plant (lesson 11) and the event sequences (lesson 12). Pure data, written by the planner.
// kWA and kWB: electrical power taken from each half of the main switchboard at the storm peak. genKW: the part that stays
// on the standby generator. Values come from the lessons (calc) or are 0.8 x rated x duty factor (assumed).

import type { Drive } from "./content";

export interface PlantLoad {
  tag: string;
  name: string;
  drive: Drive;
  kWA: number;
  kWB: number;
  genKW: number;
  cosPhi: number;
  src: string[];
}

export const PLANT_LOADS: readonly PlantLoad[] = [
  { tag: "P-101 A/B/C", name: "Inlet pumps", drive: "VFD", kWA: 41.9, kWB: 41.9, genKW: 83.8, cosPhi: 0.95, src: ["calc"] },
  { tag: "FN-101", name: "Well ventilation", drive: "DOL", kWA: 1.2, kWB: 0, genKW: 1.2, cosPhi: 0.8, src: ["assumed"] },
  { tag: "UPS-101", name: "PLC and alarm UPS", drive: "Feeder", kWA: 1, kWB: 0, genKW: 1, cosPhi: 0.95, src: ["assumed"] },
  { tag: "SC-201", name: "Fine screens", drive: "DOL", kWA: 0.7, kWB: 0, genKW: 0.7, cosPhi: 0.8, src: ["assumed"] },
  { tag: "WP-202", name: "Wash press", drive: "DOL", kWA: 0.7, kWB: 0, genKW: 0.7, cosPhi: 0.8, src: ["assumed"] },
  { tag: "B-203", name: "Grit blowers", drive: "VFD", kWA: 10.2, kWB: 0, genKW: 10.2, cosPhi: 0.95, src: ["calc"] },
  { tag: "GB-204", name: "Grit bridge and classifier", drive: "DOL", kWA: 0.6, kWB: 0, genKW: 0.6, cosPhi: 0.8, src: ["assumed"] },
  { tag: "SM-301", name: "Primary scrapers", drive: "DOL", kWA: 0.9, kWB: 0, genKW: 0.9, cosPhi: 0.8, src: ["assumed"] },
  { tag: "P-302", name: "Primary sludge pumps", drive: "VFD", kWA: 1.6, kWB: 0, genKW: 1.6, cosPhi: 0.95, src: ["assumed"] },
  { tag: "P-303", name: "Scum pump", drive: "DOL", kWA: 0.4, kWB: 0, genKW: 0, cosPhi: 0.8, src: ["assumed"] },
  { tag: "MX-401..404", name: "Mixers", drive: "DOL", kWA: 10, kWB: 0, genKW: 10, cosPhi: 0.8, src: ["W1", "calc"] },
  { tag: "P-402 A/B/C", name: "Internal recycle pumps", drive: "VFD", kWA: 0, kWB: 9.2, genKW: 0, cosPhi: 0.95, src: ["W1", "calc"] },
  { tag: "B-501 A/B/C", name: "Blowers", drive: "VFD", kWA: 88.85, kWB: 88.85, genKW: 88.85, cosPhi: 0.95, src: ["W1", "calc"] },
  { tag: "FN-502", name: "Blower room fans", drive: "DOL", kWA: 2.4, kWB: 0, genKW: 2.4, cosPhi: 0.8, src: ["assumed"] },
  { tag: "SM-601", name: "Final scrapers", drive: "DOL", kWA: 0, kWB: 1.2, genKW: 1.2, cosPhi: 0.8, src: ["assumed"] },
  { tag: "P-601 A/B/C", name: "Return sludge pumps", drive: "VFD", kWA: 4.6, kWB: 4.6, genKW: 9.2, cosPhi: 0.95, src: ["W1", "calc"] },
  { tag: "P-602", name: "Waste sludge pumps", drive: "VFD", kWA: 0, kWB: 0.8, genKW: 0, cosPhi: 0.95, src: ["W1", "calc"] },
  { tag: "DF-701", name: "Disc filters", drive: "VFD", kWA: 0, kWB: 2.4, genKW: 2.4, cosPhi: 0.95, src: ["assumed"] },
  { tag: "P-702", name: "Backwash pumps", drive: "DOL", kWA: 0, kWB: 3, genKW: 3, cosPhi: 0.8, src: ["assumed"] },
  { tag: "UV-701..703", name: "UV banks", drive: "Feeder", kWA: 15, kWB: 15, genKW: 30, cosPhi: 0.95, src: ["W2", "assumed"] },
  { tag: "TH-801", name: "Thickener", drive: "VFD", kWA: 0, kWB: 2.6, genKW: 0, cosPhi: 0.95, src: ["assumed"] },
  { tag: "P-902", name: "Digester mixing", drive: "Soft starter", kWA: 0, kWB: 12, genKW: 12, cosPhi: 0.8, src: ["assumed"] },
  { tag: "P-903", name: "Heating loop pumps", drive: "DOL", kWA: 0, kWB: 3.2, genKW: 3.2, cosPhi: 0.8, src: ["assumed"] },
  { tag: "CF-901", name: "Centrifuge", drive: "VFD", kWA: 0, kWB: 14.8, genKW: 0, cosPhi: 0.95, src: ["assumed"] },
  { tag: "SV-001", name: "Buildings, lighting, laboratory", drive: "Feeder", kWA: 0, kWB: 24, genKW: 8, cosPhi: 0.9, src: ["assumed"] },
];

export const TRAFO_KVA = 630;
export const TRAFO_UK = 0.04;
export const GEN_KVA = 400;
export const GEN_KW = 320;
export const GEN_XD = 0.12;
export const CHP_KW = 127;

/** Loads picked up one after the other on the generator; t in seconds after the mains is lost (assumed). */
export const GEN_STEPS: readonly { t: number; label: string; kW: number }[] = [
  { t: 12, label: "Controls, ventilation, screens, lighting", kW: 14 },
  { t: 20, label: "Inlet pump 1", kW: 41.9 },
  { t: 30, label: "Inlet pump 2", kW: 41.9 },
  { t: 40, label: "UV banks", kW: 30 },
  { t: 60, label: "One blower, ramped by its drive", kW: 88.85 },
  { t: 75, label: "Return sludge and mixers", kW: 19.2 },
  { t: 90, label: "The other category B loads", kW: 35.1 },
];

export type EventId = "mains" | "level" | "probe" | "blower" | "gas" | "network";
export type Layer = "hardwired" | "PLC" | "SCADA" | "operator";

export interface EventStep {
  /** Seconds after the event (assumed, to be agreed in the functional description). */
  t: number;
  layer: Layer;
  /** Node of the network drawing and part of the scene: field, rio, plc, net, scada, safety, operator. */
  node: string;
  text: string;
}

export const EVENTS: Record<EventId, { title: string; steps: readonly EventStep[] }> = {
  mains: {
    title: "The mains fails",
    steps: [
      { t: 0, layer: "hardwired", node: "field", text: "Undervoltage relay sees the loss. Motors coast down, the CHP trips off the network." },
      { t: 0, layer: "PLC", node: "plc", text: "PLC, network and alarms stay on UPS. Every sequence goes to its hold step." },
      { t: 10, layer: "hardwired", node: "field", text: "Generator at speed: both incomers proven open, then the generator breaker closes." },
      { t: 12, layer: "PLC", node: "plc", text: "Loads restart one by one, the largest on drives. Category C stays off." },
      { t: 90, layer: "SCADA", node: "scada", text: "Storm mode on the screen, generator load against 320 kW." },
      { t: 600, layer: "operator", node: "operator", text: "Mains back and stable for 10 minutes: return is started, not forced." },
    ],
  },
  level: {
    title: "High level in the inlet well",
    steps: [
      { t: 0, layer: "PLC", node: "rio", text: "The radar passes the assist level: the second pump starts and speeds up." },
      { t: 60, layer: "PLC", node: "plc", text: "Level still rising: both pumps at full speed, high alarm." },
      { t: 120, layer: "hardwired", node: "safety", text: "The high-high float starts the pumps directly, even if the PLC is dead." },
      { t: 125, layer: "SCADA", node: "scada", text: "Critical alarm sent to the person on call." },
      { t: 900, layer: "operator", node: "operator", text: "Emergency overflow opens only by the permit's rules, and is recorded." },
    ],
  },
  probe: {
    title: "The oxygen probe fails",
    steps: [
      { t: 0, layer: "PLC", node: "rio", text: "Signal out of 4–20 mA, frozen or impossible: marked bad quality." },
      { t: 2, layer: "PLC", node: "plc", text: "The oxygen loop goes to fallback: last good average air flow, paced by inlet flow." },
      { t: 5, layer: "SCADA", node: "scada", text: "Medium alarm: probe fault, loop in fallback." },
      { t: 3600, layer: "operator", node: "operator", text: "Probe cleaned or replaced, loop returned to automatic without a bump." },
    ],
  },
  blower: {
    title: "A duty blower trips",
    steps: [
      { t: 0, layer: "hardwired", node: "field", text: "The drive trips on its own protection and blocks restart." },
      { t: 1, layer: "PLC", node: "plc", text: "The standby blower starts; the running one speeds up meanwhile." },
      { t: 30, layer: "PLC", node: "plc", text: "Air valves keep sharing; the header pressure recovers." },
      { t: 35, layer: "SCADA", node: "scada", text: "Alarm with the trip cause read from the drive." },
    ],
  },
  gas: {
    title: "Gas detected at the headworks",
    steps: [
      { t: 0, layer: "hardwired", node: "safety", text: "First threshold: ventilation to high, beacon and siren at the doors." },
      { t: 5, layer: "SCADA", node: "scada", text: "Critical alarm; entry to the room is blocked on the screen." },
      { t: 30, layer: "hardwired", node: "safety", text: "Second threshold: power off to everything in the room that is not Ex rated." },
      { t: 35, layer: "PLC", node: "plc", text: "Flow goes on through the Ex rated equipment or the bypass channel." },
    ],
  },
  network: {
    title: "The plant network breaks",
    steps: [
      { t: 0, layer: "PLC", node: "net", text: "The ring is cut in one place: traffic goes round the other way." },
      { t: 1, layer: "SCADA", node: "scada", text: "Alarm: ring open. Nothing stops." },
      { t: 60, layer: "PLC", node: "rio", text: "If an area is lost completely, its outputs go to the agreed safe state." },
      { t: 65, layer: "operator", node: "operator", text: "Local panels still work: each motor can be run by hand." },
    ],
  },
};

/** One remote I/O panel per area: motors including standby units, motorised valves, UV banks and transmitters (lessons 2-9). */
export interface IoArea {
  id: string;
  name: string;
  vfd: number;
  dol: number;
  soft: number;
  valves: number;
  uv: number;
  analog: number;
}

export const IO_AREAS: readonly IoArea[] = [
  { id: "RIO-1", name: "Inlet and headworks", vfd: 5, dol: 7, soft: 0, valves: 3, uv: 0, analog: 7 },
  { id: "RIO-2", name: "Primary settling", vfd: 2, dol: 3, soft: 0, valves: 0, uv: 0, analog: 2 },
  { id: "RIO-3", name: "Reactor and blowers", vfd: 6, dol: 6, soft: 0, valves: 3, uv: 0, analog: 8 },
  { id: "RIO-4", name: "Final settling", vfd: 5, dol: 2, soft: 0, valves: 0, uv: 0, analog: 5 },
  { id: "RIO-5", name: "Filter and UV", vfd: 2, dol: 2, soft: 0, valves: 0, uv: 3, analog: 7 },
  { id: "RIO-6", name: "Sludge and gas", vfd: 3, dol: 2, soft: 2, valves: 0, uv: 0, analog: 7 },
];
