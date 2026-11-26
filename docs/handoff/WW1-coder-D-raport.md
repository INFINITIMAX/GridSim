# WW1 coder D: raport

Files created (nothing else touched): `wastewater/scenes/bioreactor.ts`, `blowers.ts`, `secondary.ts`. Nothing was run.

## What each scene has
- **bioreactor** (`createBioreactor`): 5 cells in a row (rectTank cut "+z", dividers, MIXED water per cell; ids anoxic/aerated), 2 mixers with tag plates (prop spins), 3 diffuser grids (3 pipes x 4 discs) + bubbles, air header behind the back wall with down-pipes and valves, walkway + handrail, O2 probe on a swing arm + AIT-501 transmitter, recycle: sub pump in cell 5, pipe over the front back to cell 1, valve, supports, drop flow. `set`: k3, k4, k5 -> bubble density (default 1, 1, 0.35).
- **blowers** (`createBlowers`): slab + back and left walls, 3 blowers with riser (silencer, check valve, butterfly, local helpers), header + PIT-501, 3 branches with motor valves leaving at +z, 3 VFD panels on the left wall, PLC on the back wall, 2 cable trays, louvre + wall fan (ids filter), air drops. `set`: speed (drops, fan), running (blower i runs if i < running).
- **secondary** (`createSecondary`): roundTank r 3.6 cut 0..pi/2, clear disc + blanket disc (height 0.25..0.95 by `slr`, scaled in y), launder + weir + effluent pipe, feed pipe/column/flocculation well, fixed walkway to the wall with handrails, gearmotor, rotating 2-arm scraper, sludge line to pump station (3 makePump(0.62) + 1 makePump(0.45)), valves, tags, panel, flow meter + FIT-602, drops. `set`: ras (drop speed), slr (blanket).

## Decisions not in the brief
- Assumed kit geometry: tanks and water bodies have their floor / base at y = 0 (rectTank, roundTank, waterBox, waterDisc), and `makeSubPump`'s discharge is reached by my own pipe at z = pump z + 0.3 (guess). Check against the final `kit.ts`.
- `makePump(s)` discharge x = -0.45 s and axis y = 0.42 s are used literally for pipes.
- Wedge cut for the round tank is 0..pi/2 (exactly the +x/+z quadrant) with no negative angles.
- Local helpers in files (no kit change): silencer, checkValve, butterfly, tray, wallFan (blowers); arcWall, arcRing, flowMeter (secondary); diffuserGrid (bioreactor).
- Drop sizes are slightly larger than the pipe radius so they show on the opaque pipes.
- `update` returns true always in bioreactor and secondary (mixers/scraper always move); blowers returns true only while fan or drops move.

## Not done / doubts
- No tags on blower air valves, no scum skimmer in secondary (not in the brief's list).
- Part counts not measured; the diffuser grids (36 discs) and blowers should be checked against 110-220.
- Plan for the planner to check: `kit.ts` exports exactly the contract names (`W`, `partsOf`, `makeFlow`, `Flow`, ...) and `pipeElbow` colour default; visual overlaps (valve rotation on vertical pipes, downpipes vs handrail in bioreactor, recycle pipe in front of the open cells, fan vs tray B in blowers); the screenshots for each scene; `npx tsc --noEmit` once kit.ts and types.ts exist.
- The tester should cover: `set` with missing keys, anchors containing every part id of lessons 5, 6, 7.
