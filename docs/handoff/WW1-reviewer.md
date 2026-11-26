# WW1: reviewer brief (planner, 25-11-2026)

Read-only review of `/wastewater/`. Return a verdict (ACCEPTAT / RESPINS) with numbered findings (blocking / not blocking); the planner transcribes it in full.

Read: `docs/wastewater/spec.md`, `docs/handoff/WW1-coder.md`, the reports `WW1-coder-{A,B,C,D,E}-raport.md`, `WW1-tester.md`, `WW1-tester-raport.md`, then `wastewater/**` and `tests/wastewater/**`. The config edits: `vite.config.ts`, `vitest.config.ts`, `tsconfig.json`.

Planner results: typecheck clean; `tests/wastewater` 136 passed; all 10 lessons load in headless Chrome without console errors. After the coders the planner made small fixes: scene extents, smaller drops in blowers/secondary, the clear layer on top of the sludge blanket in secondary.ts, `quiet` on two parts of lesson 1, slider steps and the mlss maximum 6000.

Check:
1. Coders: code beyond the brief, dead code, wrong formulas against the spec, per-frame geometry, leaks when switching lessons, `highlight`/anchor ids missing against content.ts, a simulator that does not call `set` with the spec's keys, anything edited under `learn/`.
2. Tester: redundant tests, tests that pass regardless of the code.
3. Content (`wastewater/content.ts`, written by the planner): claims a wastewater or electrical engineer would call wrong, sources that do not support the claim (the local copies are in `data/refs/wastewater/*.txt`), numbers that disagree with each other. This matters most: Lucian shows it at an interview for lead electrical engineer.
