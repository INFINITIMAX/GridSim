# WW2: raport reviewer (25-11-2026), transcris integral de planner

**Verdict: RESPINS.** Trei probleme blocante, toate cu corecție mică. Restul de 8 sunt neblocante. Nu am rulat nimic. Am citit codul, testele și capturile `shots/ww-dwg-*.png`, `ww-11*.png` și `ww-12*.png`.

## Ce am verificat și e corect

- **`canClose`, `busSource`, `autoSupply`.** Am parcurs cazurile de mână.
  - Nu se poate ajunge la paralelare de transformatoare: Q1+Q2+Q3 e blocat din toate cele trei părți.
  - QG e blocat cu Q1 sau Q2 închis, și invers.
  - Q1 și Q2 sunt refuzate pe transformator fără tensiune.
  - QC cere bara B vie dintr-un transformator, direct sau prin tie.
  - Revenirea rețelei e în tranziție deschisă (QG se deschide întâi). E practica corectă.
- **`tripLossOfMains`.** Deschide QC când B nu e alimentată de transformator. Nu declanșează când B vine din T1 prin tie.
- **Secvența generatorului.** `EVENTS.mains` (generator la turație la 10 s, QG se închide, încărcarea începe la 12 s) se potrivește cu `GEN_STEPS[0].t = 12`.
- **`GEN_STEPS`.** Suma e 270.95 kW, egală cu suma `genKW`. Cea mai mare treaptă e 88.85 kW, adică 27.8 % din 320 kW.
- **Numere recalculate de mână:**
  - I/O: 198 DI, 62 DO, 36 AI (corect).
  - Restul numerelor din text se potrivesc cu simulatorul, cu excepția celui din B3.
  - 25 kA transformator și 4.8 kA generator (corecte).
  - Sarcina pe generator 271 kW, 73 % din 400 kVA.
  - Ponderea VFD ≈ 77 % („about three-quarters").
- **Surse W2** (`data/refs/wastewater/tss.txt`):
  - două surse independente / substații: liniile 2942-2960;
  - motorul pornește și se stabilizează înainte de preluarea sarcinii: 2485-2487;
  - sequencing al pornirii pompelor: 2474-2477;
  - dezinfecție continuă la pană: 2984-2986;
  - UPS pentru calculatoarele de logare: 2990-2998.
- **Timere și starea paginii.**
  - `mountSim` apelează `stopPlaying()` la schimbarea lecției, deci niciun timer nu rămâne.
  - `setLesson` resetează `hl` și `supply`.
  - Buclele 3D nu redesenează cât timp un desen e deschis (`main.ts` 387-388).
  - La închiderea desenului se face `refreshView`.
- **Scope.** Nu am găsit cod în plus față de brief. Singurul adaos, `tripLossOfMains`, e al planner-ului și e folosit.

## Probleme blocante

**B1. Alimentarea a doua a feeder-elor „changeover" nu are protecție** (`wastewater/drawings/sld.ts` rândul 128)
- `path("M532 430V500H448","dot")` și `path("M532 486H398V500H392","dot")` pornesc din bara B direct la cutiile CO, fără întreruptor.
- Un inginer electrician vede imediat un cablu fără protecție la capătul dinspre B. Un comutator de sursă are nevoie de aparat de protecție pe fiecare sursă.
- Corecție: pune un `fixedBreaker` pe fiecare ramură punctată, între bara B și CO. Eventual un singur întreruptor pe ramura comună, înainte de despărțirea spre cele două CO. Actualizează legenda și nota „Dotted: second feed".

**B2. Segmentele de sub întreruptoare rămân „vii" când întrerupătorul se deschide** (`wastewater/ui.ts` 1052-1060 cu `sld.ts` 100-106)
- `paint()` colorează după sursă: `T1 = supply.t1`, `T2 = supply.t2`, `GEN = supply.gen`.
- Firul dintre Q1 și bara A are `data-net="T1"`. La fel firele de sub Q2 (T2) și de sub QG (GEN).
- În scenariul Normal, la clic pe Q1 bara A devine gri, dar firul Q1→bară rămâne negru. La fel, la deschiderea lui QG din „Mains lost", firul QG→bară rămâne negru. Întreruptorul deschis ar avea tensiune în aval.
- Aceasta e interacțiunea principală a lecției 11.
- Corecție: nete separate pentru segmentele din aval (de exemplu `L1`, `L2`, `LG`) și în `paint` `L1 = Q1 închis && t1`, `L2 = Q2 închis && t2`, `LG = QG închis && gen`. Segmentele din amonte rămân T1, T2, GEN.

**B3. Cifra „68 %" din lecția 11 contrazice simulatorul de pe același ecran** (`wastewater/content.ts` rândul 493)
- Rândul N-1 spune „One 630 kVA transformer carries it all at 68 %".
- Simulatorul, la „Transformer 1 lost", arată 50 % pe T2, pentru că QC rămâne închis. Valoarea 68 % e doar cazul fără CHP (`basis.test.ts` 52 o fixează explicit pe „CHP oprit").
- Corecție: textul să spună „68 % without the CHP, 50 % with it". Alternativ, simulatorul să arate ambele.

## Probleme neblocante

**N1. UPS-801 A/B nu e în SLD, nici în `PLANT_LOADS`.**
- `content.ts` 546-547 dau UPS-801 A/B (3 kW) și RIO-1..6 (6 × 0.3 kW). SLD arată doar UPS-101 (1 kW, „PLC and alarm UPS") și are zero feeder UPS-801.
- Alimentarea „PLC, network, servers" din `EVENTS.mains` nu se poate urmări până la un întreruptor.
- Fie adaugi UPS-801 A pe bara A și UPS-801 B pe bara B în SLD și cele 4.8 kW în tabel, fie scrii că UPS-101 e același echipament.

**N2. Rețeaua: calea de alimentare e asimetrică** (`drawings/network.ts`).
- Linia groasă „Power from the UPS" ajunge la PLC A și SCADA A. PLC B și SCADA B nu au nicio alimentare desenată, deși perechea e redundantă și cutia se numește „A/B".

**N3. „Duty and standby sit on different halves" nu e adevărat pentru toate perechile.**
- Textul e în `content.ts` 499.
- În `PLANT_LOADS`, perechile 1+1 FN-101 A/B și B-203 A/B sunt doar pe A (`kWB = 0`). P-402 e doar pe B.
- Pe SLD, P-402 apare fără literă. Nota „P-402 B/C are fed the same way" nu spune față de ce, deci e ambiguă.
- Restrânge afirmația la pompe și suflante, sau mută o unitate din fiecare pereche pe cealaltă bară.

**N4. SLD, lipsuri de tip „un senior ar întreba".**
- Nu sunt scrise curenții nominali sau capacitatea de rupere pe Q1, Q2, Q3 (630 kVA ≈ 909 A, defect 25 kA).
- Nu sunt scrise grupa de conexiuni (Dyn11) și regimul neutrului.
- Textul „changeover" de la `sld.ts` 129 (`txt(408,704)`) stă sub etichetele kW, departe de cutiile CO de la y≈500, și nu le indică.
- Contactorul apare doar în legendă, nu în desen.
- Simbolul CO e o cutie etichetată, nu un simbol IEC (coder-ul F l-a marcat ca atare).

**N5. P&ID, simplificări de semnal.**
- `pidAir.ts` 57: AIC-501 (ieșire), intrările FIC-501..503 și ZC-501 (poziția valvelor) stau pe aceeași magistrală punctată `M640 590V110`. ZC trebuie să primească pozițiile valvelor, nu setpoint-ul de la AIC.
- Semnalele nu au săgeți de sens.
- Suflantele nu au VFD desenat, deși PIC comandă „drives of all blowers" (`pidAir.ts` 38).
- În `pidLift.ts` 48, LIT-101 (radar) e legat la un punct la nivelul apei. Un radar stă deasupra apei.
- KS-101 „Alternation" (lecția 2): în ISA-5.1, KS înseamnă comutator de timp. Un sequencer are altă literă. Neclar, de verificat.

**N6. `EVENTS.mains`, pasul de la 10 s** (`power.ts` 82).
- Închiderea întreruptorului generatorului și verificarea incomerelor sunt marcate pe nodul `safety`, adică panoul hard-wired pentru flotoare, gaz și opriri de urgență.
- Interblocajul de transfer ține de controlerul ATS/generator (GCP-001), nu de panoul de siguranță al procesului.
- Nodul de lumină e doar vizual, dar un inginer I&C ar observa.

**N7. `wastewater/ui.ts` 1062-1066.**
- `paint()` pune `style.display` inline pe `.b-open` și `.b-closed`, iar CSS-ul desenului folosește `data-state`. Atributul rămâne învechit după prima pictare. Sunt două surse de adevăr; nu e bug vizibil.

**N8. Citarea W2 pentru UPS.**
- `content.ts` 502 („Controls, network and trip coils never lose power", W2) e susținut doar de `tss.txt` 2990-2998, care vorbește despre calculatoarele de logare, nu despre bobinele de declanșare.
- `tss.txt` 2974 spune că standby-ul pentru aerare „normally is not required". Generatorul din lecție duce totuși o suflantă, ceea ce e o alegere de proiect, nu o cerință W2.

## Testele tester-ului

- **`supply.test.ts` 201-227, parcurgerea BFS: redundant.** Testul exhaustiv de la rândurile 178-199 verifică deja fiecare stare validă și fiecare închidere permisă. Deschiderea nu poate crea o stare nevalidă. Orice stare atinsă prin BFS e deci acoperită de primul test, iar BFS nu poate pica singur. Șterge-l.
- **`supply.test.ts` 160-169, `violations()`.** Repetă regulile din `canClose`. Prinde totuși scoaterea unui blocaj și e util, dar fii conștient că e oglinda implementării.
- **`supply.test.ts` 325-326.** `toBeGreaterThanOrEqual(0)` e redundant cu `near(...)` de dedesubt. `near` pinează și faptul că reactivul rămâne după tăierea CHP, adică o alegere de implementare (tester-ul a semnalat-o).
- **`drawings.test.ts` 138-157, lecțiile 11 și 12: testul nu verifică nimic.**
  - `SPEC_TAGS.network = []`, iar tag-urile `loops` ale lecțiilor 11 și 12 (ATS-001, SEQ-00x…) nu se potrivesc cu `SPEC_TAGS`. Filtrul le sare pe toate.
  - Aserțiunea `checked > 0` e aplicată doar pentru lecțiile 2 și 6. Lecțiile 11 și 12 trec indiferent de desen.
- **Lipsește testul `data-part` / `data-node`.** Niciun test nu verifică că fiecare `part` din lecțiile 11 și 12 (`mv, tr, lv, gen, vfd, ups`, respectiv `field, rio, plc, net, scada, safety`) există în desen. Highlight-ul din Parts/Control depinde de ele, iar un regex pe șir ajunge. Am verificat de mână că ele există acum.
- **Nu există test pentru N1/B2.** Fără DOM, e greu. Un test pur pe sursa de culoare (funcția care calculează `live` per net) ar prinde B2 dacă logica ar fi scoasă din `paint` într-o funcție în `supply.ts`.
- `openList` din `supply.test.ts` 25 se numește greșit: întoarce întreruptoarele închise. Doar cosmetic.
- Testele bune, care chiar pică la o schimbare de cod: valorile de control din `demand`, auto-stările, fiecare `canClose` individual, `tripLossOfMains`, clamp-ul CHP prin `vi.doMock`, cifrele din `basis.test.ts`.

## Fișiere

- `D:\GridSim\wastewater\drawings\sld.ts` (B1, N4)
- `D:\GridSim\wastewater\ui.ts` (B2, N7)
- `D:\GridSim\wastewater\content.ts` (B3, N3, N8)
- `D:\GridSim\wastewater\power.ts` (N1, N6)
- `D:\GridSim\wastewater\drawings\network.ts` (N2)
- `D:\GridSim\wastewater\drawings\pidAir.ts`, `pidLift.ts` (N5)
- `D:\GridSim\tests\wastewater\supply.test.ts`, `drawings.test.ts`

---

## Decizia planner-ului (25-11-2026)

Cele trei blocante sunt corecte și reparate de planner (sub 30 de linii fiecare). Nu a urmat o a doua rundă de review.

- **B1:** câte un întreruptor pe fiecare a doua alimentare, pe bara B.
- **B2:** logica a ieșit în `liveNets` (`sim/supply.ts`), cu 3 teste. Segmentele din aval au netul barei (A sau B), nu nete noi: sub un întreruptor deschis conductorul e legat la bară, deci are tensiune dacă bara e vie prin cuplă.
- **B3:** textul spune 68 %, sau 50 % cu motorul pe biogaz.
- **N1:** UPS-801 și RIO sunt declarate în SV-001. **N2:** cutia spune că partea B e la fel. **N3:** afirmația restrânsă la pompe și suflante; nota P-402 clarificată. **N4:** 1000 A pe Q1-Q3, Dyn11, TN-S, eticheta izolată scoasă. **N5:** linie separată ZC-501 la valve, VFD în text, radarul deasupra apei. **N6:** nodul `field`. **N7:** doar `data-state`. **N8:** `assumed`.
- Nemodificate: săgețile de sens pe semnale, litera KS, contactorul doar în legendă, simbolul CO.
- Teste: BFS șters; testul gol pentru lecțiile 11 și 12 înlocuit cu `data-part`/`data-node`.
- Suita completă: 800/800; build și `verify-learn-page` trec.
