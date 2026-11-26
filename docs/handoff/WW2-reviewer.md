# WW2: reviewer brief (planner, 25-11-2026)

Read-only review of lessons 11 and 12 of `/wastewater/`. Return a verdict (ACCEPTAT / RESPINS) with numbered findings (blocking / not blocking); the planner transcribes it in full.

Read: `docs/wastewater/spec.md` section "Step 2", `docs/handoff/WW2-coder.md`, reports `WW2-coder-{F,G,H}-raport.md`, `WW2-tester.md`, `WW2-tester-raport.md`; code `wastewater/power.ts`, `wastewater/sim/supply.ts`, `wastewater/drawings/*.ts`, `wastewater/scenes/electrical.ts`, `control.ts`, the WW2 parts of `wastewater/ui.ts`, `main.ts`, `style.css`, lessons 11-12 in `wastewater/content.ts`; tests `tests/wastewater/supply.test.ts`, `drawings.test.ts`, `basis.test.ts`, `content.test.ts`.

Planner results: typecheck clean; `tests/wastewater` 276 passed; screenshots `shots/ww-dwg-*.png`, `shots/ww-11.png`, `ww-12.png`, `ww-11-3d.png`, `ww-12-3d.png`, `ww-11-power.png`, `ww-12-big.png` (you can open them). Planner changes after the coders: `tripLossOfMains` (the CHP trips when bus B is not fed by a transformer), both MV cubicles with 50/51 and metering, an arrester on both feeders, the blow-off valve moved before the check valve of one blower, the safety line to all six field boxes, callout area under the view switch, bus bars repainted with the wires.

Check, most important first:
1. Electrical engineering (Lucian shows this at an interview for lead electrical engineer): interlock logic in `canClose`, transfer and generator sequence in EVENTS and GEN_STEPS, CHP and loss of mains, single line (symbols, protection, feeders, redundancy split), P&ID loops, network. Name anything a senior electrical or I&C engineer would call wrong, not merely missing.
2. Numbers that disagree between `power.ts`, `content.ts`, the drawings and the simulator.
3. Code beyond the brief, bugs (timers left running when the lesson changes, highlight left over, pane state), and tests that are redundant or pass regardless.
When you claim that a source says something, quote the file and line from `data/refs/wastewater/*.txt`, and check neighbouring paragraphs first.
