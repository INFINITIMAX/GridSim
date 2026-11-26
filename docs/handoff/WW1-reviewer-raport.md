# WW1: reviewer report (transcribed in full by the planner, 25-11-2026)

# WW1: verdict reviewer

**Verdict: RESPINS.** Există un singur punct blocant, o greșeală de conținut într-un rând scris de planner. Se repară dintr-o linie, în `content.ts`. Nu e nevoie să se reia ciclul coder/tester. Dacă planner-ul îl corectează, restul lucrării se poate accepta.

Nu am rulat nimic (nu am unelte pentru asta). Tot ce spun vine din citirea codului și din compararea cu `data/refs/wastewater/*.txt`. Nu pot confirma că `learn/` e neatins: n-am `git diff`. Citind `wastewater/**`, nu am găsit nicio dependență care să fi cerut o modificare în `learn/`. Sursele W8, W9, W10 și W11 nu au copie locală, deci afirmațiile care le citează nu sunt verificate.

## Blocant

1. **`wastewater/content.ts`, linia 408 (lecția 9, rândul "Warm").** Textul e "29–38 °C for the usual (mesophilic) digestion", sursa citată e W2. Ten States Standards, `tss.txt` linia 4920, dă "85°F to 95°F (29 °C to 35 °C)". Cifra 38 nu apare în W2. La interviu, un inginer care deschide sursa vede o discrepanță. Corecție: "29–35 °C", sau păstrezi 38 și treci o altă sursă, dar atunci nu mai e W2.

## Ne-blocant: conținut

2. Ce am verificat în sursele locale și e corect:
   - EU 2024/3019: BOD₅ 25, COD 125, N 10, P 0,7 mg/L pentru 10.000–150.000 p.e.
   - Ten States: 12 schimburi de aer pe oră, Class I Div 1, UV cu cel puțin două bănci în serie, 30 mW·s/cm², dezinfecție continuă la pană, debit grit 3–8 cfm/ft (4,7–12,4 L/s·m), timp de retenție 3–5 min, o treime din BOD la 41 m³/m²·zi, retur 50–150 %, cel mai mare pompă scoasă din uz, UPS și date logate.
   - BSM1: 385 m³/zi, vârstă de nămol de 9 zile, 1.500 m², 4 m, 55.338 m³/zi.
   - DOE: pompare plus aerare, două treimi până la trei sferturi din energie; aerarea 50 % sau mai mult.
   - Miskolc: decretul dă Zona 0 în interiorul gazometrului, IEC 60079-10-1 dă Zona 2.
   - Calculele: 41,9 kW, 9,2 kW, 177,7 kW, 127 kW, 44,4 kW, 10,2 kW la grit, 15,36 mJ/cm² și 2 bănci. Toate se potrivesc cu simulatoarele.
3. Atribuiri la W2 pe care sursa nu le susține. Afirmațiile sunt rezonabile și nu sunt greșite, dar eticheta ar trebui să fie `assumed`:
   - `content.ts` L3, bucla LDIC-201, "rake starts on level difference, timer, high level". Nu am găsit nimic similar în `tss.txt`.
   - `content.ts` L2, bucla LIC-101, secvența de pornire a pompelor. W2 cere doar alternarea pompelor, care e acoperită în KS-101.
4. `content.ts`, L1, bucla "FIC-601" (return sludge) e aceeași buclă cu "FFIC-601" din L7. Tag-urile ar trebui să fie identice.
5. `content.ts`, L2, rândul "Peak 2,500 m³/h" e citat W1. Specificația spune că 60.000 m³/zi e citit de pe grafic, nu o valoare tabelată. Ar merita un "about" sau tag-ul `calc`.
6. `settling.ts` și `ui.ts`: `PEAK_LIMIT = 81` e capătul de sus al intervalului 1.500–2.000 gpd/ft². Nota de subsol din 72.21 spune că peste 1.500 gpd/ft² (61 m³/m²·zi) eficiența de îndepărtare a BOD scade semnificativ. Cu 2 bazine, 78,9 apare ca "Within the limit". Un inginer atent va întreba de 61. Recomandare: o notă în lecția 4 sau un avertisment între 61 și 81. Planner-ul a ales explicit 81 în spec, deci nu blochează.
7. `ras.ts`: limita de 171 kg/m²·zi din Ten States se aplică încărcării de vârf (debitul maxim zilnic plus returul maxim). Simulatorul o compară cu debitul mediu. E mai blând decât norma. Merită o notă sub rezultate. Mai mult, sliderul de retur începe de la 25 %, iar W2 cere minimum 50 % pentru nitrificare.
8. `content.ts`, L10: intervalul "0,23–2,0 kWh/m³" e atribuit W11 (compendiul EPA). Specificația spune că numerele vin dintr-o lucrare RSC citată în compendiu. Nu e greșit, dar atribuirea e aproximativă.
9. `content.ts` L5, rândul `AIR` (units "-", 0 kW, "Feeder") e un placeholder. Încarcă tabelul de putere fără să spună nimic.

## Ne-blocant: cod (coderii A–E)

10. Verificări făcute, toate trec:
    - **Formulele simulatoarelor** din `wastewater/sim/*` corespund spec-ului. Am recalculat de mână: 18,3 mm, 25,78 kW, 6393,9 g/m³ (xr), 184,46 și 9,2 mJ/cm².
    - **Cheile `set`** din `ui.ts` sunt exact cele din spec, iar fiecare scenă le citește.
    - **Anchor-urile:** pentru toate cele 10 scene, cheile din `anchors` și id-urile din `reg()` acoperă toate `part`-urile din `content.ts`. Am verificat manual, inclusiv `anoxic`, `scum` și `weir` din `primary.ts`, și `polish` din `plant.ts`.
    - **Iconițele** din conținut sunt toate în tabelul `ICONS` din `ui.ts`.
    - **Scenele** sunt cache-uite și reutilizate la schimbarea lecției, nu se creează geometrie pe frame (`InstancedMesh`), iar DOM-ul simulatorului se reface complet. Nu am văzut scurgeri.
    - **Configurațiile** (`vite.config.ts`, `vitest.config.ts`, `tsconfig.json`) conțin doar ce s-a cerut.
11. Cod în plus, fără impact, de curățat dacă planner-ul vrea:
    - `uv.ts` exportă `avgIntensity` și `TARGET_MJ`; nu le folosește nimeni din afară, iar `ui.ts` scrie "30 mJ/cm²" de mână.
    - `aeration.ts` exportă `VOL`, folosit doar acolo.
    - `KLA_MAX = 240` apare și în `doloop.ts`, și în `ui.ts`.
    - `BENCH_KWHD = 3341.4` e scris de mână în `ui.ts`.
    - `plant.ts`, `pointAt` face `.clone()` pe cadru în timpul picăturii (5 vectori pe cadru; nu e geometrie, dar se putea evita).
    - `crit-B` din `style.css` folosește un galben deschis (`#fbf0d3`). E o culoare nouă față de paletă, mică.
12. Deviații față de brief făcute de planner, toate rezonabile: pasul sliderului de debit la lift e 10 în loc de 50, iar maximul MLSS e 6.000. Coderul E a lăsat fără țeavă digestor–centrifugă și fără capac la thickener (raportat de el). Coderul D a lăsat fără tag-uri pe valvele de aer și fără scum skimmer în secondary (raportat).

## Teste (tester)

13. Teste redundante:
    - `sims.test.ts`, "orice pereche adiacentă inversată pică" (liniile 42–48) e inclus integral în testul cu toate cele 28 de perechi (liniile 32–40). De șters.
    - La doloop se suprapun trei teste: "începe la C = 2 și kLa = 84", "sarcină 1 rămâne 2.00/84" și "primele 5 eșantioane". Al doilea și al treilea acoperă aproape tot ce face primul.
    - La lift, `pumpPowerKW(2500) = 2 × pumpPowerKW(1250)` și testul de 83,84 kW pentru 2500 verifică aceeași valoare.
14. Raportul tester-ului spune că testul de saturație prinde lipsa anti-windup-ului. Nu e adevărat. Cu doTrace, sarcina urcă o singură dată și nu revine, deci integrala care crește sau nu în saturație nu schimbă niciun eșantion vizibil. Testul pică doar dacă lipsește clamp-ul. Anti-windup-ul din `doloop.ts` (liniile 38–39) e cerut de spec, dar nu poate fi verificat prin acest API. Nu e un test care "trece mereu", ci un test care promite mai mult decât face. De corectat în raport, nu în cod.
15. Testul "perturbația vine abia la 5 min" (liniile 267–273) ar trece și dacă pasul ar fi la 4 min exact, pentru că eșantionul din minutul 4 se scrie înaintea actualizării. E slab la limita exactă, dar prinde mutări mari.
16. Goluri neacoperite:
    - Nu există niciun test că numerele din `content.ts` (41,9 kW, 9,2 kW, 177,7 kW, 127 kW, 44,4 kW) coincid cu cele din simulatoare. Aici e riscul de "cifre care nu se potrivesc", exact ce contează la interviu. Un test de ~10 linii care cere ca `basis` să conțină valoarea rotunjită din `sim/*` ar prinde-o.
    - `content.test.ts` verifică doar că iconița există ca fișier svg în Phosphor. Nu verifică tabelul `ICONS` din `ui.ts`, unde un nume lipsă dă un buton fără iconiță (acum nu lipsește niciunul, am verificat).
    - Nimic nu verifică acoperirea `STEP_LABELS` față de `WATER_ORDER`. O cheie lipsă arată id-ul brut pe card. Tester-ul a notat singur golul.
    - Nu există teste pentru `ui.ts`, `main.ts` sau scene; e conform brief-ului (fără three, fără DOM). Contractul anchor/highlight rămâne verificat doar manual, de mine acum.
17. Testele bune, cu valoare reală: verificările BSM1 (3341,4; 240; 388,17; 1,9554; 80,42), pragul `< 20` la mixing (19,99 vs 20), `perPumpHz` la 1251, plafonarea la 4 bănci UV, parametrii impliciți și expliciți la biogas, `pumpKW` independent de recuperare la RO, controlul "spec.md definește exact W1..W11" din `content.test.ts`, și testul "doar `assumed` nu invocă standard în basis" cu controlul `checked > 10`. Fiecare pică la o schimbare concretă de formulă sau de date.

## Ce rămâne planner-ului

Corectează punctul 1 (blocant). Punctele 3, 4 și 9 sunt tot în `content.ts` și se fac în același pas. Punctele 6 și 7 sunt decizii de conținut: spune dacă adaugi o notă. Punctele 13 și 16 pot merge într-o rundă mică la tester, fără să atingă codul coder-ilor. Punctul 14 cere doar corectarea raportului tester-ului.

---

## Decizia planner-ului (25-11-2026)

- **1 (blocant): nu se aplică, constatarea e greșită.** W2 §84.531 (`tss.txt` liniile 5130–5132) spune exact „85°F to 100°F (29 °C to 38 °C) where optimum mesophilic digestion is required”. Linia 4920 citată de reviewer e din §84.32 (dimensionarea minimă a rezervorului, 29–35 °C). Textul și sursa rămân. Fără punctul blocant, lucrarea e acceptată de planner.
- 3, 4, 5, 8, 9: aplicate. La 3, LDIC-201 păstrează și W2: §61.151 cere pornirea la nivel mare când comanda e pe timer (`tss.txt` 4058–4064).
- 6: notă și verdict intermediar peste 61. 7: notă sub rezultate, returul pornește de la 50 %.
- UV: doza de 30 mJ/cm² la 65 % transmitanță e în W2 §104.5; sursa trece de la W10 la W2. §104.6 adăugat la alarme.
- 11: lăsat pentru curățenie ulterioară. 12: lăsat.
- 13: testul adiacent șters. 16: adăugat `tests/wastewater/basis.test.ts` (basis = simulator, STEP_LABELS = WATER_ORDER).
- 14: confirmat; raportul tester-ului promite prea mult despre anti-windup, testul verifică doar clamp-ul.
