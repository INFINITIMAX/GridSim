# WW1: raport tester

Nu am rulat nimic. Nu afirm că testele trec.

## Fișiere

- `tests/wastewater/sims.test.ts`: toate simulatoarele din `wastewater/sim/*` (order, lift, screen, settling, aeration, doloop, ras, uv, biogas, ro), valorile din spec scrise de mână cu toleranțele lor. Verificările BSM1 sunt teste separate (aeration: 3341.4, 240, 388.17; ras: factor 1.9554; ras slr 80.42).
- `tests/wastewater/content.test.ts`: 12 titluri, 10 lecții, n/title, 4-8 piese cu id unice, part din loads/loops există, src valid și definit în spec (`?raw`), iconițe prin `import.meta.glob` (doar chei), sarcini doar-`assumed` fără standard în basis, kW din lecția 1 repetate în lecțiile următoare.

## Ce l-ar face să cadă (pe grupe)

- order: schimbarea ordinii din WATER_ORDER, comparare doar de lungime sau set, acceptarea unui duplicat/ID necunoscut. Cele 7 swap-uri adiacente și 28 de perechi sunt verificate.
- lift: orice schimbare de formulă (head, randament), `running` calculat fără ceil sau fără plafon 2, preaplin calculat greșit, puterea necapată la 2500, `standbyUsed` true la debit 0, `perPumpHz` fără împărțire la numărul de pompe (testul 1251 -> 25.02 Hz).
- screen: schimbarea coeficientului 0.7, a deschiderii 0.5 sau a lățimii 1.2 (18.3 / 146.3), monotonie în clog/debit, alarma la 0.9 și 2500.
- settling: diametru greșit (22 m), aria calculată fără numărul de bazine, limite schimbate; avg cu 1 bazin > 41.
- aeration: orice volum, factor 8/1800, pragul `< 20` (testul 19.99 vs 20), coeficienții 0.004/0.008/0.05.
- doloop: pasul perturbației înainte de 5 min, lipsa anti-windup/clamp (saturare 240 și C=1.70), autoul care nu respinge perturbația, manualul care corectează, număr greșit de eșantioane, kLa în afara 0..240, C negativ.
- ras: formula xr, aria 1500, Xe 12.5, Qw 385; monotonia factorului în R; pompa proporțională cu R.
- uv: formula Iavg (path 5 cm, I0), volum bancă, plafonarea numărului de bănci la 3 (testul UVT 0.45 cere 4).
- biogas: parametrii implicit/ne-implicit ignorați (testul 0.8/0.6), factorii 0.9/0.6/9.94/0.38/0.45.
- ro: osmotic 0.77, eficiența 0.75, divizorul 36; pumpKW independent de recuperare.
- content: o lecție cu <4 sau >8 piese, id duplicat, part inexistent, src în afara setului, cod W fără rând în spec, icon inexistent, basis cu standard pe sarcină doar-assumed, kW diferit pentru aceeași mașină între lecții.

## Presupuneri de nume (nu am putut citi `wastewater/sim/*`, nu existau încă)

Spec-ul nu dă numele câmpurilor întoarse în afară de `liftState`. Am presupus, după formulele din spec:
- `rasState`: `xr`, `factor`, `slr`, `pumpKW`
- `biogas`: `vsd`, `gas`, `ch4`, `kWhChem`, `kWhEl`, `kWhHeat`, `kWel`
- `roState`: `permeate`, `concentrate`, `concTds`, `osmotic`, `drive`, `sec`, `pumpKW`
- `doTrace` întoarce `{ c, kla }[]` (câmpul `kla`, minuscule, cum scrie spec-ul)
- `aerationKWhd`/`mixingKWhd` primesc un array de 5; `overflowRate(q, tanks)`; `bankDose`/`banksNeeded(q, uvt)` cu UVT ca fracție (0.65).
- Importuri numite: `WATER_ORDER, isCorrectOrder, PUMP_M3H, HEAD_M, EFF, RAKE_START_MM, HIGH_ALARM_MM, AVG_LIMIT, PEAK_LIMIT, Q_AVG, Q_PEAK, SLR_LIMIT`.

Dacă o eroare de tip/undefined apare pe aceste câmpuri, e nepotrivire de nume față de spec, nu bug de calcul: de reconciliat cu coder A.

## Neacoperit

- Scenele three.js și `ui.ts`/`main.ts` (brief: fără three, fără DOM).
- `UNLOCKED`, `STEP_LABELS` coerente cu `WATER_ORDER` (STEP_LABELS are cheile corecte, dar n-am cerut-o în brief; ușor de adăugat).
- Valori ale cărților de citire în chart (Q_PEAK 60000) nu sunt verificate față de surse.
- Pasul exact al integrării din doTrace (1 s) nu e testat direct, doar rezultatele.
- Doza UV exact la granița 30 mJ/cm² (ceil la număr întreg): nu am găsit o valoare de control în spec.

## Suspiciuni de bug

Niciuna (n-am văzut codul coder-ului). Observație despre date: în `content.ts`, lecția 8 are `UV-701..703` (15 kW) și lecția 1 `UV-701`: testul de prefix le potrivește, ca să fie intenționat.

## Comanda

```
npx vitest run tests/wastewater
```
(presupune că `vitest.config.ts` include `tests/wastewater/**/*.test.ts`, task-ul coder A; altfel dă fișierele explicit: `npx vitest run tests/wastewater/sims.test.ts tests/wastewater/content.test.ts`.)
