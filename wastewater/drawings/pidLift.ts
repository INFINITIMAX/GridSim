// P&ID of the inlet pumping station (lesson 2 and 12), 1000 x 700, ISA-5.1.
// Grid: title 12-56 | header y 150 | valves x of the pumps, MOV 195, check 240 | wet well x 130-500, y 250-450, water 300 |
// pumps at x 200, 320, 440, centre y 395, motors 431, drives 510 | signal buses y 575 (network) and 600 (hard-wired) |
// instruments at x 590 (LSHH 240, LIT 360, XA 470), controllers LIC 710, SIC 830 (y 360), KS 710 (y 470) |
// gas chain top left: fan (60, 130), AE-102 (150, 100) | legend 618-700.

import { bubble, check, circle, fan, flow, g, junction, mov, motor, path, pump, rect, tag, txt, valve, vfd, frame } from "./symbols";

const X = [200, 320, 440] as const;
const NAMES = ["P-101A", "P-101B", "P-101C"] as const;

function wave(x: number, y: number, n: number): string {
  return path(`M${x} ${y}q10 -6 20 0${"t20 0".repeat(n - 1)}`, "lead");
}

export function renderPidLift(): string {
  let s = "";
  s += txt(20, 34, "P&ID: inlet pumping station", "start", 22, "tx b");
  s += txt(980, 30, "ISA-5.1", "end", 15, "tx m");
  s += path("M20 56H980");

  // sewer, rack and wet well
  s += txt(20, 308, "Sewer", "start", 15, "tx b");
  s += path("M20 320H96M116 320H150", "pipe") + flow(60, 320) + flow(140, 320);
  s += g(rect(96, 290, 20, 60) + path("M101 290V350M106 290V350M111 290V350"), { "data-part": "rack" });
  s += txt(106, 368, "Rack");
  s += g(path("M130 250V450H500V250") + wave(134, 300, 18) + txt(135, 470, "Wet well", "start"), { "data-part": "well" });

  // pumps with their drives and the discharge lines
  X.forEach((x, i) => {
    s += path(`M${x} 375V150`, "pipe");
    s += g(pump(x, 395) + tag(x - 8, 345, NAMES[i] ?? "", "end") + motor(x, 431), { "data-tag": NAMES[i] ?? "", "data-part": "pumps" });
    s += path(`M${x} 445V499`);
    s += g(check(x, 240, -90), { "data-part": "valves" });
    s += g(mov(x, 195, true), { "data-tag": "MOV-101", "data-part": "valves" });
    s += g(vfd(x, 510) + txt(x - 20, 516, "VFD", "end"), { "data-part": "mcc" });
  });
  s += junction(320, 150) + junction(440, 150);
  s += txt(244, 199, "MOV-101", "start", 15, "tg");

  // header with the flow meter
  s += path("M200 150H700", "pipe") + flow(640, 150) + txt(712, 155, "To screens", "start", 15, "tx b");
  s += g(rect(570, 140, 20, 20) + path("M580 119V140"), { "data-tag": "FIT-101" });
  s += bubble(580, 95, "FIT", "101", false, "FIT-101");

  // level instruments, the pump protection and the controllers
  s += g(bubble(590, 240, "LSHH", "101", false, "LSHH-101") + path("M566 240H530V270H488", "sig-e") + circle(488, 270, 4, "ln"), { "data-part": "level" });
  s += g(bubble(590, 360, "LIT", "101", false, "LIT-101") + path("M566 360H530V286H488", "sig-e") + circle(488, 286, 4, "ln"), { "data-part": "level" });
  s += bubble(590, 470, "XA", "101", true, "XA-101") + path("M566 470H482V431H454", "sig-e") + txt(590, 514, "same for A, B and C", "middle", 13, "tx m");
  s += bubble(710, 360, "LIC", "101", true, "LIC-101") + path("M614 360H684", "sig-e");
  s += bubble(830, 360, "SIC", "101", true, "SIC-101") + path("M734 360H804", "sig-d");
  s += bubble(710, 470, "KS", "101", true, "KS-101") + path("M710 444V386", "sig-d");

  // signals to the drives: network (dotted) and hard-wired high-high float (dashed)
  s += path("M830 386V575H194M194 575V521M314 575V521M434 575V521", "sig-d") + junction(314, 575) + junction(434, 575);
  s += path("M614 240H940V600H206M206 600V521M326 600V521M446 600V521", "sig-e") + junction(326, 600) + junction(446, 600);

  // gas detection and the fan of the well
  s += g(fan(60, 130) + tag(60, 92, "FN-101") + path("M60 150V232H160V252", "pipe") + flow(60, 200, 90), { "data-tag": "FN-101" });
  s += g(bubble(150, 100, "AE", "102", false, "AE-102") + path("M150 124V218H180V262", "sig-e") + circle(180, 262, 4, "ln") + path("M126 104L78 118", "sig-e"));

  // legend
  s += txt(20, 618, "Symbols", "start", 15, "tx b");
  s += path("M20 638H60", "pipe") + txt(68, 643, "Process pipe", "start");
  s += path("M170 638H210", "sig-e") + txt(218, 643, "Hard-wired signal", "start");
  s += path("M350 638H390", "sig-d") + txt(398, 643, "PLC or network signal", "start");
  s += valve(30, 682) + txt(48, 687, "Gate valve", "start");
  s += check(150, 682) + txt(166, 687, "Check valve", "start");
  s += mov(280, 682) + txt(298, 687, "Motor valve", "start");
  s += pump(410, 676) + txt(436, 681, "Pump", "start");
  s += circle(600, 662, 24) + path("M576 662H624") + txt(640, 667, "Field instrument", "start");
  s += rect(786, 636, 52, 52) + circle(812, 662, 24) + path("M788 662H836") + txt(850, 667, "In the PLC or on screen", "start");

  return frame(1000, 700, s);
}
