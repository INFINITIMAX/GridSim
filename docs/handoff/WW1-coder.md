# WW1: coder brief (planner, 25-11-2026), five coders in parallel

Task: the page `/wastewater/` (lessons 1-10). Each coder owns only its own files (below) and writes a report `docs/handoff/WW1-coder-<letter>-raport.md` (what was made, deviations, doubts). You do not run commands.

Read first: `docs/wastewater/spec.md` (the contract), `wastewater/content.ts` (data, finished, do not edit), `learn/toon.ts`, `learn/scenes/unit.ts`, `learn/scenes/pelton.ts`, `learn/scenes/nozzle.ts`, `learn/scenes/plant.ts`, `learn/main.ts`, `learn/ui.ts`, `learn/style.css`, `AGENTS.md`. Look at `shots/learn-lesson-1.png` and `shots/learn-lesson-10.png`: this is the look and the level of detail required. Lucian's request, verbatim: "as vrea sa pastrez stilul vizual, paleta cromatica si nivelul de detaliu pe cat de mult se poate".

Hard rules: do not edit anything under `learn/`, `src/`, `2d/`, `map/`, `plant/`, or any file of another coder. TypeScript strict with `noUncheckedIndexedAccess`. No `any`. No new npm packages. No git commands. Pronounced constraint on size: no dead code, no options nobody uses.

## Ownership

| Coder | Files |
|---|---|
| A core | `wastewater/index.html`, `wastewater/style.css`, `wastewater/main.ts`, `wastewater/ui.ts`, `wastewater/sim/*.ts`, `wastewater/scenes/types.ts`; edits to `vite.config.ts` (input `wastewater`), `vitest.config.ts` (include `tests/wastewater/**/*.test.ts`), `tsconfig.json` (include `wastewater`) |
| B kit | `wastewater/kit.ts`, `wastewater/scenes/plant.ts`, `wastewater/thumbs.ts` |
| C | `wastewater/scenes/lift.ts`, `headworks.ts`, `primary.ts` |
| D | `wastewater/scenes/bioreactor.ts`, `blowers.ts`, `secondary.ts` |
| E | `wastewater/scenes/polishing.ts`, `sludge.ts`, `reuse.ts` |

## Kit contract (`wastewater/kit.ts`, coder B writes it; C, D and E import it while B is still working: use exactly these signatures)

Every maker returns a `THREE.Group` with its base on y = 0 and centred on x, z = 0, unless it says otherwise. Axis along x where it has one. Sizes are world units. Build everything with `part/box/rbox/cyl/xcyl/zcyl/tube/decal/textTex` from `../learn/toon`.

```ts
export const W: { RAW: number; SETTLED: number; MIXED: number; CLEAR: number; SLUDGE: number; GAS: number };
/** Finned electric motor, shaft along x, pointing to -x; r = body radius, len = body length. Base feet on y = 0, axis at y = r + 0.12. */
export function makeMotor(r: number, len: number): THREE.Group;
/** Dry-mounted pump (volute, flanges, coupling guard, motor, base frame). About 1.6 * s long in x, axis y = 0.42 * s; suction on -x, discharge up at x = -0.45 * s. */
export function makePump(s: number): THREE.Group;
/** Submersible pump standing on a discharge foot with guide rails up to `rail` height. About 0.5 * s wide, 1.1 * s tall. */
export function makeSubPump(s: number, rail: number): THREE.Group;
/** Turbo blower in an acoustic enclosure (door, louvres, display), 1.5s x 1.3s x 1.0s; air outlet flange on the top at (-0.35s, 1.3s, 0). */
export function makeBlower(s: number): THREE.Group;
/** Vertical gear motor (gearbox + finned motor on top), about 0.9 * s tall, output shaft down at y = 0. */
export function makeGearmotor(s: number): THREE.Group;
/** Submersible mixer on a vertical guide mast of height h: finned body, 3-blade propeller named "prop" (find with getObjectByName) that turns about its x axis. */
export function makeMixer(s: number, h: number): THREE.Group;
/** Transmitter head on a post of height h: white housing, small lcd, red tag plate with `tag`. */
export function makeInstrument(tag: string, h: number): THREE.Group;
/** White control cabinet (door, lcd with up to 2 lines of text, 3 lamps, handle) w x h x d, front on +z. */
export function makePanel(w: number, h: number, d: number, lines: [string, string]): THREE.Group;
/** Row of n motor-control-centre columns, each 0.6 wide, 1.7 tall, 0.5 deep, front on +z, with meter, lamps and handles. */
export function makeMcc(n: number): THREE.Group;
/** Flanged gate valve with a red handwheel on a horizontal pipe of radius r along x; pipe axis at y = 0. */
export function makeValve(r: number): THREE.Group;
/** Same, with an electric actuator (blue box, small handwheel) instead of the handwheel. */
export function makeMotorValve(r: number): THREE.Group;
/** Pipe through the points (smooth), with a flange at each end. */
export function pipeRun(points: Pt[], r: number, color?: number): THREE.Group;
/** Straight pipe elements with mitred corners between points (axis-aligned runs), flanges at the ends. */
export function pipeElbow(points: Pt[], r: number, color?: number): THREE.Group;
/** Handrail along straight points (posts every ~0.6, two rails, height 0.55). */
export function handrail(points: Pt[]): THREE.Group;
/** Grating walkway w x d with a thin frame, top surface on y = 0. */
export function walkway(w: number, d: number): THREE.Group;
/** Open rectangular concrete tank, inside w x d x h, wall t, floor on y = 0; `cut` lists the walls left out to see inside. */
export function rectTank(w: number, d: number, h: number, t: number, cut?: ("+x" | "-x" | "+z" | "-z")[]): THREE.Group;
/** Round concrete tank of inner radius r, height h, wall t; the arc from `cutFrom` to `cutTo` (radians, measured from +z toward +x) is left out. */
export function roundTank(r: number, h: number, t: number, cutFrom?: number, cutTo?: number): THREE.Group;
/** Water body (box or disc), no ink edges, slightly translucent (opacity 0.78), top at y = h. */
export function waterBox(w: number, h: number, d: number, color: number): THREE.Group;
export function waterDisc(r: number, h: number, color: number, cutFrom?: number, cutTo?: number): THREE.Group;
/** White tag plate with black text, about 0.5 x 0.18, facing +z. */
export function tagPlate(text: string): THREE.Mesh;
/** n drops that run along the points in a loop. `update(dt)` moves them; `setRate(0..1)` sets speed (0 hides them). */
export interface Flow { group: THREE.Group; update(dt: number): boolean; setRate(rate: number): void }
export function makeFlow(points: Pt[], color: number, n: number, size?: number): Flow;
/** Bubbles rising inside a box (local coordinates, floor y = 0, height h): `setDensity(0..1)`. */
export interface Bubbles { group: THREE.Group; update(dt: number): boolean; setDensity(d: number): void }
export function makeBubbles(w: number, h: number, d: number, max: number): Bubbles;
/** Parts registry: `reg(id, obj)` adds to the group and remembers it; `highlight(id)` lights one id (null = none). */
export interface Parts { reg<T extends THREE.Object3D>(id: string, o: T): T; highlight(id: string | null): void }
export function partsOf(group: THREE.Group): Parts;
```
`Pt` is the type from `learn/toon`. Drops and bubbles use one InstancedMesh each.

## Scenes: what must be recognisable

- **plant** (B): a block of terrain with, from the back-left (sewer) to the front-right (river): inlet pump house, headworks building with the roof cut away, two round primary tanks, the rectangular reactor with five cells (two without bubbles, three with), blower house, two round final tanks, filter/UV channel, outfall into a river strip along the front edge; on the back side the egg or cylinder digesters (two), gas holder dome, CHP house, sludge building; a substation with two transformers, generator container and control building with a road between. Thick visible pipes between stages, coloured by the stage of water. `runDrop` follows the eight steps of `WATER_ORDER` and calls `onPart` with these ids: lift, headworks, primary, bio, secondary, polish (the last two steps both report `polish`). Anchor ids: lift, headworks, primary, bio, secondary, polish, digester, substation. Extent about w 12, h 9. Build with `withThickMul(1.4, ...)`.
- **lift** (C): a deep wet well cut open on +x/+z, sewer pipe entering at depth, inclined coarse rack, three submersible pumps with guide rails and lifting chain, rising pipes with check and gate valves in a valve chamber, common header leaving at the top, radar level sensor on a bracket, float switch, ventilation duct with fan, walkway with handrail and hatch covers, pump panel outside. The water level follows `level`; duty pumps show a running drop flow, the standby one only when `standby` is 1.
- **headworks** (C): two parallel channels with step screens (cut-open, the moving rake visible), level sensors before/after, wash press with a chute and a red skip, an aerated grit chamber with air pipes and bubbles, travelling bridge, grit classifier with screw, grit blowers, electromagnetic flow meter or Parshall flume. Upstream level rises with `clog`; the rake moves when `rake` is 1.
- **primary** (C): one round tank cut open to show the conical floor, the hopper, the rotating scraper bridge with its drive and walkway, centre well, V-notch weir with launder, scum skimmer and scum box; next to it a part of the second tank (full or empty by `tanks`), and a small pump room with two progressive cavity pumps and a panel.
- **bioreactor** (D): five cells in a row (or folded), front walls cut, two with mixers and no bubbles, three with diffuser grids on the floor (rows of discs on pipes), down-pipes with valves from the air header on top, bubbles by `k3..k5`, internal recycle pump and pipe back to the first cell, oxygen probe on a swing arm with its transmitter, walkways with handrails.
- **blowers** (D): a blower room with two walls and no roof: three turbo blowers, outlet pipes with check valve, butterfly valve and silencer into a header with pressure transmitter, three motorised air valves leaving the room, VFD cabinets, intake filter/louvre in the wall, room fan, PLC panel, cable tray overhead. Fans or drops show air; their speed follows `speed`.
- **secondary** (D): a round tank cut open: centre feed column with flocculation well, rotating scraper, sludge blanket as a SLUDGE disc whose height follows `slr`, clear layer above, weir and launder, sludge pipe to a pump station with three return pumps and one small waste pump with a flow meter; the return drops' speed follows `ras`.
- **polishing** (E): a concrete channel: disc filter (5-6 big discs on a shaft, half submerged, drive, spray bar, backwash pump), then a UV channel with three banks of lamp modules hung in it (lamp rods glow CLEAR/white when lit by `banks`), ballast cabinets, level weir, instruments, outfall pipe with flow meter into a river edge.
- **sludge** (E): drum thickener, digester cut open (sludge inside, draft tube or mixing pipe, heating jacket pipes, gas dome with relief valve and flame trap), heat exchanger and pumps, double-membrane gas holder dome (height by `gas`), CHP engine with generator in an open container, flare with a flame, centrifuge with bowl housing and conveyor to a skip.
- **reuse** (E): skid-mounted: MF rack of vertical modules, break tank, high-pressure pump with VFD panel, RO rack of 3 x 4 white horizontal vessels with manifolds, concentrate line with valve, UV/AOP stainless reactor with dosing tank, product tank with sampling panel; drop flows permeate (CLEAR) and concentrate (SETTLED) split by `recovery`.

## Core (coder A)

- `index.html`: the same structure and ids as `learn/index.html` (header text "Learn Water" / "Clean · Reuse · Return", title "Learn Water", tabs data-tab `overview`, `parts`, `power`, `control`), stylesheet `./style.css`, script `./main.ts`, same credit line.
- `style.css`: `@import "../learn/style.css";` then only what is new: source chips (small mono text), the hazardous-area box (use the `.warn` look), power rows (tag, name, units × kW, drive, criticality badge A/B/C, basis), loop rows with a mono tag.
- `main.ts`: adapted from `learn/main.ts` (camera, lights, traces, fit, callouts, drag, zoom, resize, stack mode, `window.__learnReady = true`), but with a table `SCENES: Record<SceneId, () => WwScene>` created on demand, one `current` scene visible, `ground.position.y = scene.groundY`. `?lesson=n` in the URL. The tabs `parts`, `power` and `control` light a part when a row is clicked. Callouts come from `lesson.parts`. Reuse from `learn/ui.ts` whatever is exported and fits without changes (`icon` does not know the new icons: write your own icon table in `wastewater/ui.ts`, and note that `buildLessonList`, `createCallouts` and `hydrateIcons` of `learn/ui.ts` use its private table, so write local versions where an icon would be missing; `placeCallouts`, `markCurrentLesson` can be imported).
- Progress bar: label "Wastewater", 12 segments.
- Lesson list thumbnails from `wastewater/thumbs.ts`: `export const THUMB_MAKERS: readonly (() => THREE.Group)[]` (12 makers, B writes them; lessons 11 and 12 show an MCC and a panel).
- `ui.ts` simulators, one per lesson, with the `learn/style.css` classes (`.sl`, `.outs`, `.warn`, `.okline`, `.curve`, `.act`), each control named and each output with `data-out`:
  1. order: 8 cards from `WATER_ORDER` and `STEP_LABELS`, up/down, Check, Run (`runDrop`).
  2. lift: slider `inflow` 0-3000 step 50 (default 770), checkbox `failed` "Pump A out of service"; outs `running`, `hz`, `power`, `kwhm3`; warn when overflow > 0.
  3. screen: sliders `flow` 200-2500 (1250), `clog` 0-85 % (20); outs `dp` mm, `rake` (Standby / Running at >= 150); warn at >= 300.
  4. settling: slider `flow` 10,000-60,000 m³/day step 500 (18,446 default: use step 1 or a matching step), select `tanks` 2/1; outs `sor`, `limit` (41 up to 18,446 m³/day, else 81, with the label), `verdict`; warn when above.
  5. aeration: sliders `k3`,`k4`,`k5` 0-240 per day (240, 240, 84); outs `kwhd`, `kw`, `kwhm3` (per 18,446 m³), `pumps` (388 kWh/day fixed recycle energy at the benchmark flows, from `recyclePumpKWhd`); a Reset that shows the benchmark numbers; okline "BSM1 open loop: 3,341 kWh/day" when within 1.
  6. doloop: slider `load` 50-300 % (150), checkbox `auto` (on); a run button that draws the two traces (DO and kLa) as SVG curves, outs `doEnd`, `kw`, warn when kLa hits 240 ("Blowers at their limit").
  7. ras: sliders `mlss` 2000-6000 g/m³ (3270), `ras` 25-150 % (100); outs `xr`, `factor`, `slr`, `pumpkw`; warn when slr > 171.
  8. uv: sliders `flow` 200-2500 (770), `uvt` 45-75 % (65); outs `dose` (per bank), `banks`, `kw`; warn when banks > 3 ("Not enough banks").
  9. biogas: slider `solids` 1000-6000 (4000); outs `gas`, `kwhel`, `kw`, `share` (kWhEl / 3341 of the aeration, %).
  10. ro: sliders `recovery` 50-90 % (80), `pressure` 6-20 bar (12), `tds` 500-2000 (1000); outs `permeate`, `conc`, `osmotic`, `sec`; warn when pressure - osmotic < 2 bar.
  Every simulator has a Reset and calls `scene.set(...)` with the keys of the spec, normalised there where needed. Short notes "assumed" under the outputs where the spec says assumed.
- Panel text shows sources as small chips (`W1`, `calc`, `assumed`) with a `title` giving the source's short name.
- Power tab: zone box first, then one `.partrow`-like button per load, then a line with the sum of duty kW of the lesson (units "2+1" counts 2; negative kW is a source and is not summed).
- `sim/*.ts` exactly as in the spec, names included.
