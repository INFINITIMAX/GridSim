// Desenele SVG ale lecțiilor 2, 6, 11, 12: structură, etichete, întreruptoare, rețea. Șiruri pure, fără DOM.
// Listele de etichete sunt scrise de mână după docs/wastewater/spec.md, "Drawings".
import { describe, expect, it } from "vitest";
import { LESSONS } from "../../wastewater/content";
import type { DrawingId } from "../../wastewater/content";
import { DRAWINGS } from "../../wastewater/drawings/index";
import { EVENTS, IO_AREAS } from "../../wastewater/power";

const IDS: DrawingId[] = ["sld", "pid-lift", "pid-air", "network"];
const VIEWBOX: Record<DrawingId, [number, number]> = { sld: [1000, 860], "pid-lift": [1000, 700], "pid-air": [1000, 700], network: [1000, 760] };

/** Prefixele de etichetă enumerate în spec pentru fiecare desen (pentru potrivire pe prefix a lui data-tag). */
const SPEC_TAGS: Record<DrawingId, string[]> = {
  sld: ["P-101", "B-501", "P-601", "UV-701", "UV-702", "P-402", "MCC-1", "MCC-2", "MCC-3", "SV-001", "UPS"],
  "pid-lift": ["P-101", "MOV-101", "FIT-101", "LIT-101", "LSHH-101", "LIC-101", "SIC-101", "KS-101", "XA-101", "AE-102", "FN-101"],
  "pid-air": ["B-501", "FSL-501", "PIT-501", "PIC-501", "FCV-501", "FCV-502", "FCV-503", "FIT-501", "FIT-502", "FIT-503", "FIC-501", "FIC-502", "FIC-503", "AIT-501", "AIC-501", "ZC-501", "AIT-502"],
  network: [],
};

const svgOf = (id: DrawingId) => DRAWINGS[id].render();
const dataTags = (svg: string) => [...svg.matchAll(/data-tag="([^"]*)"/g)].map((m) => m[1]!);
const hasTag = (svg: string, prefix: string) => dataTags(svg).some((t) => t.startsWith(prefix));

/** Corpul unui `<g>` care începe la `start`, cu numărarea adâncimii. */
function groupAt(svg: string, start: number): string {
  const re = /<g[\s>]|<\/g>/g;
  re.lastIndex = start;
  let depth = 0;
  for (let m = re.exec(svg); m; m = re.exec(svg)) {
    depth += m[0].startsWith("</") ? -1 : 1;
    if (depth === 0) return svg.slice(start, m.index + m[0].length);
  }
  throw new Error("grup <g> neînchis");
}

describe("DRAWINGS", () => {
  it("are exact cele patru desene, cu id-ul egal cu cheia și titlu nevid", () => {
    expect(Object.keys(DRAWINGS).sort()).toEqual([...IDS].sort());
    for (const id of IDS) {
      expect(DRAWINGS[id].id).toBe(id);
      expect(DRAWINGS[id].title.trim()).not.toBe("");
    }
    expect(new Set(IDS.map((id) => DRAWINGS[id].title)).size).toBe(4);
  });
});

describe.each(IDS)("desenul %s: structură", (id) => {
  const svg = svgOf(id);

  it("începe cu <svg și are viewBox-ul din spec, atât în câmp cât și în șir", () => {
    expect(svg.startsWith("<svg")).toBe(true);
    expect(DRAWINGS[id].viewBox).toEqual(VIEWBOX[id]);
    expect(svg).toMatch(new RegExp(`viewBox="0 0 ${VIEWBOX[id][0]} ${VIEWBOX[id][1]}"`));
    expect(svg.trimEnd().endsWith("</svg>")).toBe(true);
  });

  it("etichetele <g> sunt echilibrate", () => {
    const open = (svg.match(/<g[\s>]/g) ?? []).length;
    const close = (svg.match(/<\/g>/g) ?? []).length;
    expect(open).toBeGreaterThan(0);
    expect(open).toBe(close);
  });

  it("niciun font-size sub 13", () => {
    expect((svg.match(/<text\b/g) ?? []).length, "controlul testului: desenul are text").toBeGreaterThan(5);
    for (const m of svg.matchAll(/font-size\s*[=:]\s*["']?(\d+(?:\.\d+)?)/g)) {
      expect(Number(m[1]), `font-size ${m[1]}`).toBeGreaterThanOrEqual(13);
    }
  });
});

describe.each(["sld", "pid-lift", "pid-air"] as DrawingId[])("desenul %s: etichetele din spec", (id) => {
  const svg = svgOf(id);
  it.each(SPEC_TAGS[id])("conține data-tag %s", (tag) => {
    expect(hasTag(svg, tag), `lipsește data-tag cu prefixul ${tag}; găsite: ${dataTags(svg).join(", ")}`).toBe(true);
  });
});

describe("SLD", () => {
  const svg = svgOf("sld");

  it("exact cinci întreruptoare Q1, Q2, Q3, QG, QC, fiecare cu lamă deschisă și închisă", () => {
    const heads = [...svg.matchAll(/<g\b[^>]*data-breaker="([^"]+)"[^>]*>/g)];
    expect(heads.map((m) => m[1]).sort()).toEqual(["Q1", "Q2", "Q3", "QC", "QG"]);
    expect((svg.match(/data-breaker=/g) ?? []).length).toBe(5);
    for (const h of heads) {
      const body = groupAt(svg, h.index!);
      expect(body, `${h[1]}: .b-open`).toMatch(/class="[^"]*\bb-open\b/);
      expect(body, `${h[1]}: .b-closed`).toMatch(/class="[^"]*\bb-closed\b/);
    }
  });

  it("conductoare (path.wire) pentru rețelele A, B, T1, T2, GEN, CHP", () => {
    const nets = new Set<string>();
    for (const m of svg.matchAll(/<path\b[^>]*>/g)) {
      if (!/class="[^"]*\bwire\b/.test(m[0])) continue;
      const net = /data-net="([^"]*)"/.exec(m[0])?.[1];
      if (net) nets.add(net);
    }
    expect([...nets].sort()).toEqual(["A", "B", "CHP", "GEN", "T1", "T2"]);
  });

  it("P-101 și B-501 au câte trei plecări, P-601 două; apare marcajul „changeover”", () => {
    expect(dataTags(svg).filter((t) => t.startsWith("P-101")).length).toBeGreaterThanOrEqual(3);
    expect(dataTags(svg).filter((t) => t.startsWith("B-501")).length).toBeGreaterThanOrEqual(3);
    expect(dataTags(svg).filter((t) => t.startsWith("P-601")).length).toBeGreaterThanOrEqual(2);
    expect(svg.toLowerCase()).toContain("changeover");
  });

  it("puterile nominale din spec apar pe desen: 630 kVA, 400 kVA, 127 kW", () => {
    expect(svg).toMatch(/630\s*kVA/);
    expect(svg).toMatch(/400\s*kVA/);
    expect(svg).toMatch(/127\s*kW/);
  });
});

describe("rețeaua", () => {
  const svg = svgOf("network");
  const nodes = [...svg.matchAll(/data-node="([^"]*)"/g)].map((m) => m[1]!);

  it("are un nod pentru fiecare `node` folosit în EVENTS", () => {
    const used = new Set(Object.values(EVENTS).flatMap((e) => e.steps.map((s) => s.node)));
    expect(used.size, "controlul testului: EVENTS folosește noduri").toBeGreaterThanOrEqual(6);
    for (const n of used) expect(nodes, `nod lipsă: ${n}`).toContain(n);
  });

  it("nodurile sunt doar din lista din spec", () => {
    const allowed = new Set(["field", "rio", "plc", "net", "scada", "safety", "operator"]);
    for (const n of nodes) expect(allowed.has(n), `nod necunoscut: ${n}`).toBe(true);
  });

  it("conține numele celor șase zone IO_AREAS", () => {
    expect(IO_AREAS).toHaveLength(6);
    for (const a of IO_AREAS) expect(svg, a.name).toContain(a.name);
  });
});

describe("etichetele lecțiilor 2 și 6 apar în desenele lor", () => {
  /** Primul token al etichetei, tăiat la „..” (FCV-501..503 -> FCV-501); „UPS-101” rămâne întreg. */
  const first = (tag: string) => tag.split(/\s+/)[0]!.split("..")[0]!;

  it.each([2, 6])("lecția %i", (n) => {
    const l = LESSONS.find((x) => x.n === n)!;
    expect(l.drawings?.length, "lecția are desene").toBeGreaterThan(0);
    let checked = 0;
    for (const id of l.drawings!) {
      const svg = svgOf(id);
      for (const x of [...l.loads, ...l.loops]) {
        const tok = first(x.tag);
        if (!SPEC_TAGS[id].some((s) => tok === s || tok.startsWith(s) || s.startsWith(tok))) continue;
        checked++;
        expect(hasTag(svg, tok), `L${n} ${x.tag} în ${id}`).toBe(true);
      }
    }
    expect(checked, "controlul testului: s-a verificat ceva").toBeGreaterThan(0);
  });
});

describe("piesele lecțiilor 11 și 12 se pot aprinde în primul desen", () => {
  it.each([11, 12])("lecția %i", (n) => {
    const l = LESSONS.find((x) => x.n === n)!;
    const svg = svgOf(l.drawings![0]!);
    for (const p of l.parts) expect(svg, p.part).toMatch(new RegExp(`data-(part|node)="${p.part}"`));
  });
});
