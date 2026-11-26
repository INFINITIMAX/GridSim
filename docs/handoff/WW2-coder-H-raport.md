# WW2 coder H (page): raport

Nu am rulat nimic. Nimic din ce urmeaza nu e verificat prin compilare sau rulare.

## Fisiere

- `wastewater/sim/supply.ts` (nou, pur): `Breaker`, `Source`, `Supply`, `autoSupply`, `busSource`, `canClose`, `demand` (+ tipurile `Demand`, `IoTotals`), `shortCircuitKA`, `genFaultKA`, `ioTotals`. Verificat pe hartie cu cifrele din spec: 403,60 kW / 431,16 kVA, A 180,05, B 223,55, gen 270,95 kW, t2 0,2046 cu CHP, t1 cu CHP 0,5007, fara CHP 0,6844, 25,01 kA, 4,81 kA, I/O 198/62/36 si 238/75/44.
- `wastewater/ui.ts`:
  - iconite `monitor`, `network`, `plugs-connected`; sursa `std`.
  - `row(...)` primeste si `tag` (atribut `data-tag` pe randuri); `renderPanel` apeleaza acum `onPart(part, tag)`.
  - Tab Power la lectia cu `sim === "supply"`: caseta de zona, tabel complet PLANT_LOADS (tag, nume, drive, kW A/B/gen), rand de total, linie cu kW si kVA totale. Randurile tabelului au clasa `plrow` si se evidentiaza la fel ca `partrow`.
  - `build(...)` extins: returneaza functia `run` si accepta `onReset?()` in `SimCfg` (nu am facut helper nou).
  - `mountSupply` (scenario, 5 butoane de intrerupator prin `canClose`, iesiri kw/kva/t1/t2/gen/a/b, buton "Run the generator start" cu curba in trepte, 10x, aceleasi clase `.curve .line` ca la oxigen) si `mountEvents` (select event, Run, un pas la 1,2 s, iesiri di/do/ai cu rezerva). `traceX` are acum parametrul `span`, iar eticheta de text a fost scoasa din `traceHtml` in `traceLabel` (folosita si de curba generatorului).
  - `stopPlaying` (modul): opreste timerul sau frame-ul unui simulator cand se monteaza altul sau la Reset.
  - `createDrawingPane(sw, card, onOpen)`: control segmentat 3D + cate un buton per desen, card cu "Enlarge"/"Close" (Escape inchide), zoom cu roata si drag, `highlight(part, tag)`, `paintSupply(s)`.
  - `SimHooks` are doua metode noi: `paintSupply`, `markNode`.
- `wastewater/main.ts`: `createElectrical`, `createControl` in `SCENES`; `pane`; `pane.setLesson(...)` in `selectLesson` (lectiile >= 11 se deschid pe primul desen, restul pe 3D); `tick` nu mai ruleaza `update` si nu mai deseneaza cat timp un desen e deschis (la inchidere `dirty = true`); hooks noi; onPart merge si spre desen.
- `wastewater/index.html`: `#vsw` si `#drawing` in `#stage` (continutul cardului il construieste JS).
- `wastewater/style.css`: `.crit-B` alb cu bordura warn; tabel `.ptab`; `.brk`; `.seq` si `.lay`; `.vsw`, `#drawing` (+ `.big`), `.dwg-*`; `body.dwg-open` ascunde `.sctl`, callouts, leaders; varianta stack mode in `@media (max-width: 1099px)`.

## Decizii care nu erau in task

- Contractul cu desenele (F) nu spune cum se arata starea intrerupatorului. Eu pun `style.display` inline (`none`/`inline`) pe elementele `.b-open` si `.b-closed` din `<g data-breaker>`, ca sa bata orice regula CSS din desen. Firul: clasa `dead` pe `.wire[data-net]`. Retea CHP = vie cand bara B e alimentata de T1 sau T2. Retea T1/T2 = transformatorul are tensiune; GEN = setul merge; A/B = bara are sursa.
- Valorile select-ului `scenario` sunt biti numerici (2 = T1 cu tensiune, 1 = T2), fiindca `val()` citeste `Number`. Select-ul `event` foloseste indexul in `EVENT_IDS`.
- Highlight in desen: se potriveste `data-part` sau `data-node` cu `part` (id-urile de parti ale lectiei 12 coincid cu nodurile), plus `data-tag` care incepe cu primul cuvant al tag-ului (si taiat la `..`: "UV-701..703" da "UV-701").
- Evenimentele seteaza si `node` in scena de control (1..7, in ordinea din spec) si marcheaza nodul in desen.
- Axa x a curbei generatorului merge pana la 100 s (ultima treapta e la 90 s), axa y pana la 320 kW.
- Cazul QG cu Q1 sau Q2 inchis: refuz si la inchiderea lui Q1/Q2 cand QG e inchis (spec: "never together").

## Nu am facut

- Nimic in `drawings/`, scene, `learn/`, teste, `power.ts`, `content.ts`.
- Miniaturile lectiilor 11 si 12: `thumbs.ts` nu e al meu; `buildLessonList` foloseste `thumbs[i] ?? ""`, deci fara `THUMB_MAKERS` pentru ele apare imagine goala. De decis de planner.

## De verificat de planner

- `tsc` strict: importurile `./drawings/index` (exporta `DRAWINGS`), `./scenes/electrical`, `./scenes/control` trebuie sa existe; `Drawing.title` si `render()` sunt folosite.
- Starea implicita a desenului fara script vs. `style.display` inline: dupa prima `paintSupply` (la montarea simulatorului) breakerele urmeaza starea din simulator.
- Vizual: card si control segmentat la 1280 si 1920 latime, mod stack (<1100), Enlarge/Escape, zoom/drag, ca `.hl` si `.dead` se vad in stilul F.
- Testabile pur: `supply.ts` (cifrele din spec, `canClose` pentru fiecare regula, `busSource` in cele 4 scenarii).
