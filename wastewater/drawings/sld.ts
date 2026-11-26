// Single-line diagram of the plant power supply (lesson 11), 1000 x 860, IEC 60617.
// Grid (y): title 12-60 | feeder text 80 | MV cubicles 112-236 | arrester 252-292 | transformers 282-340 (centre 311) |
// breakers Q1, Q2, QG, QC centre 372 | interlock lane 400 | buses 430 | feeder breakers centre 462 | changeover 491-509 |
// starter 529-551 or board 522-602 | motor centre 592 | tags 630 (even) and 664 (odd) | notes 722-738 | legend 762-840.
// Grid (x): bus A 20-480 with feeders at 44 + 56 i; tie Q3 at 510; bus B 540-980 with feeders at 574 + 56 i.
// T1 chain x = 120, generator chain x = 330, CHP chain x = 640, T2 chain x = 860.

import { arrester, board, breaker, bus, contactor, circle, ct, frame, g, generator, ground, junction, motor, path, rect, tag, transformer, txt, vfd, wire } from "./symbols";

/** Fixed (not switchable in the sim) circuit breaker symbol: closed blade and cross. */
function fixedBreaker(x: number, y: number): string {
  return g(`<circle class="jn" cx="${x}" cy="${y - 16}" r="2.6"/><circle class="jn" cx="${x}" cy="${y + 16}" r="2.6"/>${path(`M${x} ${y + 16}V${y - 16}`)}${path(`M${x - 5} ${y - 14}L${x + 5} ${y - 4}M${x + 5} ${y - 14}L${x - 5} ${y - 4}`)}`);
}

interface Feeder {
  tag: string;
  kind: "vfd" | "board";
  label: string;
  kW: string;
  part?: string;
  /** Changeover: a second feed from the other bus. */
  co?: true;
}

const FEEDERS_A: readonly Feeder[] = [
  { tag: "P-101A", kind: "vfd", label: "", kW: "45 kW" },
  { tag: "B-501A", kind: "vfd", label: "", kW: "110 kW" },
  { tag: "P-601A", kind: "vfd", label: "", kW: "7.5 kW" },
  { tag: "UV-701", kind: "board", label: "UV", kW: "15 kW" },
  { tag: "MCC-1", kind: "board", label: "MCC", kW: "" },
  { tag: "UPS-101", kind: "board", label: "UPS", kW: "1 kW", part: "ups" },
  { tag: "B-501C", kind: "vfd", label: "", kW: "110 kW", co: true },
  { tag: "P-101C", kind: "vfd", label: "", kW: "45 kW", co: true },
];

const FEEDERS_B: readonly Feeder[] = [
  { tag: "P-101B", kind: "vfd", label: "", kW: "45 kW" },
  { tag: "B-501B", kind: "vfd", label: "", kW: "110 kW" },
  { tag: "P-601B", kind: "vfd", label: "", kW: "7.5 kW" },
  { tag: "P-402", kind: "vfd", label: "", kW: "7.5 kW" },
  { tag: "UV-702", kind: "board", label: "UV", kW: "15 kW" },
  { tag: "MCC-2", kind: "board", label: "MCC", kW: "" },
  { tag: "MCC-3", kind: "board", label: "MCC", kW: "" },
  { tag: "SV-001", kind: "board", label: "SV", kW: "24 kW" },
];

function feeder(f: Feeder, x: number, i: number, net: string): string {
  const start = f.kind === "vfd" ? 529 : 522;
  const bottom = f.kind === "vfd" ? 606 : 602;
  let s = wire(`M${x} 430V446`, net) + fixedBreaker(x, 462);
  if (f.co) {
    s += wire(`M${x} 478V491`, net) + rect(x - 12, 491, 24, 18) + txt(x, 504, "CO") + wire(`M${x} 509V${start}`, net);
  } else {
    s += wire(`M${x} 478V${start}`, net);
  }
  if (f.kind === "vfd") {
    s += g(vfd(x, 540), { "data-part": "vfd" }) + wire(`M${x} 551V578`, net) + motor(x, 592);
  } else {
    const b = board(x, 522, 44, 80, f.label);
    s += f.part ? g(b, { "data-part": f.part }) : b;
  }
  const even = i % 2 === 0;
  if (!even) s += path(`M${x} ${bottom}V648`, "lead");
  s += tag(x, even ? 630 : 664, f.tag);
  if (f.kW) s += txt(x, even ? 646 : 680, f.kW, "middle", 13, "tx m");
  return g(s, { "data-tag": f.tag });
}

/** One MV cubicle: breaker, current transformer, overcurrent relay and metering. */
function mvCubicle(x: number): string {
  const device = rect(x + 30, 160, 46, 20) + txt(x + 53, 175, "50/51") + rect(x + 30, 194, 46, 20) + txt(x + 53, 209, "kWh");
  const link = path(`M${x + 5} 186H${x + 16}M${x + 16} 170V204M${x + 16} 170H${x + 30}M${x + 16} 204H${x + 30}`, "dash");
  return g(
    rect(x - 60, 112, 160, 124, "dash") + txt(x + 8, 128, "MV switchgear", "start", 13, "tx m") + fixedBreaker(x, 150) + ct(x, 186) + device + link,
    { "data-part": "mv" },
  );
}

export function renderSld(): string {
  let s = "";
  // title block
  s += txt(20, 34, "Main power supply, single-line diagram", "start", 22, "tx b");
  s += txt(980, 30, "IEC 60617 · 20/0.4 kV · 50 Hz · TN-S", "end", 15, "tx m");
  s += txt(980, 50, "Normal state: Q1, Q2, QC closed; Q3, QG open", "end", 13, "tx m");
  s += path("M20 60H980", "ln");

  // utility feeders, MV cubicles, arrester
  s += txt(120, 80, "20 kV feeder 1", "middle", 15, "tx b") + txt(860, 80, "20 kV feeder 2", "middle", 15, "tx b");
  s += wire("M120 88V134", "T1") + wire("M120 166V282", "T1") + mvCubicle(120);
  s += wire("M860 88V134", "T2") + wire("M860 166V282", "T2") + mvCubicle(860);
  for (const [x, net] of [[120, "T1"], [860, "T2"]] as const) {
    s += wire(`M${x} 252H${x - 30}V256`, net) + arrester(x - 30, 256) + path(`M${x - 30} 274V284`) + ground(x - 30, 284);
  }

  // transformers
  s += g(transformer(120, 311) + tag(148, 296, "T1", "start") + txt(148, 314, "630 kVA", "start") + txt(148, 330, "20/0.4 kV", "start") + txt(148, 346, "Dyn11, uk 4 %", "start"), { "data-part": "tr" });
  s += g(transformer(860, 311) + tag(888, 296, "T2", "start") + txt(888, 314, "630 kVA", "start") + txt(888, 330, "20/0.4 kV", "start") + txt(888, 346, "Dyn11, uk 4 %", "start"), { "data-part": "tr" });

  // incomers
  s += wire("M120 340V356", "T1") + wire("M120 388V430", "A") + wire("M860 340V356", "T2") + wire("M860 388V430", "B");

  // generator and CHP
  s += g(generator(330, 250) + txt(362, 246, "400 kVA", "start") + txt(362, 262, "320 kW", "start") + txt(330, 208, "Standby generator"), { "data-part": "gen" });
  s += wire("M330 272V356", "GEN", true) + wire("M330 388V430", "A");
  s += generator(640, 250) + txt(672, 246, "CHP", "start", 15, "tx b") + txt(672, 262, "127 kW", "start") + txt(640, 208, "Biogas engine");
  s += wire("M640 272V356", "CHP") + wire("M640 388V430", "B");

  // interlock lane (hard-wired)
  s += path("M136 372V400H510V412", "dash") + path("M846 372V400H510", "dash") + path("M344 372V400", "dash");
  s += junction(344, 400) + junction(510, 400) + txt(420, 394, "interlock", "middle", 13, "tx m");

  // buses and the tie
  s += g(
    bus(20, 480, 430, "A") + bus(540, 980, 430, "B") + wire("M480 430H494", "A") + wire("M526 430H540", "B") + txt(24, 418, "BUS A", "start", 15, "tx b") + txt(976, 418, "BUS B", "end", 15, "tx b"),
    { "data-part": "lv" },
  );
  s += g(breaker(120, 372, "Q1", true) + breaker(860, 372, "Q2", true) + breaker(510, 430, "Q3", false, -90), { "data-part": "lv" });
  s += breaker(330, 372, "QG", false) + breaker(640, 372, "QC", true);
  s += tag(104, 376, "Q1", "end") + tag(878, 376, "Q2", "start") + tag(510, 462, "Q3") + txt(104, 392, "1000 A", "end", 13, "tx m") + txt(878, 392, "1000 A", "start", 13, "tx m") + txt(505, 478, "1000 A", "middle", 13, "tx m") + tag(314, 376, "QG", "end") + tag(624, 376, "QC", "end");

  // feeders and the second feed of the changeover units
  FEEDERS_A.forEach((f, i) => {
    s += feeder(f, 44 + 56 * i, i, "A");
  });
  FEEDERS_B.forEach((f, i) => {
    s += feeder(f, 574 + 56 * i, i, "B");
  });
  s += wire("M540 430V446M556 430V446", "B") + fixedBreaker(540, 462) + fixedBreaker(556, 462) + path("M540 478V486H398V500H392M556 478V500H448", "dot");

  // notes
  s += txt(20, 728, "MCC-1: headworks, primary settling, mixers. MCC-2: final settling, filter. MCC-3: sludge. P-601C and UV-703: as P-101C. P-402 A/B/C: all on bus B.", "start", 13, "tx m");
  s += txt(20, 744, "Ratings are motor ratings; UPS-101 and SV-001 show their load. Dotted: second feed of the changeover (CO) units. Fault level about 25 kA (transformer), 5 kA (generator).", "start", 13, "tx m");

  // legend
  s += txt(20, 770, "Symbols", "start", 15, "tx b");
  s += fixedBreaker(30, 800) + txt(52, 805, "Circuit breaker", "start");
  s += contactor(230, 800) + txt(252, 805, "Contactor (DOL)", "start");
  s += vfd(430, 800) + txt(452, 805, "Frequency converter", "start");
  s += motor(650, 800) + txt(672, 805, "Motor", "start");
  s += arrester(790, 791) + txt(806, 805, "Surge arrester", "start");
  s += rect(18, 823, 24, 18) + txt(30, 836, "CO") + txt(52, 837, "Changeover switch", "start");
  s += path("M218 832H248", "dash") + txt(256, 837, "Interlock, hard-wired", "start");
  s += path("M430 832H460", "dot") + txt(468, 837, "Second feed", "start");
  s += path("M650 832H680", "wire dead") + txt(688, 837, "No voltage", "start");
  s += circle(820, 832, 5, "ln") + txt(832, 837, "Current transformer", "start");

  return frame(1000, 860, s);
}
