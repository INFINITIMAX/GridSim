# WW1 coder E: report (polishing, sludge, reuse)

## Files created
- `wastewater/scenes/polishing.ts` (`createPolishing`): disc filter (6 discs, rotating drum, motor on plinth, spray bar, backwash pump P-702A), UV channel with weir, 3 lamp banks (rods light by `set({banks})`, rounded), 3 ballast cabinets with cables, 3 instruments, outfall pipe + flow meter + drop into a river strip, walkway + handrail. Anchors: filter, backwash, uv, ballast, sensors, outfall.
- `wastewater/scenes/sludge.ts` (`createSludge`): drum thickener + polymer tank + pump P-901, digester cut open (sludge disc, draft tube with turning mixer, red heating coil, dome with gearmotor, PSV), heating loop (P-902, heat exchanger, pipes), gas pipe with flame trap, double-membrane holder (inner membrane scaled by `gas`: 0.25..1), CHP container (engine, generator, exhaust, panel), flare (flame flickers; full size when gas > 0.9, pilot otherwise), centrifuge + inclined conveyor + red skip. Anchors: thickener, digester, holder, chp, flare, centrifuge.
- `wastewater/scenes/reuse.ts` (`createReuse`): MF rack (8 vertical modules, headers) + pump P-A01, break tank, HP pump P-A02 + VFD, RO rack 3 tiers x 4 vessels with feed/permeate/concentrate headers, concentrate line with motorised valve, UV/AOP reactor, dosing tank in a bund, product tank + sampling panel. Permeate drops rate = `recovery`, concentrate drops rate = 1 - `recovery`. Anchors: mf, hp, ro, conc, aop, tank.

All three: `withThickMul(1.4, build)`, `groundY: 0`, slab top at y = 0.3 (deck group offset), `update` always returns true (drums, drops, flame always move), `highlight` through `partsOf`.

## Decisions not in the brief
- Station pipes use `C.pipe`; stage colour only on the pipes of reuse (CLEAR permeate, SETTLED concentrate) and GAS on gas pipes.
- Sludge `set` initial `gas` 0.5, reuse `recovery` 0.8, polishing `banks` 2 (initial state before the page calls set).
- Slab sizes: polishing 10.9 x 5.3 (off-centre, x -5.9..5.0, because the filter drive sits on the left), sludge 11 x 6.9, reuse 11.2 x 6.4. `extent` 11.5 x 5.5 / 11.5 x 6.5 / 11.5 x 5.2, to be tuned in the browser.
- Lamp `light()` also writes `userData.baseEmissive` so `setGlow` restores the right state.

## Not done
- Sludge: no pipe from the digester to the centrifuge (too far across the layout); no drum thickener lid.
- Reuse: no permeate stubs on the individual vessel caps (headers sit beside the caps).
- Polishing: no tag plate on the flow meter.

## Guesses on kit that the planner must check against B's kit.ts
- `makePump(s)`: I assumed discharge at x = -0.45 s from the pump origin, with the discharge flange about y = 0.45..0.6 (pipes start inside the body at y 0.45..0.5); suction axis at y = 0.42 s. `ry = PI` flips it (suction to +x), `ry = -PI/2` makes suction face -z.
- `makeMotor(r, len)`: assumed centred on x, rotated by PI so the shaft points +x. Axis y = base + r + 0.12 (plinth heights computed from it).
- `makeMotorValve(r)`: assumed about 0.5 long along x; rotated PI/2 to lie along z, gap left in the pipe z 1.05..1.55.
- `rectTank` floor thickness: water boxes start at y = 0 and are 0.04 smaller than the inner size.
- `makeFlow` with a polyline of non-smooth points (axis-aligned corners) and 3 to 6 drops; `Parts.highlight` is called as a closure, not detached.
- `roundTank` cut from 0.2 to 1.5 rad (window faces +x/+z); `waterDisc` with the same cut.

## To verify (planner)
- `tsc --noEmit` (strict): `state.banks ?? 0` etc. rely on `noUncheckedIndexedAccess`; no `any`.
- Screenshots of lessons 8, 9, 10: overlaps (sludge: pipe at x = -0.85 beside the digester, flare line, thickener area crowded; reuse: right-hand pipe at x = 5.38 near the slab edge), camera fit of `extent`, hull thickness of the thin plates.
- Parts count is probably above 220 in reuse (about 90 box/cyl groups plus 36 vessel parts) and sludge; if the frame time suffers, drop the MF modules to one row.
