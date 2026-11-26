# WW2: coder brief (planner, 25-11-2026), three coders in parallel

Task: lessons 11 "Power supply" and 12 "Automation" of `/wastewater/`, with schematics. Contract: `docs/wastewater/spec.md`, section "Step 2" (read it whole). Data, finished, do not edit: `wastewater/power.ts`, `wastewater/content.ts`. Lucian approved the look of lessons 1-10; keep it exactly. This will be shown at an interview for lead electrical engineer: drawings must be correct and clean.

Each coder owns only its files and writes `docs/handoff/WW2-coder-<letter>-raport.md`. You run no commands. TypeScript strict with `noUncheckedIndexedAccess`, no `any`, no new packages, nothing under `learn/`, no dead code.

| Coder | Files |
|---|---|
| F drawings | `wastewater/drawings/*.ts` |
| G scenes | `wastewater/scenes/electrical.ts`, `wastewater/scenes/control.ts`, and in `wastewater/scenes/sludge.ts` only the digester-centrifuge pipe and the thickener lid |
| H page | `wastewater/sim/supply.ts`, and edits in `wastewater/main.ts`, `wastewater/ui.ts`, `wastewater/style.css`, `wastewater/index.html` |

Notes:
- F: plan a grid first and write the coordinates of each block in a comment, so that no text overlaps; at 1000 units wide the drawing is shown at about 690 px, so use text size 15 or more for tags and 13 at least elsewhere. Text that does not fit is shortened, not shrunk. Tags are exactly those of `content.ts` and `power.ts`. Check every symbol against IEC 60617 (single line) and ISA-5.1 (P&ID) as you know them. Use `class` names so H can style states: `.wire`, `.wire.dead`, `.b-open`, `.b-closed`, `.hl` (highlight). Put the base styles of the drawings in a `<style>` block inside the SVG scoped by a root class `.dwg`, so that the drawing is complete on its own. Show default state normal (Q1, Q2, QC closed; Q3, QG open) without any script.
- G: use the existing `wastewater/kit.ts` (read it, it is finished: floors at y = 0, motors/pumps/panels available) and study `wastewater/scenes/blowers.ts` for a room scene. About 110-220 parts, the same detail as `blowers.ts`. Keep `extent` big enough: the slab must fit in about 700 x 560 px at the default camera (compare slab size and extent with blowers: 11.2 wide for its slab). Anchors should not coincide on screen.
- H: read `wastewater/main.ts` and `ui.ts` fully; extend the existing `build(...)` helpers instead of new ones. `createElectrical` and `createControl` come from G, `DRAWINGS` from `wastewater/drawings/index` by F, with the signatures of the spec. `sim/supply.ts` is pure. When a drawing is open the 3D loop should not keep redrawing. Add the new icons (`plugs-connected`, `network`, `monitor`) to the icon table and `std: "A named standard, text not read here"` to the source names. In `.crit-B` use the existing warn colour only as a border, with a white background. Also `hydrate` nothing from `learn/`. The generator step curve uses the same SVG curve style as the oxygen traces.
