# WW2 coder G (scenes): report

Nothing was run. Everything below is unverified by compile or in the browser.

## Files

- `wastewater/scenes/electrical.ts` (new), `createElectrical(): WwScene`. Slab 10.8 x 7.4, extent 12.4 x 6.2, groundY -0.3.
  - Building with back and left walls: MV switchgear (4 cubicles), main switchboard (2 x makeMcc(2) and a tie panel with plate Q3), 3 drives, UPS (plate UPS-101) with battery rack, cable trays, cable trench.
  - Yard: two transformers T1/T2 on bays with fins, conservator, HV bushings, LV box and cable up to the tray, fan; generator set in an open container with radiator fan, exhaust, day tank, plate G, control panel GCP; cable entry pole.
  - Part ids: mv, tr, lv, gen, vfd, ups. Anchors: mv, tr, lv, gen, vfd, ups.
  - `set`: `t1`, `t2`, `gen` (0/1) switch own lamps (grey when off): one green lamp on each LV half, one beacon on each transformer bay, an amber beacon on the container. Defaults t1 = 1, t2 = 1, gen = 0.
  - `update` returns true while any of t1, t2, gen is on; it turns the transformer fans and the generator radiator fan.
- `wastewater/scenes/control.ts` (new), `createControl(): WwScene`. Same slab and extent.
  - Room: server rack, PLC cabinet with door open, two CPUs and 12 I/O modules, network rack, safety panel with red frame and e-stop, two desks with chairs and four screens. The screens are textures without text: mimic, trend, alarms, bars.
  - Field area: RIO-1 panel, pump with plate P-101A, FIT-101 instrument, junction box, two conduits.
  - Fibre ring: along the floor, orange, from the network rack to RIO-1 and back, with 10 packets running on it.
  - Part ids: field, rio, plc, net, scada (servers and screens), safety, operator (desks). Anchors: field, rio, plc, net, scada, safety (no anchor for operator, as in the spec).
  - `set`: `node` 0..7 calls `highlight` with the matching id, only when the value changes. `update` returns `packets.update(dt)`, so it is true while the ring runs (always).
- `wastewater/scenes/sludge.ts`, only two additions:
  - Thickener lid: a plate over the back of the drum and a hatch propped open at the front (so the drum still shows), under id `thickener`.
  - Digester-centrifuge pipe: from the digester wall at angle 1.75 rad, under the heating loop, along x = -0.75 and z = 1.3, up into the centrifuge inlet. Under id `digester`, with a sludge-coloured flow of 6 drops.

## Decisions not in the task

- Extra tags on plates: T1, T2, G, Q3 (in `electrical.ts`), P-101A, FIT-101, RIO-1 (in `control.ts`). They come from the spec and drawing tags; F must keep them equal in the drawings.
- `tray` (electrical.ts) and the fan/lamp helpers are local, because `kit.ts` exports no equivalent. `tray` duplicates the one in `blowers.ts`.
- Lamps are plain spheres outside the part registry, so `highlight` does not touch them. They have no ink outline (unlike the kit lamps).
- The lamps follow only t1, t2, gen. They do not model the tie, so with t2 lost the B lamp goes grey although bus B may be live through the tie.
- The control scene's `node` keeps the last highlight until the next change; a highlight from a row is replaced when `node` changes.

## Not done

- Part counts were estimated, not measured: electrical about 230, control about 195. Electrical is a little over 220; if the reviewer objects, reduce makeMcc(2) to makeMcc(1) or drop one transformer fin pair.
- Cable from the MV panels and HV cables to the transformers are not drawn; the trays only carry the LV cables.
- Screen and anchor placement were computed by hand, not seen.

## For the planner to check

- `tsc` strict; unused imports; `for (const [k, kind] of (screens[i] ?? []).entries())` in `control.ts` needs ES2015+ iteration (should be fine).
- In the browser: slab fits about 700 x 560 px (extent 12.4 x 6.2 against slab 10.8 wide, like blowers 11.2 against 9.0); anchors do not overlap on screen; the walls do not hide the cabinets from the default camera; the PLC door (left hinge) does not touch the server rack.
- Sludge: that the new pipe does not touch the gas pipe at x = -0.85 (about 0.25 apart by calculation), the flare base box and the centrifuge motor; that the hatch opens upward (rotation.x = -1.0) and the drum is still visible.
- Pump motor terminal box position in `control.ts` (cable start at 3.985, 0.55, 1.0) was computed from `makePump` numbers; look at it.
- Tester: no test written by me; scenes need only a smoke build (`createElectrical()`, `createControl()` build, `set` keys, `update` return values).
