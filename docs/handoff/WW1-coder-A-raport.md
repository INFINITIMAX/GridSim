# WW1 coder A (core): report (25-11-2026)

Nothing was run. All of it is unchecked.

## Files

Created:
- `wastewater/index.html`: same structure and ids as `learn/index.html`; "Learn Water", "Clean · Reuse · Return", tabs overview/parts/power/control.
- `wastewater/style.css`: `@import "../learn/style.css"` plus source chips (`.srcs`, `.src`), zone box (`.zone`), rows with a mono tag (`.tag`, `.pw`), criticality badge (`.crit-A/B/C`), `.sum`, `.partrow.act`, second trace of the DO graph (`.line2`, `text.k`).
- `wastewater/main.ts`: adapted from `learn/main.ts`. `SCENES: Record<SceneId, () => WwScene>`, built on demand and cached in a Map; only one group is visible; `ground.position.y = scene.groundY`; `?lesson=n`; progress label "Wastewater"; thumbs from `THUMB_MAKERS` (`./thumbs`). Imports `placeCallouts`, `markCurrentLesson`, types `Area`, `CalloutItem` from `learn/ui`. `plantScene` is kept in a variable (set by the `plant` factory) for `runDrop`/`stopDrop`.
- `wastewater/ui.ts`: own icon table (all icons used in `content.ts` plus UI icons; every file checked to exist in `@phosphor-icons/core`), `renderProgress`, `buildLessonList`, `createCallouts` (from `lesson.parts`), `hydrateIcons`, `renderPanel` (4 tabs), `setActiveStep`, `mountSim`. Source chips with `title`. Power tab: zone box, one button per load, duty sum (units "2+1" counts 2, kW <= 0 not summed). Rows of Parts/Power/Control light a part on click. Ten simulators on one small `build()` helper (sliders, checkbox/select, outputs with `data-out`, Reset restores all controls from their HTML defaults).
- `wastewater/sim/`: `order.ts`, `lift.ts`, `screen.ts`, `settling.ts`, `aeration.ts`, `doloop.ts`, `ras.ts`, `uv.ts`, `biogas.ts`, `ro.ts`, names as in the spec.
- `wastewater/scenes/types.ts`: `WwScene` as in the spec.

Edited: `vite.config.ts` (input `wastewater`), `vitest.config.ts` (include `tests/wastewater/**/*.test.ts`), `tsconfig.json` (include `wastewater`).

## Decisions not in the brief

- `uv.ts` also exports `avgIntensity(uvt)` (the spec checks Iavg 4.10) and the constants `BANKS`, `BANK_M3`, `BANK_KW`, `TARGET_MJ`. `uvt` is a fraction 0..1 in the sim, the slider is in %.
- `ras.ts` returns `{ qr, xr, factor, slr, pumpKW }`; `ro.ts` returns `{ permeate, concentrate, concTds, osmotic, drive, sec, pumpKW }`; `biogas.ts` returns `{ vsd, gas, ch4, kWhChem, kWhEl, kWhHeat, kWel }`; `doTrace` returns `DoSample[]` of `{ c, kla }` (the spec's `{ c, kla }`).
- `doloop.ts`: the integral is in days (Ti = 0.002 d), Euler with 1 s step; the anti-windup test uses the unclamped u before the integral update. Sample 0 is at t = 0, sample 180 at t = 3 h.
- Scene `set` keys I chose the normalisation for: lift `level` = 1 on overflow, else 0.2 + 0.6 pumped/2500; doloop sets `speed` = final kLa / 240 and `running` = 2 (not animated along the trace); ras sets `ras` = ras/150 and `slr` = min(1, slr/171); biogas `gas` = gas / gas(6000); aeration `k3..k5` = kLa/240; uv `banks` = min(needed, 3); screen `clog` 0..0.85, `rake` 0/1; settling `tanks` 1|2; ro `recovery` 0..1.
- Settling limit label: "41 (average flow)" up to and including 18,446 m³/day, else "81 (peak flow)".
- DO graph: Run draws both finished curves at once (no animation); any change of a control clears them.
- Lesson 1 order uses a fixed shuffle `[5,2,7,0,4,1,6,3]`; during Run the matching row on the Parts tab gets `.act`.
- Static simulator notes (`.formula` lines) say what is assumed.

## Not done / doubts

- Slider ranges from the brief mean the warning of lesson 7 (slr > 171) can never show: the maximum is 5000 g/m³ at 150 % return, slr = 153.7. Spec/brief unchanged; planner may want a higher mlss or ras max.
- `learn/ui.ts` is imported for `placeCallouts` and `markCurrentLesson`, which pulls the learn sim modules into the wastewater bundle (harmless, no extra code written).
- I did not look at the screenshots; styling follows the existing classes.
- `main.ts` imports scene files and `thumbs.ts` that other coders write; typecheck fails until all five exist.

## For the planner to run

`npm run typecheck`, then the sim checks of the spec (tester): pumpPowerKW(1250) = 41.92; screenLossMm(1250, 0) = 18.3, (1250, 0.6) = 146.3; overflowRate 24.26 / 78.92 / 157.8; aerationKWhd([0,0,240,240,84]) = 3341.4; recyclePumpKWhd(55338,18446,385) = 388.17; doTrace cases of the spec (check the PI loop really settles: damping about 0.5, time constant about 10 min by hand calculation); rasState(3269.84, 1) factor 1.9554; uv checks; biogas(4000); roState(100, 0.8, 12, 1000). Open `/wastewater/?lesson=n` for n = 1..10 once the scenes exist.
