# WW2 coder F (drawings): raport

Nu am rulat nimic. Nimic nu e verificat de compilator sau privit in browser.

## Fisiere create (toate in `wastewater/drawings/`)

- `symbols.ts`: helpere SVG (string-uri). Constantele de culoare, `frame(w,h,body)` (radacina `<svg class="dwg">` cu `<style>` scopat pe `.dwg`), text (`txt` 13+, `tag` mono 15), `wire`, `bus`, simboluri IEC (`breaker`, `contactor`, `vfd`, `motor`, `board`, `transformer`, `generator`, `ground`, `arrester`, `ct`) si ISA-5.1 (`valve`, `check`, `mov`, `cv`, `pump`, `fan`, `bubble`, `flow`).
- `sld.ts` (`renderSld`, 1000x860), `pidLift.ts` (`renderPidLift`, 1000x700), `pidAir.ts` (`renderPidAir`, 1000x700), `network.ts` (`renderNetwork`, 1000x760). Fiecare are grila de coordonate in comentariul de sus.
- `index.ts`: `interface Drawing`, `DRAWINGS: Record<DrawingId, Drawing>`. Titluri scurte pentru butoane: "Single line", "P&ID inlet", "P&ID air", "Network".

## Contract pentru H (stilare si stare)

- Intreruptoare: `<g data-breaker="Q1" data-state="closed|open">` cu `.b-closed` si `.b-open` in interior. **Vizibilitatea o decide atributul `data-state`** (CSS din SVG: `[data-state="closed"] .b-open{display:none}` si invers). H trebuie sa schimbe `data-state`, nu o clasa. Stare implicita: Q1, Q2, QC inchise; Q3, QG deschise.
- Conductori: `<path class="wire" data-net="A|B|T1|T2|GEN|CHP">`; mort = clasa `dead` (implicit moarte: GEN, adica generatorul si QG->bus). Bare: `<path class="bus" data-net="A|B">` (si ele iau `dead`, stilul exista). Segmentele dintre Q1 si bara A au `data-net="T1"`, dintre Q2 si bara B `T2`, dintre QG si bara `GEN`, dintre QC si bara `CHP`; tie: `A` (stanga) si `B` (dreapta). Feederele de sub bare au netul barei.
- `.hl` pus pe orice element/grup coloreaza cu accent liniile si textul din el.
- `data-tag`: tag-uri exact ca in `content.ts`/`power.ts`, dar cu litera unitatii (`P-101A`, `B-501C`, `UV-701`, `UV-702`, `UPS-101`, `MCC-1`, `SV-001`, `FCV-501`, `FIT-502`, `LIC-101`...). Potrivirea e prefix pe primul token al randului (`P-101` din `P-101 A/B/C` e prefix al `P-101A`). **Nu se potrivesc**: `MX-401..404`, `UV-701..703`, `FCV-501..503`, `RIO-1..6` (primul token e mai lung decat tag-ul din desen) si `UPS-801 A/B` cu `data-tag="UPS-801"` (acesta e prefix, merge). H sa decida regula inversa (tag-ul din desen e prefix al tokenului) sau sa accepte ca acelea nu se aprind in desen.
- `data-part`: SLD: `mv`, `tr`, `lv`, `gen`, `vfd`, `ups`. pid-lift: `rack`, `well`, `pumps`, `valves`, `mcc` (VFD-urile), `level`. pid-air: `filter`, `blowers`, `header`, `avalves`, `plc`. In pid-lift/pid-air partile `level`/`plc` nu acopera toate bulele; `data-part="plc"` e doar pe controllere (PIC, FIC, ZC, AIC). Partea `vfd` in pid-air si `plc`/`probe`/`header` din lectia 6 nu au 1:1 element peste tot (`vfd` nu e desenat in pid-air).
- Retea: `data-node` = `field`, `rio`, `plc`, `net`, `scada`, `safety`, `operator` pe grupurile de blocuri (inelul, switch-urile, firewall-urile, DMZ, office = `net`; Historian = `scada`; Engineering = `operator`). RIO au si `data-tag="RIO-1"`... si UPS `data-tag="UPS-801"`.

## Decizii care nu erau in task

- Intreruptoarele de feeder (sub bare) si cele din cubiculele MV sunt simboluri fixe fara `data-breaker` (doar Q1, Q2, Q3, QG, QC sunt comutabile).
- MCC-1/2/3 nu au kW pe desen (suma nu e in date); o nota de jos spune ce alimenteaza. UPS-101 si SV-001 arata sarcina, nu putere nominala (nota o spune).
- Feederele cu "changeover" (B-501C, P-101C, pe bara A) au o cutie "CO" si o a doua alimentare punctata de la bara B.
- Contactorul (DOL) apare doar in legenda SLD: nicio ramura din lista data nu e DOL direct, ele sunt in MCC.
- pid-lift: pompele submersibile au motor "M" in cerc, VFD sub put, cutie "VFD" numita; LSHH-101 e cablat dashed direct la cele trei VFD, SIC-101 prin magistrala punctata. XA-101 e legat doar la motorul P-101C (restul "la fel"), KS-101 legat de LIC-101.
- pid-air: PIC-501 are un singur fir punctat catre blowerul A (text: "speed to the drives of all blowers"); ZC-501 si AIC-501 sunt legate la aceeasi magistrala punctata cu FIC-501..503 (simplificare: fara sageti de directie).
- Retea: UPS alimenteaza PLC A, serverul SCADA A si inelul (nu toate cutiile, ca sa nu aglomerez); "A/B" din eticheta spune redundanta.
- Textul din bule (litere + numar pe doua randuri, 15 mono) nu repeta tag-ul intreg intr-un singur sir; pentru cautare dupa text folositi `data-tag`.

## Ce nu am facut

- Nu am atins nimic in afara `wastewater/drawings/`.
- N-am verificat IEC/ISA pe baza unei surse, doar din ce stiu. Simboluri de revizuit de un electrician: intreruptorul (crucea pe lama), contactorul (arc pe lama, aprox.), "CO" (casuta, nu simbol standard), arrester (casuta cu sageata).

## De verificat de planner

- `npx tsc --noEmit` (strict, `noUncheckedIndexedAccess`; am folosit `?? ""` la tablourile indexate).
- Randare reala a celor 4 desene la ~690 px latime: text suprapus (cele mai strans: bulele cu 4 litere `LSHH`, etichete feeder-e SLD cu pitch 56 si 15 px mono, legenda de jos din SLD), lungimea textelor din cutii (`Inlet and headworks`, `feeds PLC, network, servers`).
- Incrucisari de linii in pid-lift (bus-urile 575/600 spre VFD) si pid-air (magistrala x=640) sunt intentionate, dar de privit.
- `frame` da `width`/`height` in px pe `<svg>`; H poate sa le scoata sau sa le suprascrie din CSS pentru zoom.
