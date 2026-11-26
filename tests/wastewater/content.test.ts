// Datele lecțiilor /wastewater/: structură, surse, iconițe, coerența sarcinilor electrice.
// Fără node:fs: spec.md vine prin ?raw, iconițele prin import.meta.glob (doar cheile, nu se încarcă fișierele).
import { describe, expect, it } from "vitest";
import { LESSONS, TITLES, UNLOCKED } from "../../wastewater/content";
import type { Note, WwLesson } from "../../wastewater/content";
import spec from "../../docs/wastewater/spec.md?raw";

const ICON_FILES = import.meta.glob("/node_modules/@phosphor-icons/core/assets/regular/*.svg");
const ICON_NAMES = new Set(Object.keys(ICON_FILES).map((k) => k.slice(k.lastIndexOf("/") + 1, -".svg".length)));

/** Codurile W definite în tabelul „Sources” din spec.md (rândurile `| W7 | ...`). */
const DEFINED_W = new Set([...spec.matchAll(/^\|\s*(W\d+)\s*\|/gm)].map((m) => m[1]!));
const ALLOWED_SRC = new Set(["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8", "W9", "W10", "W11", "std", "calc", "assumed"]);
const VALID_DRAWINGS = ["sld", "pid-lift", "pid-air", "network"];

function notes(l: WwLesson): Note[] {
  return [...l.rows, ...l.parts];
}
/** Toate listele `src` ale unei lecții, cu o etichetă pentru mesaje. */
function srcLists(l: WwLesson): { what: string; src: string[] }[] {
  return [
    { what: "intro", src: l.intro.src },
    { what: "zone", src: l.zone.src },
    ...l.rows.map((r) => ({ what: `row ${r.label}`, src: r.src })),
    ...l.parts.map((p) => ({ what: `part ${p.label}`, src: p.src })),
    ...l.loads.map((x) => ({ what: `load ${x.tag}`, src: x.src })),
    ...l.loops.map((x) => ({ what: `loop ${x.tag}`, src: x.src })),
  ];
}

describe("structura lecțiilor", () => {
  it("12 titluri distincte, nevide; 12 lecții construite", () => {
    expect(TITLES).toHaveLength(12);
    expect(new Set(TITLES).size).toBe(12);
    for (const t of TITLES) expect(t.trim()).not.toBe("");
    expect(UNLOCKED).toBe(12);
    expect(LESSONS).toHaveLength(12);
  });

  it("lecția 11 = Power supply (scena electrical, sim supply), lecția 12 = Automation (control, events)", () => {
    const [l11, l12] = [LESSONS[10]!, LESSONS[11]!];
    expect([l11.title, l11.scene, l11.sim]).toEqual(["Power supply", "electrical", "supply"]);
    expect([l12.title, l12.scene, l12.sim]).toEqual(["Automation", "control", "events"]);
  });

  it("desenele: id-uri valide, fără duplicate; lecțiile 2, 6, 11, 12 au exact desenele din spec, restul niciunul", () => {
    const EXPECTED: Record<number, string[]> = {
      2: ["pid-lift"],
      6: ["pid-air"],
      11: ["sld"],
      12: ["network", "pid-air", "pid-lift"],
    };
    for (const l of LESSONS) {
      const ids = [...(l.drawings ?? [])];
      for (const id of ids) expect(VALID_DRAWINGS, `L${l.n}: desen "${id}"`).toContain(id);
      expect(new Set(ids).size, `L${l.n}: desene duplicate`).toBe(ids.length);
      expect(ids.sort(), `L${l.n}`).toEqual(EXPECTED[l.n] ?? []);
    }
  });

  it("lecția n are n = poziția + 1 și titlul TITLES[n-1]", () => {
    LESSONS.forEach((l, i) => {
      expect(l.n).toBe(i + 1);
      expect(l.title).toBe(TITLES[i]);
    });
  });

  it.each(LESSONS.map((l) => l.n))("lecția %i: 4-8 piese cu id-uri unice, rânduri, sarcini și bucle nevide", (n) => {
    const l = LESSONS[n - 1]!;
    expect(l.parts.length).toBeGreaterThanOrEqual(4);
    expect(l.parts.length).toBeLessThanOrEqual(8);
    const ids = l.parts.map((p) => p.part);
    for (const id of ids) expect(id, `L${n}: id lipsă`).toBeTruthy();
    expect(new Set(ids).size, `L${n}: id-uri duplicate`).toBe(ids.length);
    expect(l.rows.length).toBeGreaterThan(0);
    // Lecția 11 își ia sarcinile din PLANT_LOADS (tabelul întreg), nu din `loads`.
    if (n !== 11) expect(l.loads.length).toBeGreaterThan(0);
    expect(l.loops.length).toBeGreaterThan(0);
    expect(l.intro.text.trim()).not.toBe("");
    expect(l.zone.text.trim()).not.toBe("");
  });

  it.each(LESSONS.map((l) => l.n))("lecția %i: fiecare part din sarcini și bucle există printre piesele lecției", (n) => {
    const l = LESSONS[n - 1]!;
    const ids = new Set(l.parts.map((p) => p.part));
    for (const x of l.loads) expect(ids.has(x.part), `L${n} load ${x.tag}: part "${x.part}"`).toBe(true);
    for (const x of l.loops) expect(ids.has(x.part), `L${n} loop ${x.tag}: part "${x.part}"`).toBe(true);
  });
});

describe("surse", () => {
  it("controlul testului: spec.md definește exact W1..W11 (altfel verificarea de mai jos ar fi oarbă)", () => {
    expect([...DEFINED_W].sort()).toEqual(["W1", "W10", "W11", "W2", "W3", "W4", "W5", "W6", "W7", "W8", "W9"]);
  });

  it.each(LESSONS.map((l) => l.n))("lecția %i: fiecare src e W1-W11, calc sau assumed, și nu e gol", (n) => {
    for (const { what, src } of srcLists(LESSONS[n - 1]!)) {
      expect(src.length, `L${n} ${what}: src gol`).toBeGreaterThan(0);
      for (const s of src) expect(ALLOWED_SRC.has(s), `L${n} ${what}: src "${s}"`).toBe(true);
    }
  });

  it.each(LESSONS.map((l) => l.n))("lecția %i: fiecare cod W folosit are rând în tabelul Sources din spec.md", (n) => {
    for (const { what, src } of srcLists(LESSONS[n - 1]!)) {
      for (const s of src) if (/^W\d+$/.test(s)) expect(DEFINED_W.has(s), `L${n} ${what}: ${s} nedefinit în spec`).toBe(true);
    }
  });

  it("o sarcină etichetată doar `assumed` nu invocă un standard în `basis`", () => {
    const STANDARD = /\b(W\d+|IEC|ISO|IEEE|NFPA|BSM1|EPA|Ten States|directive|decree|standard)\b|\bEN\s?\d/i;
    let checked = 0;
    for (const l of LESSONS) {
      for (const x of l.loads) {
        if (x.src.length === 1 && x.src[0] === "assumed") {
          checked++;
          expect(x.basis, `L${l.n} ${x.tag}`).not.toMatch(STANDARD);
        }
      }
    }
    expect(checked, "controlul testului: există sarcini doar-assumed").toBeGreaterThan(10);
  });
});

describe("iconițe", () => {
  it("controlul testului: glob-ul găsește iconițele Phosphor", () => {
    expect(ICON_NAMES.size).toBeGreaterThan(500);
    expect(ICON_NAMES.has("drop")).toBe(true);
  });

  it.each(LESSONS.map((l) => l.n))("lecția %i: fiecare iconiță folosită are fișier svg", (n) => {
    for (const note of notes(LESSONS[n - 1]!)) {
      expect(ICON_NAMES.has(note.icon), `L${n} "${note.label}": icon "${note.icon}"`).toBe(true);
    }
  });
});

describe("sarcinile din lecția 1 revin identic în lecțiile următoare", () => {
  // Scris de mână: prefix de tag -> kW. Aceeași mașină, același număr, în toate lecțiile unde apare.
  const SAME: [prefix: string, kW: number][] = [
    ["P-101", 45],
    ["B-501", 110],
    ["P-601", 7.5],
    ["UV-701", 15],
    ["CF-901", 37],
  ];

  it.each(SAME)("%s are %f kW în lecția 1", (prefix, kW) => {
    const hit = LESSONS[0]!.loads.filter((x) => x.tag.startsWith(prefix));
    expect(hit).toHaveLength(1);
    expect(hit[0]!.kW).toBe(kW);
  });

  it.each(SAME)("%s: toate aparițiile în lecțiile 2-12 au aceiași kW, cel puțin una există", (prefix, kW) => {
    const later = LESSONS.slice(1).flatMap((l) => l.loads.filter((x) => x.tag.startsWith(prefix)).map((x) => ({ n: l.n, tag: x.tag, kW: x.kW })));
    expect(later.length, `${prefix} nu apare în lecțiile următoare`).toBeGreaterThan(0);
    for (const x of later) expect(x.kW, `L${x.n} ${x.tag}`).toBe(kW);
  });
});
