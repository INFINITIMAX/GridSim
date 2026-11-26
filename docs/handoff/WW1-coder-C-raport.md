# WW1 coder C report: lift, headworks, primary

Written (nothing run; kit.ts did not exist yet, I used the signatures of the brief exactly):

- `wastewater/scenes/lift.ts` (`createLift`): wet well cut +x/+z, valve chamber, manhole and sewer pipe, inclined rack, 3 submersible pumps with chains and tag plates, risers with check valve (local helper) and motor gate valve, header, walkway and handrail, radar and float switch on a bracket, vent duct and fan housing, MCC and panel. Anchors: rack, well, pumps, level, valves, mcc. `set`: running, standby, level, overflow.
- `wastewater/scenes/headworks.ts` (`createHeadworks`): two screen channels in one tank with a divider, stepped upstream/downstream water, 2 inclined screens with travelling rake and gearmotor, level sensors, chutes, hopper, wash press, red skip, aerated grit chamber with travelling bridge, air pipe and bubbles, classifier with skip, 2 blowers, Parshall flume. Anchors: screens, dp, press, grit, gritair, flow. `set`: clog, rake.
- `wastewater/scenes/primary.ts` (`createPrimary`): round tank cut open (cone fill via LatheGeometry), cut centre well, rotating scraper bridge (walkway, drive, 2 blades), skimmer, scum box, V-notch weir plate (own sawtooth strip) with launder and outlet, second tank (water hidden when `tanks` = 1), pump room with 2 progressive cavity pumps, panel. Anchors: well, scraper, weir, scum, hopper, pump. `set`: tanks.

Decisions not in the task:
- lift `standby` = 1 means pump A (index 0) stops and pump C (index 2) takes its flow; pump B always second duty. `overflow` shows a drop flow over the open +x side (a `spill` Flow).
- Headworks `update` and primary `update` always return true (flows and bridge always move).
- Local helpers per file (checkValve, makeScreen, chute, makeScrew, makeSkip, makeBasin, weirPlate, arc, makePcPump): no kit additions.
- No `tagPlate` text beyond P-101A/B/C, LT-101, FN-101 in lift; none in the others.

Not done / doubts (planner to check on first render):
- I assumed `rectTank`/`roundTank` floor thickness = t (floor top at base + t) and `h` = wall height above the floor. If the kit differs, water, pumps and fills sit off by about t.
- I assumed kit makers (valve, motor, blower, instrument, subpump) are centred on x,z = 0 with the base at y = 0, and `makeMotor` origin at its body centre. Valve lengths (~0.4-0.5) and pump sizes were guessed; spacing in the chamber (x -3.85 / -4.5) may need tuning.
- Layout was done on paper only: check overlaps and occlusion from the default camera (walls hiding rear channel, press chutes crossing front screen, tank 2 at back-left, scene width about 11, `extent` and `target` are guesses).
- `makeFlow` drops inside opaque pipes are assumed visible (depthTest off like in `learn/plant.ts`).
- Part counts per scene not measured; headworks is probably the heaviest (about 150 kit-level objects).
- Run: `tsc --noEmit` (strict, `noUncheckedIndexedAccess`) once kit.ts and types.ts exist; screenshots of `?lesson=2,3,4`.
- Tester: set() keys and the anchors/part ids per scene could be tested (anchor keys equal the `part` ids of lessons 2-4 in content.ts).
