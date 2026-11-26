// L1: the order in which water passes through the eight steps of the plant. Pure TypeScript.

export const WATER_ORDER: readonly string[] = ["lift", "screens", "grit", "primary", "bio", "secondary", "filter", "uv"];

export function isCorrectOrder(ids: readonly string[]): boolean {
  return ids.length === WATER_ORDER.length && ids.every((id, i) => id === WATER_ORDER[i]);
}
