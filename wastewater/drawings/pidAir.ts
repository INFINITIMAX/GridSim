// P&ID of the aeration air (lesson 6 and 12), 1000 x 700, ISA-5.1.
// Rows (y): 185, 345, 505 for blowers, tanks 3, 4, 5 and their valves. Grid (x): intake filter 60-110 | suction manifold 150 |
// blowers 240 | check valves 320 | header 400 (blow-off up from 185) | PIT 470, PIC 580 | distribution header 620 |
// signal bus 640 | FCV and FIC 680 | FE and FIT 760 | tanks 860-980. AIT-501 (800, 590), AIC-501 (680, 590), ZC-501 (580, 470),
// AIT-502 (920, 600). Legend 618-700.

import { bubble, check, circle, cv, fan, flow, g, junction, mov, path, rect, tag, txt, valve, frame } from "./symbols";

const ROWS = [185, 345, 505] as const;
const BLOWERS = ["B-501A", "B-501B", "B-501C"] as const;
const TANKS = ["Tank 3", "Tank 4", "Tank 5"] as const;

export function renderPidAir(): string {
  let s = "";
  s += txt(20, 34, "P&ID: aeration air", "start", 22, "tx b");
  s += txt(980, 30, "ISA-5.1", "end", 15, "tx m");
  s += path("M20 56H980");

  // intake, suction manifold, blowers, check valves, header
  s += txt(20, 335, "Air in", "start", 15, "tx b") + path("M20 345H60M110 345H150", "pipe") + flow(40, 345);
  s += g(rect(60, 315, 50, 60) + path("M70 315L100 375M80 315L110 365M60 325L90 375"), { "data-part": "filter" }) + txt(85, 394, "Intake filter");
  s += path("M150 185V505M400 185V505", "pipe") + junction(150, 345) + junction(400, 345);
  ROWS.forEach((y, i) => {
    s += path(`M150 ${y}H216M260 ${y}H400`, "pipe") + flow(190, y);
    s += g(fan(240, y) + tag(240, y + 42, BLOWERS[i] ?? ""), { "data-tag": BLOWERS[i] ?? "", "data-part": "blowers" });
    s += check(320, y);
  });

  // blow-off valve against surge
  s += path("M290 185V125", "pipe") + flow(290, 140, -90) + txt(300, 118, "To atmosphere, one per blower", "start");
  s += g(mov(290, 165, true), { "data-tag": "FSL-501" });
  s += bubble(390, 150, "FSL", "501", false, "FSL-501") + path("M366 158H325", "sig-e");

  // header pressure
  s += g(path("M400 345H620M620 185V505", "pipe") + junction(620, 345), { "data-part": "header" });
  s += bubble(470, 240, "PIT", "501", false, "PIT-501") + path("M446 240H400");
  s += g(bubble(580, 240, "PIC", "501", true, "PIC-501") + path("M494 240H554", "sig-e"), { "data-part": "plc" });
  s += path("M580 214V86H240V165", "sig-d") + txt(410, 78, "speed to the drives (VFD) of all blowers", "middle", 13, "tx m");
  s += g(bubble(580, 470, "ZC", "501", true, "ZC-501") + path("M580 266V444M606 470H630M630 160V480M630 160H668M630 320H668M630 480H668", "sig-d"), { "data-part": "plc" });

  // tank branches: valve, flow meter, tank with diffusers
  ROWS.forEach((y, i) => {
    const n = 501 + i;
    s += path(`M620 ${y}H860`, "pipe") + flow(650, y) + junction(620, y);
    s += g(cv(680, y) + tag(680, y + 38, `FCV-${n}`), { "data-tag": `FCV-${n}`, "data-part": "avalves" });
    s += g(rect(750, y - 10, 20, 20) + path(`M760 ${y - 51}V${y - 10}`), { "data-tag": `FIT-${n}` });
    s += bubble(760, y - 75, "FIT", String(n), false, `FIT-${n}`);
    s += g(bubble(680, y - 75, "FIC", String(n), true, `FIC-${n}`), { "data-part": "plc" });
    s += path(`M736 ${y - 75}H706`, "sig-e") + path(`M680 ${y - 49}V${y - 34}`, "sig-d") + path(`M640 ${y - 75}H654`, "sig-d") + junction(640, y - 75);
    s += txt(920, y - 41, TANKS[i] ?? "", "middle", 15, "tx b");
    s += path(`M860 ${y - 35}V${y + 55}H980V${y - 35}`) + path(`M864 ${y - 20}q8 -5 16 0${"t16 0".repeat(6)}`, "lead");
    s += path(`M860 ${y}H915V${y + 40}M880 ${y + 40}H950`, "pipe");
    [890, 915, 940].forEach((x) => {
      s += circle(x, y + 47, 4, "ln");
    });
  });
  s += path("M640 590V110", "sig-d") + junction(640, 270) + junction(640, 430);

  // oxygen loop
  s += bubble(800, 590, "AIT", "501", false, "AIT-501") + path("M824 590H842V520H872", "sig-e") + circle(872, 520, 4, "ln") + path("M776 590H706", "sig-e");
  s += g(bubble(680, 590, "AIC", "501", true, "AIC-501") + path("M654 590H640", "sig-d"), { "data-part": "plc" });
  s += bubble(920, 600, "AIT", "502", false, "AIT-502") + path("M944 600H966V520H950", "sig-e") + circle(950, 520, 4, "ln") + txt(920, 642, "optional", "middle", 13, "tx m");

  // legend
  s += txt(20, 618, "Symbols", "start", 15, "tx b");
  s += path("M20 638H60", "pipe") + txt(68, 643, "Process pipe", "start");
  s += path("M170 638H210", "sig-e") + txt(218, 643, "Hard-wired signal", "start");
  s += path("M350 638H390", "sig-d") + txt(398, 643, "PLC or network signal", "start");
  s += valve(30, 682) + txt(48, 687, "Gate valve", "start");
  s += check(150, 682) + txt(166, 687, "Check valve", "start");
  s += cv(280, 682) + txt(298, 687, "Control valve", "start");
  s += fan(410, 676) + txt(436, 681, "Blower", "start");
  s += circle(600, 662, 24) + path("M576 662H624") + txt(640, 667, "Field instrument", "start");
  s += rect(786, 636, 52, 52) + circle(812, 662, 24) + path("M788 662H836") + txt(850, 667, "In the PLC or on screen", "start");

  return frame(1000, 700, s);
}
