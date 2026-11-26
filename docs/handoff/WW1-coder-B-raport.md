# WW1 coder B report (kit, plant scene, thumbs)

Files: `wastewater/kit.ts`, `wastewater/scenes/plant.ts`, `wastewater/thumbs.ts`. Nothing run, nothing tested.

## kit.ts
All signatures of the brief, unchanged. Extra exports: none beyond the contract (`W`, makers, `Flow`, `Bubbles`, `Parts`, `partsOf`).

Decisions the brief left open (C, D, E must know):
- `rectTank` / `roundTank`: the floor slab lies BELOW y = 0 (y from -t to 0); the inside floor top is y = 0 and the walls rise from 0 to h. Equipment and `waterBox/waterDisc` placed at y = 0 stand on the floor.
- `roundTank` / `waterDisc` cut: the arc from `cutFrom` to `cutTo` is removed, angles from +z toward +x (a quarter facing the camera is about 0.2 to 1.4). The cut water disc has closed side faces.
- `makePump`, `makeSubPump`, `makeBlower`, `makeGearmotor` are built at s = 1 inside a scaled sub-group. `makeSubPump` rails are not scaled: `rail` is an absolute height (rails at z = +-0.2 s, x = 0).
- `makeMixer`: prop at the -x end, mast at (0.12 s, -0.3 s) behind the body; mixer base on y = 0 so it stands on the tank floor.
- `pipeElbow` corners are a sphere of the pipe radius at each interior point (not a real mitre).
- `makeFlow` drops use `depthTest: false` (visible through walls, like the Pelton drop); they start hidden until `setRate(>0)`. `makeBubbles` starts hidden (count 0) until `setDensity(>0)`; its bubbles are not Lambert so `setGlow` does not affect them.
- `makeValve` / `makeMotorValve`: total length 5 r along x, flanges at x = +-r, no end flanges (pipeRun/pipeElbow flanges meet it).
- `makeMcc` columns centred on x; `makePanel` has a 0.06 plinth inside the total h.
- `walkway` uses a canvas grating texture (one per call).

## plant.ts
- `PlantScene extends WwScene`, `createPlant`, `withThickMul(1.4, ...)`, `groundY = -0.5` (terrain bottom), `extent {12.5, 9}`, `set()` is a no-op.
- Anchors: lift, headworks, primary, bio, secondary, polish, digester, substation. Part ids registered: the same eight (blower house under `bio`, sludge building, gas holder and CHP under `digester`).
- `runDrop` calls `onPart` EIGHT times, in the order of WATER_ORDER: lift, headworks (screens), headworks (grit), primary, bio, secondary, polish (filter), polish (uv). Coder A should map by call index if it needs the step, not by id. `onDone` after a 0.9 s hold at the river. `stopDrop` as in the Pelton plant.
- `update` always returns true (scraper bridges turn and cell 3-5 bubbles rise all the time).
- Layout: sewer pipe on the left edge (x -5.4), train along +x, river strip at the front (z about 2.95), sludge/gas/CHP at the back (z -2.6), substation back-right with a road between the transformers and the generator/control building.

## thumbs.ts
`THUMB_MAKERS: readonly (() => THREE.Group)[]`, 12 makers: plant, pump, screen, primary, bioreactor, blower, secondary, UV, digester + gas holder, RO vessels, MCC (3), panel.

## To check (planner)
- `npx tsc --noEmit` (strict, `noUncheckedIndexedAccess`); `plant.ts` imports `./types` from coder A.
- Look at `/wastewater/?lesson=1` and the thumbnails: sizes, the camera fit (extent), outline thickness, cut tank arcs facing the camera, drops hidden behind pipes.
- Not tested; the tester may check pure parts only (`partsOf`, `makeFlow.setRate`, `makeBubbles.setDensity` need a canvas only for textures, so `makeFlow`/`makeBubbles`/`partsOf` are testable under jsdom/node without WebGL).
- Plant part count was not counted; pipes use tube/segments so draw calls may be high.
