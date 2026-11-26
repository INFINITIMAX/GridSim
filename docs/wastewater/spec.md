# Wastewater plant: spec (planner, 25-11-2026)

Approved by Lucian 25-11-2026 (deep-opinion prompt, plus: keep the visual style, palette and level of detail of `/learn/` as far as possible).
Page `/wastewater/`, English, desktop first (the stack layout under 1100 px comes from `learn/style.css`). Branch `wastewater`, local only: no push.

## Scope of step 1

12 lessons in the list. 1-10 are built now (the water's path, the sludge line, potable reuse). 11 "Power supply" (load list, single line) and 12 "Automation" (P&ID, PLC/SCADA): step 2, see the end.
Four tabs per lesson: Overview, Parts, Power, Control. One simulator per lesson.
Conceptual design for learning, not an execution project. The discharge is to a river; drinking water is only the optional branch of lesson 10.

## Sources

| Code | Source | Local copy (data/refs/wastewater, gitignored) |
|---|---|---|
| W1 | Alex et al., *Benchmark Simulation Model no. 1 (BSM1)*, Lund, LTH-IEA-7229 (2008), https://www2.iea.lth.se/publications/Reports/LTH-IEA-7229.pdf | bsm1.pdf |
| W2 | *Recommended Standards for Wastewater Facilities* (Ten States Standards), 2014, https://dam.assets.ohio.gov/image/upload/epa.ohio.gov/Portals/35/pti/10wastewaterstandards-2014.pdf | tss.pdf |
| W3 | MPCA, *Reliability for activated sludge and fixed film reactor facilities*, wq-wwtp5-66 (2017), https://www.pca.state.mn.us/sites/default/files/wq-wwtp5-66.pdf | mpca.txt |
| W4 | Directive (EU) 2024/3019, Annex I (PE-CONS 85/24), https://data.consilium.europa.eu/doc/document/PE-85-2024-INIT/en/pdf | uwwtd.pdf |
| W5 | Tugyi, *Hazardous area classification for wastewater treatment plants using by decree and standard*, Univ. Miskolc, https://ojs.uni-miskolc.hu/index.php/multi/article/download/2323/2003/11206 | miskolc.pdf |
| W6 | US DOE, *Wastewater Treatment Data Guide* (2017), https://www.energy.gov/sites/prod/files/2017/12/f46/WastewaterTreatmentDataGuide_FINAL%20120617.pdf | doe-wwtp.pdf |
| W7 | EPA, *Primer for Municipal Wastewater Treatment Systems*, 832-R-04-001, https://19january2021snapshot.epa.gov/sites/static/files/2015-09/documents/primer.pdf | primer.pdf |
| W8 | TU Delft OCW, *Urban Sewage Treatment*, screens (head loss, C = 0.7 clean), https://ocw.tudelft.nl/course-lectures/2-elaboration-question-1/ | search extract only |
| W9 | Univ. of Maryland Extension, *Anaerobic Digestion Products* (12-18 ft3 biogas per lb VS destroyed, about 60 % methane) | search extract only |
| W10 | Texas TCEQ, chapter 217 subchapter L draft (30 mJ/cm2 for activated sludge effluent) | search extract only |
| W11 | EPA, *Potable Reuse Compendium* (2017): MF + RO + UV/AOP; train electricity 0.23-2.0 kWh/m3 from RSC paper D1EW00017A | search extract only |

Three more tags are used on screen: `std` = a named standard whose text was not read here; `calc` = calculated here from sourced numbers; `assumed` = a typical value chosen for the concept, to be replaced by vendor data.

## Simulators (pure TypeScript in `wastewater/sim/`, no three, no DOM)

Explicit types, rho = 1000, g = 9.81.

1. `order.ts`: `WATER_ORDER = ["lift","screens","grit","primary","bio","secondary","filter","uv"]`, `isCorrectOrder(ids)`.
2. `lift.ts`: `PUMP_M3H = 1250`, `HEAD_M = 8`, `EFF = 0.65`.
   - `pumpPowerKW(qM3h)` = 9.81 (q/3600) 8 / 0.65.
   - `liftState(inflowM3h, failed: boolean)` returns `{ running, standbyUsed, capacityM3h, overflowM3h, powerKW, perPumpHz }`. Three pumps installed, at most 2 run. `running` = 0 if inflow = 0, else min(2, ceil(inflow/1250)). `standbyUsed` = failed and running > 0 (pump A is out, C replaces it). `capacityM3h` = running 1250. `overflowM3h` = max(0, inflow - 2500). pumped = min(inflow, 2500). `powerKW` = pumpPowerKW(pumped). `perPumpHz` = running ? 50 pumped/(running 1250) : 0 (simplified: flow proportional to speed).
   - Checks: pumpPowerKW(1250) = 41.92 (tol 0.01); pumpPowerKW(18446/24) = 25.78 (tol 0.01); liftState(2600,false).overflowM3h = 100.
3. `screen.ts`: channel 1.2 m wide, 1.0 m deep, clean open fraction 0.5.
   - `screenLossMm(qM3h, clog 0..0.9)`: v = q/3600/1.2; V = v/(0.5(1-clog)); h = (V^2 - v^2)/(2 x 9.81)/0.7, in mm (W8). `RAKE_START_MM = 150`, `HIGH_ALARM_MM = 300` (assumed).
   - Checks (q = 1250): clog 0 gives 18.3 mm; clog 0.6 gives 146.3 mm (tol 0.2); clog 0.65 is above 150.
4. `settling.ts`: two round tanks, D = 22 m.
   - `overflowRate(qM3d, tanks)` = q/(tanks pi 11^2) in m3/(m2 d). `AVG_LIMIT = 41`, `PEAK_LIMIT = 81` (W2 72.21). `Q_AVG = 18446` (W1), `Q_PEAK = 60000` (W1 fig. 4, storm, read off the chart).
   - Checks: avg with 2 tanks 24.26; peak with 2 tanks 78.92 (below 81); peak with 1 tank 157.8 (above).
5. `aeration.ts` (W1 p. 19): `VOL = [1000,1000,1333,1333,1333]`, `aerationKWhd(kla)` (five kLa in 1/d) = 8/(1.8 x 1000) sum(V kLa). `mixingKWhd(kla)` = 24 sum(0.005 V where kLa < 20). `recyclePumpKWhd(Qa,Qr,Qw)` = 0.004 Qa + 0.008 Qr + 0.05 Qw.
   - External checks against W1: kLa [0,0,240,240,84] gives 3341.4 (tol 0.1); mixing gives 240 (tol 0.01); recyclePumpKWhd(55338,18446,385) gives 388.17 (tol 0.01). kLa 240 in the three aerated tanks gives 4265.6 kWh/d = 177.7 kW.
6. `doloop.ts`: dC/dt = kLa (8 - C) - OUR; OUR = 504 load in g/(m3 d) (504 = 84 x 6, the W1 open-loop point).
   - Actuator: dk/dt = (kcmd - k)/tau, tau = 1 min. Auto: kcmd = 84 + 25 (e + integral of e dt / 0.002 d), e = 2 - C, clamped 0..240; anti-windup: the integral stops while the clamp is active and e pushes further out. Manual: kcmd = 84. C is clamped at 0 from below.
   - `doTrace(load 0.5..3, auto)`: starts at C = 2, k = 84, load 1; at t = 5 min the load steps. Steps of 1 s, 3 h, one sample per minute: 181 samples `{ c, kla }`.
   - `blowerKW(kla5)` = aerationKWhd([0,0,240,240,kla5])/24.
   - Checks: load 1 stays at 2.00 and 84; auto load 1.5 ends at C 2.00 (tol 0.02) and kLa 126 (tol 1); auto load 3 saturates at kLa 240 with C = 8 - 1512/240 = 1.70 (tol 0.02); manual load 1.5 ends at C = 0.
7. `ras.ts`: area 1500 m2, Xe = 12.5 g/m3, Qw = 385, Q = 18446.
   - `rasState(mlss g/m3, rasRatio)`: Qr = R Q; xr = (X (Q+Qr) - (Q-Qw) Xe)/(Qr+Qw); factor = xr/X; slr = X (Q+Qr)/1500/1000 in kg/(m2 d); pumpKW = 0.008 Qr/24. `SLR_LIMIT = 171` (W2 72.232, single stage nitrification, 35 lb/d/ft2).
   - External check: X = 3269.84, R = 1 gives factor 1.9554 (tol 0.0005; W1 steady state "thickening factor = 1.9554") and slr 80.42 (tol 0.05).
8. `uv.ts`: 3 banks, each 2.6 m3 and 15 kW (assumed), path 5 cm, I0 = 10 mW/cm2 (assumed). a = -ln(UVT); Iavg = I0 (1 - exp(-5a))/(5a).
   - `bankDose(qM3h, uvt)` = Iavg 2.6/(q/3600) in mJ/cm2. `banksNeeded(q, uvt)` = ceil(30/dose) and may exceed 3 (then the page warns). Target 30 (W10).
   - Checks: UVT 0.65, q 2500 gives Iavg 4.10 (tol 0.01), dose 15.36 (tol 0.05), 2 banks; q 768.6 gives 1 bank.
9. `biogas.ts`: `biogas(solidsKgD, vsFraction = 0.75, vsr = 0.5)`: vsd = s vs vsr; gas = 0.9 vsd m3/d (W9 range 0.75-1.12); ch4 = 0.6 gas; kWhChem = 9.94 ch4; kWhEl = 0.38 kWhChem (assumed); kWhHeat = 0.45 kWhChem (assumed); kWel = kWhEl/24.
   - Check: 4000 gives vsd 1500, gas 1350, ch4 810, kWhChem 8051.4, kWhEl 3059.5, kWel 127.5.
10. `ro.ts`: `roState(feedM3h, recovery, pressureBar, tdsMgL)`: permeate = f r; concentrate = f (1-r); concTds = tds/(1-r); osmotic = 0.77 concTds/1000 bar (assumed); drive = p - osmotic; sec = p/(36 x 0.75 r) in kWh per m3 of permeate; pumpKW = p f/(36 x 0.75).
    - Check: (100, 0.8, 12, 1000) gives permeate 80, concTds 5000, osmotic 3.85, sec 0.5556, pumpKW 44.4.

## Scene contract

`wastewater/scenes/types.ts`:

```ts
import type { LessonScene } from "../../learn/toon";
export interface WwScene extends LessonScene {
  groundY: number;
  /** Simulator state; each scene documents the keys it reads and ignores the rest. */
  set(state: Record<string, number>): void;
}
```

Files and exports: `plant.ts createPlant`, `lift.ts createLift`, `headworks.ts createHeadworks`, `primary.ts createPrimary`, `bioreactor.ts createBioreactor`, `blowers.ts createBlowers`, `secondary.ts createSecondary`, `polishing.ts createPolishing`, `sludge.ts createSludge`, `reuse.ts createReuse`, each `(): WwScene`.
`anchors` has a key for every `part` id of the lesson in `wastewater/content.ts`, and `highlight(id)` lights that part.

`set` keys:
- lift: `running` 0..2, `standby` 0/1, `level` 0..1, `overflow` 0/1
- headworks: `clog` 0..0.9, `rake` 0/1
- primary: `tanks` 1|2 (with 1, the second tank stands empty)
- bioreactor: `k3`, `k4`, `k5` 0..1 (bubble density of the aerated zones)
- blowers: `speed` 0..1, `running` 0..2
- secondary: `ras` 0..1, `slr` 0..1 (height of the sludge blanket)
- polishing: `banks` 0..3 (lit UV banks)
- sludge: `gas` 0..1 (height of the gas holder membrane)
- reuse: `recovery` 0..1 (permeate stream against concentrate stream)

`plant.ts` exports `interface PlantScene extends WwScene { runDrop(onPart, onDone): void; stopDrop(): void }`, as in the Pelton plant.

## Visual rules

- Only `learn/toon.ts` primitives and the palette `C`, ink outline, the same camera and lights. No new accent colours. Stages of water (desaturated): RAW 0x9a8f72, SETTLED 0xa9ab86, MIXED 0x8f7250, CLEAR = C.water, SLUDGE 0x5d5044, GAS 0xe8b931.
- Level of detail: that of `learn/scenes/unit.ts`, `nozzle.ts` and `pelton.ts`: motors with fins and terminal boxes, flanges, handwheels, handrails, cabinets with lamps and a display, cut-open walls so the inside shows. 110-220 parts per station scene; the plant overview 180-300 simpler parts.
- A diorama block (slab or terrain) per scene, about 8-11 units wide, origin near the centre. The camera looks from (+x,+y,+z): tall things go to the back (-x, -z), and walls are cut toward +x/+z.
- Every scene animates something slow that shows the process (drops, rotating scraper, bubbles). `update` returns true only while something moves. No geometry is created per frame.
- No decorative text in the scene except equipment tags (P-101A) on small white plates.

## Step 2: lessons 11 and 12 (approved by Lucian 25-11-2026: "nice, e ok, adauga si partea de power suply si automatations")

Data: `wastewater/power.ts` (planner, finished). IEC, 20/0.4 kV, 50 Hz (Europe assumed; Lucian has not named the country).

### `sim/supply.ts`

- `type Breaker = "Q1" | "Q2" | "Q3" | "QG" | "QC"` (T1 incomer on bus A, T2 incomer on bus B, tie, generator on bus A, CHP on bus B). `interface Supply { t1: boolean; t2: boolean; gen: boolean; closed: Record<Breaker, boolean> }` (t1, t2 = that transformer has voltage; gen = the set is running).
- `autoSupply(t1, t2): Supply`: both: Q1, Q2, QC; only t1: Q1, Q3, QC; only t2: Q2, Q3, QC; none: gen true, QG, Q3 (QC open). `gen` is false in the first three.
- `busSource(s): { A, B }`, each `"T1" | "T2" | "GEN" | null`: a bus is live from its own closed and healthy incomer, else (bus A) from the generator, else through the closed tie.
- `canClose(s, b): { ok: boolean; reason: string }` with short English reasons. Q1, Q2, Q3 never all three (no paralleling). Q1 and Q2 never together with QG. QG only with Q1 and Q2 open and the set running. QC only when bus B is live from T1 or T2. A transformer without voltage may not be closed in.
- `demand(s): { kW, kVA, A: {kW,kVA}, B: {kW,kVA}, t1, t2, gen }`: live loads, active and reactive power summed separately. On the generator only `genKW` counts, split between the buses by kWA/(kWA+kWB). When QC is closed and bus B is live from the mains, the CHP takes 127 kW (at cos phi 1) off the active power seen by the transformer that feeds bus B (not below 0). kW/kVA/A/B are the load before the CHP. t1, t2, gen = kVA through that source / its rating (0 when not feeding).
- `shortCircuitKA(kva, uk, c = 1.1)` = c kva/(sqrt(3) 0.4)/uk/1000. `genFaultKA()` = GEN_KVA/(sqrt(3) 0.4)/GEN_XD/1000. `ioTotals()` returns `{ di, do, ai, diSpare, doSpare, aiSpare }` from IO_AREAS: DOL and soft 4 DI + 1 DO, VFD 3 DI + 1 DO (speed over the network), valve 4 DI + 2 DO, UV bank 3 DI + 1 DO, analog 1 AI; spare = ceil(1.2 x).
- Checks: total 403.60 kW and 431.16 kVA; bus A 180.05 / 191.87; bus B 223.55 / 239.30; on the generator 270.95 kW and 290.74 kVA, gen 0.727; normal t1 0.3046, t2 0.2046 (with CHP); one transformer out with CHP 0.5007, with QC open 0.6844; shortCircuitKA(630, 0.04) 25.01, with c = 1 22.73; genFaultKA 4.81; I/O 198/62/36, with spare 238/75/44; GEN_STEPS sum 270.95 and no step above 30 % of 320 kW.

### Drawings (`wastewater/drawings/`)

`symbols.ts` (SVG string helpers in IEC style), `sld.ts`, `pidLift.ts`, `pidAir.ts`, `network.ts`, `index.ts` with `interface Drawing { id: DrawingId; title: string; viewBox: [number, number]; render(): string }` and `DRAWINGS: Record<DrawingId, Drawing>`. Pure strings, no DOM, no three. Style: ink #1c2531 lines 1.6-2.4, transparent paper, Barlow Semi Condensed labels, JetBrains Mono tags, accent #e0442e only for highlight and tripped, muted #9aa3ad for dead. Minimum text size 13 in a viewBox about 1000 wide. No overlapping text.

- Every element a row can highlight carries `data-tag` (equipment or loop tag prefix, e.g. `P-101`, `LIC-101`) or `data-part`. Breakers: `<g data-breaker="Q1">` with both an open and a closed blade (`.b-open`, `.b-closed`). Conductors: `<path class="wire" data-net="A">` with net A, B, T1, T2, GEN or CHP.
- `sld` (1000 x 860): title block; utility feeders 1 and 2; MV switchgear with protection; T1/T2 (two circles, 630 kVA, 20/0.4 kV, uk 4 %); Q1, Q2; bus A and bus B (thick); tie Q3 with interlock dashed link to Q1/Q2; generator G 400 kVA with QG and its interlock; CHP 127 kW with QC; metering and surge arrester. Feeders on bus A: P-101A, P-101C, B-501A, B-501C, P-601A, UV-701, MCC-1 (headworks, primary, mixers), UPS. On bus B: P-101B, B-501B, P-601B, P-402, UV-702, MCC-2 (final, filter), MCC-3 (sludge), SV-001. Each feeder: breaker, starter symbol (VFD box, contactor for DOL, MCC box), motor circle M or board box, tag and rated kW. P-101C and B-501C are marked "changeover" with a dotted second feed from the other bus.
- `pid-lift` (1000 x 700): sewer, rack, wet well with level, P-101A/B/C, check valves, motorised valves MOV-101, header with FIT-101, LIT-101 radar, LSHH-101 float, LIC-101, SIC-101 to the three drives, KS-101, XA-101, gas detector AE-102 with FN-101 fan; PLC and hard-wired signal line styles (ISA-5.1: instrument circles, shared display = circle in a square, dashed electrical signals); legend.
- `pid-air` (1000 x 700): intake filter, B-501A/B/C with check valves and blow-off valve FSL-501, header with PIT-501 and PIC-501, three valves FCV-501..503 with FIT-501..503 and FIC-501..503, tanks 3, 4, 5 with diffusers, AIT-501 (DO) with AIC-501 cascading to the FICs, most-open-valve block ZC-501 setting PIC-501, ammonia AIT-502 as optional; legend.
- `network` (1000 x 760): from bottom to top: field devices, six RIO panels from IO_AREAS with their names, control ring with switches, redundant PLC pair, SCADA server pair, operator stations, historian, engineering station, firewall, DMZ, office and remote access; hard-wired safety panel beside, connected straight to field devices; UPS feeding PLC, network and servers; IEC 62443 zones as light dashed boxes. Nodes carry `data-node` = field, rio, plc, net, scada, safety, operator.

### Page

- When a lesson has `drawings`, a segmented control at the bottom centre of the stage area: "3D" and one button per drawing title. Choosing a drawing hides callouts and leaders and shows `#drawing` (a card filling the stage area between the left list and the right panel), with an "Enlarge" button that makes it fill the whole window (Escape or the same button closes it). Wheel zoom and drag inside the card.
- Clicking a row in Parts/Power/Control highlights matching `data-part`, `data-tag` (prefix match on the first tag token) in the open drawing as well as in the scene.
- Lesson 11 Power tab: zone box, then the whole PLANT_LOADS table (tag, name, drive, kW on A, B and generator) and totals. Lesson 11 opens on the SLD by default, lesson 12 on the network; lessons 2 and 6 open on 3D.
- Sim `supply`: select `scenario` (Normal / Transformer 1 lost / Transformer 2 lost / Mains lost), five breaker buttons Q1, Q2, Q3, QG, QC that toggle by hand through `canClose` (opening is always allowed; a refused closing shows the reason in `.warn`), outs `kw`, `kva`, `t1`, `t2`, `gen`, plus `a`, `b` (source or dead). A button "Run the generator start" plays GEN_STEPS (time compressed 10 x) as an SVG step curve of cumulative kW against 320. The state colours the SLD (wire live or dead, breaker open or closed) and goes to the scene via `set`: `t1`, `t2`, `gen` 0/1.
- Sim `events`: select `event` (EVENTS), a Run button that lists the steps one by one (time, layer badge, text; 1.2 s per step), marking the node in the network drawing and the part in the scene; outs `di`, `do`, `ai` with spare.

### Scenes

- `electrical.ts createElectrical`: an electrical building with two walls and no roof plus a yard: two transformers in their bays (fins, bushings, cables), MV switchgear of 4 panels, main switchboard of two halves with a tie panel, a row of VFD panels, UPS and battery rack, generator set in an open container (engine, alternator, radiator, exhaust, tank), cable trays, cable entry pole. set: `t1`, `t2`, `gen` (lamps on panels, generator fan turning). Anchors mv, tr, lv, gen, vfd, ups.
- `control.ts createControl`: control room with two desks, four screens (one with the plant mimic as a texture), server rack, PLC cabinet open with two CPUs and I/O racks, network switch, safety relay panel (red frame), a remote I/O panel in the field area with a pump, an instrument and a junction box, fibre ring cable along the floor. set: `node` (0 none, 1 field, 2 rio, 3 plc, 4 net, 5 scada, 6 safety, 7 operator) lights that part; small packets move on the ring. Anchors field, rio, plc, net, scada, safety.
- Lesson 9 `sludge.ts`: add the pipe from the digester to the centrifuge and a lid on the thickener.
