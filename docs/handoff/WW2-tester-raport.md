# WW2: raport tester (25-11-2026)

Nu am rulat nimic. Teste scrise din spec.md ("Step 2"), fără a citi codul coder-ilor (supply.ts, drawings/ nu existau la citire).

## Fișiere

- `tests/wastewater/supply.test.ts` (nou): valorile de control scrise de mână; cele 4 stări automate și sursele barelor; `busSource` la margini; `canClose` permis/refuzat pentru fiecare blocaj, cu motiv nevid; parcurgere exhaustivă 2^5 x (t1,t2,gen), plus BFS din stările automate; `demand` (total, bare, generator, T1/T2 cu și fără CHP, bară moartă); CHP nu coboară sub 0 (cu `vi.doMock` pe `power.ts`, o sarcină de 50 kW pe B); scurtcircuit; `ioTotals`; `GEN_STEPS`.
- `tests/wastewater/drawings.test.ts` (nou): viewBox, `<svg`, `<g>` echilibrate, font-size >= 13, etichetele din spec, exact 5 `data-breaker` cu `.b-open`/`.b-closed`, rețele A/B/T1/T2/GEN/CHP, nodurile rețelei vs EVENTS, numele IO_AREAS, etichetele lecțiilor 2/6/11/12.
- `tests/wastewater/content.test.ts` (editat): 12 lecții, UNLOCKED 12, sursa `std`, lecția 11 fără `loads`, desene valide și exacte pe lecție, titlu/scenă/sim pentru 11 și 12. Restul păstrat.
- `tests/wastewater/basis.test.ts` (editat): cifrele din lecția 11 (404 kW, 431 kVA, 68 %, 271 kW, 25 kA, 5 kA) și 12 (198, 62, 36) față de sim; P-101, B-501, P-402, P-601 din PLANT_LOADS vs simulatoare (0,06 kW/unitate).

## Ce ar face testele să cadă

- Check values: orice schimbare de formulă (kVA din kW+kvar, c = 1.1, sqrt(3), rezerva 20 %) sau de date în power.ts.
- Auto-stări: schimbarea ordinii/setului de întreruptoare închise sau a lui `gen`.
- `canClose`: scoaterea oricărui blocaj (Q1+Q2+Q3, QG cu Q1/Q2, QG fără grup, QC pe B mort/pe generator, transformator mort); motiv gol la refuz.
- Exhaustiv/BFS: orice combinație permisă care duce la paralelare, QG cu Q1/Q2, Q1/Q2 pe transformator mort, QG cu grup oprit, sau QC închis cu B moartă/pe generator.
- CHP: lipsa clamp-ului la 0 (t2 ar fi ~0.136 în loc de 0.0595); CHP aplicat pe generator sau pe transformatorul greșit (testele cu T2 singur / T1 singur).
- Desene: lipsa unui tag/breaker/lame/net/nod, `<g>` neînchis, font < 13, viewBox greșit.
- Content/basis: o cifră din text care nu mai e rotunjirea sim-ului; PLANT_LOADS care deviază > 0,06 kW/unitate.

## Neacoperit

- Overlap de text, culori/paleta, stilul liniilor, `data-part`: nu se verifică fiabil pe șir.
- Pagina (control segmentat, zoom, `.warn`, Enlarge), scenele 3D, lecția 9 (țeavă/capac): UI/three, fără DOM/WebGL în teste.
- Împărțirea exactă pe bare la generator (genKW pe total sau pe sarcină): spec ambiguu, verific doar A+B = 270.95.
- Rețea cu doar o bară vie pe generator (B moartă): spec nu spune cât din genKW.

## Presupuneri de verificat (pot da cădere falsă)

- `busSource`: QG închis cu `gen=false` dă bara A `null` (citire a "set running").
- Clamp CHP: activ la 0, reactivul rămâne (t2 = 37.5/630). Dacă coder-ul taie și kVA la 0, testul cade; decide planner-ul dacă e bug sau citire diferită.
- SLD: textele "630 kVA", "400 kVA", "127 kW" și cuvântul "changeover" apar literal; `data-tag` cu prefix (P-101A, B-501A...), cel puțin 3 pentru P-101 și B-501, 2 pentru P-601.
- Prefix match pe tag: `data-tag` începe cu primul token din content (FCV-501..503 tăiat la FCV-501).

## Suspiciuni de bug

Niciuna (codul nu era disponibil).

## Comandă

```
npx vitest run tests/wastewater
```
