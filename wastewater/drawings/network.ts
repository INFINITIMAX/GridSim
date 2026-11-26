// Control network and I/O (lesson 12), 1000 x 760. Layers from the top, y: office 70-102 | outer firewall 118-140 | DMZ 146-196 |
// inner firewall 204-226 | operators and historian 244-290 | operations bus 314 | SCADA servers 338-384 | plant network 404 |
// PLC pair 424-474 | control ring 498-542 | ring switches 532-552 | remote I/O 600-656 | field devices 692-728.
// Columns, x: RIO i at 20 + 136 i, 128 wide (centres 84, 220, 356, 492, 628, 764) | servers and PLCs 230-380 and 470-620 |
// UPS 30-190 | safety panel 852-980. Zones (IEC 62443) are light dashed boxes; labels sit at their right or bottom edge.

import { IO_AREAS } from "../power";
import { frame, g, junction, path, rect, tag, txt } from "./symbols";

type NodeId = "field" | "rio" | "plc" | "net" | "scada" | "safety" | "operator";

function box(x: number, y: number, w: number, h: number, line1: string, node: NodeId, line2?: string): string {
  const cx = x + w / 2;
  const text = line2
    ? txt(cx, y + h / 2 - 3, line1, "middle", 15, "tx b") + txt(cx, y + h / 2 + 15, line2, "middle", 13, "tx m")
    : txt(cx, y + h / 2 + 5, line1, "middle", 15, "tx b");
  return g(rect(x, y, w, h) + text, { "data-node": node });
}

export function renderNetwork(): string {
  let s = "";
  s += txt(20, 34, "Control network and I/O", "start", 22, "tx b");
  s += txt(980, 30, "IEC 62443 zones: light dashed boxes", "end", 15, "tx m");
  s += path("M20 56H980");

  // zones
  s += rect(10, 62, 980, 48, "zone") + txt(980, 90, "Office zone", "end", 13, "tx m");
  s += rect(10, 146, 980, 50, "zone") + txt(980, 176, "DMZ", "end", 13, "tx m");
  s += rect(10, 236, 980, 158, "zone") + txt(980, 262, "Supervisory zone", "end", 13, "tx m");
  s += rect(10, 414, 830, 332, "zone") + txt(92, 592, "Control zone", "start", 13, "tx m");

  // office and remote access, outer firewall, DMZ, inner firewall
  s += box(295, 70, 120, 32, "Office network", "net") + box(425, 70, 120, 32, "Remote access", "net");
  s += path("M355 102V118M485 102V118");
  s += box(330, 118, 240, 22, "Firewall", "net");
  s += path("M385 140V154M515 140V154");
  s += box(325, 154, 120, 34, "Historian copy", "net") + box(455, 154, 120, 34, "Remote gateway", "net");
  s += path("M385 188V204M515 188V204");
  s += box(330, 204, 240, 22, "Firewall", "net");

  // operations level
  s += path("M420 226V314");
  s += box(30, 244, 110, 46, "Operator 1", "operator") + box(155, 244, 110, 46, "Operator 2", "operator") + box(280, 244, 110, 46, "Engineering", "operator") + box(450, 244, 110, 46, "Historian", "scada");
  s += path("M85 290V314M210 290V314M335 290V314M505 290V314M85 314H545") + junction(420, 314);
  s += txt(600, 319, "Operations network", "start", 13, "tx m");
  s += path("M305 314V338M545 314V338");
  s += box(230, 338, 150, 46, "SCADA server A", "scada") + box(470, 338, 150, 46, "SCADA server B", "scada");

  // plant network and the PLC pair
  s += path("M305 384V424M545 384V424M305 404H545") + junction(305, 404) + junction(545, 404);
  s += txt(640, 408, "Plant network", "middle", 13, "tx m");
  s += box(230, 424, 150, 50, "PLC A", "plc") + box(470, 424, 150, 50, "PLC B", "plc");
  s += path("M380 449H470", "sig-d") + txt(425, 443, "sync", "middle", 13, "tx m");

  // UPS
  s += g(rect(30, 424, 160, 50) + tag(110, 442, "UPS-801 A/B") + txt(110, 462, "A side drawn, B same"), { "data-tag": "UPS-801" });
  s += path("M190 449H230M210 449V361H230M110 474V498", "pipe") + junction(210, 449);

  // control ring, switches, remote I/O and field devices
  s += g(path("M62 498H798a22 22 0 0 1 0 44H62a22 22 0 0 1 0 -44Z") + txt(425, 526, "Control ring", "middle", 15, "tx b"), { "data-node": "net" });
  s += path("M305 474V498M545 474V498");
  IO_AREAS.forEach((a, i) => {
    const x = 20 + 136 * i;
    const cx = x + 64;
    s += g(rect(cx - 20, 532, 40, 20) + txt(cx, 547, "SW"), { "data-node": "net" });
    s += path(`M${cx} 552V600`);
    s += g(rect(x, 600, 128, 56) + tag(cx, 619, a.id) + txt(cx, 640, a.name), { "data-node": "rio", "data-tag": a.id });
    s += path(`M${cx} 656V692`);
    s += box(x, 692, 128, 36, "Field devices", "field");
  });

  // hard-wired safety panel straight to the field devices
  s += box(852, 600, 128, 56, "Hard-wired", "safety", "safety panel");
  s += path("M916 656V738H84M84 738V728M220 738V728M356 738V728M492 738V728M628 738V728M764 738V728", "sig-e") + txt(926, 700, "no PLC", "start", 13, "tx m");

  // legend
  s += path("M650 432H690") + txt(698, 437, "Network link", "start");
  s += path("M650 450H690", "sig-e") + txt(698, 455, "Hard-wired signal", "start");
  s += path("M650 468H690", "pipe") + txt(698, 473, "Power from the UPS", "start");
  s += txt(650, 489, "SW: ring switch", "start");

  return frame(1000, 760, s);
}
