// The schematics that can be opened over a lesson scene. Pure strings: no DOM, no three.

import type { DrawingId } from "../content";
import { renderNetwork } from "./network";
import { renderPidAir } from "./pidAir";
import { renderPidLift } from "./pidLift";
import { renderSld } from "./sld";

export interface Drawing {
  id: DrawingId;
  title: string;
  viewBox: [number, number];
  render(): string;
}

export const DRAWINGS: Record<DrawingId, Drawing> = {
  sld: { id: "sld", title: "Single line", viewBox: [1000, 860], render: renderSld },
  "pid-lift": { id: "pid-lift", title: "P&ID inlet", viewBox: [1000, 700], render: renderPidLift },
  "pid-air": { id: "pid-air", title: "P&ID air", viewBox: [1000, 700], render: renderPidAir },
  network: { id: "network", title: "Network", viewBox: [1000, 760], render: renderNetwork },
};
