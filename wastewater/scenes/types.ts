import type { LessonScene } from "../../learn/toon";

export interface WwScene extends LessonScene {
  groundY: number;
  /** Simulator state; each scene documents the keys it reads and ignores the rest. */
  set(state: Record<string, number>): void;
}
