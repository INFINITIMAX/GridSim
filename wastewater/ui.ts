// Page pieces of the wastewater page: lesson list, progress, panel with tabs, callouts, simulators. No three.js here.
import arrowCcw from "@phosphor-icons/core/assets/regular/arrow-counter-clockwise.svg?raw";
import arrowLineRight from "@phosphor-icons/core/assets/regular/arrow-line-right.svg?raw";
import arrowsClockwise from "@phosphor-icons/core/assets/regular/arrows-clockwise.svg?raw";
import arrowsOut from "@phosphor-icons/core/assets/regular/arrows-out-cardinal.svg?raw";
import arrowsVertical from "@phosphor-icons/core/assets/regular/arrows-vertical.svg?raw";
import batteryCharging from "@phosphor-icons/core/assets/regular/battery-charging.svg?raw";
import bell from "@phosphor-icons/core/assets/regular/bell.svg?raw";
import broadcast from "@phosphor-icons/core/assets/regular/broadcast.svg?raw";
import bug from "@phosphor-icons/core/assets/regular/bug.svg?raw";
import caretDown from "@phosphor-icons/core/assets/regular/caret-down.svg?raw";
import caretRight from "@phosphor-icons/core/assets/regular/caret-right.svg?raw";
import caretUp from "@phosphor-icons/core/assets/regular/caret-up.svg?raw";
import circuitry from "@phosphor-icons/core/assets/regular/circuitry.svg?raw";
import cloud from "@phosphor-icons/core/assets/regular/cloud.svg?raw";
import cpu from "@phosphor-icons/core/assets/regular/cpu.svg?raw";
import cube from "@phosphor-icons/core/assets/regular/cube.svg?raw";
import cylinder from "@phosphor-icons/core/assets/regular/cylinder.svg?raw";
import dropBold from "@phosphor-icons/core/assets/bold/drop-bold.svg?raw";
import drop from "@phosphor-icons/core/assets/regular/drop.svg?raw";
import dropHalf from "@phosphor-icons/core/assets/regular/drop-half.svg?raw";
import engine from "@phosphor-icons/core/assets/regular/engine.svg?raw";
import eyedropper from "@phosphor-icons/core/assets/regular/eyedropper.svg?raw";
import fan from "@phosphor-icons/core/assets/regular/fan.svg?raw";
import fire from "@phosphor-icons/core/assets/regular/fire.svg?raw";
import flame from "@phosphor-icons/core/assets/regular/flame.svg?raw";
import flask from "@phosphor-icons/core/assets/regular/flask.svg?raw";
import flowArrow from "@phosphor-icons/core/assets/regular/flow-arrow.svg?raw";
import funnel from "@phosphor-icons/core/assets/regular/funnel.svg?raw";
import gauge from "@phosphor-icons/core/assets/regular/gauge.svg?raw";
import gearSix from "@phosphor-icons/core/assets/regular/gear-six.svg?raw";
import gridFour from "@phosphor-icons/core/assets/regular/grid-four.svg?raw";
import lightning from "@phosphor-icons/core/assets/regular/lightning.svg?raw";
import lockSimple from "@phosphor-icons/core/assets/regular/lock-simple.svg?raw";
import minus from "@phosphor-icons/core/assets/regular/minus.svg?raw";
import monitor from "@phosphor-icons/core/assets/regular/monitor.svg?raw";
import network from "@phosphor-icons/core/assets/regular/network.svg?raw";
import percent from "@phosphor-icons/core/assets/regular/percent.svg?raw";
import pipe from "@phosphor-icons/core/assets/regular/pipe.svg?raw";
import play from "@phosphor-icons/core/assets/fill/play-fill.svg?raw";
import plugsConnected from "@phosphor-icons/core/assets/regular/plugs-connected.svg?raw";
import plus from "@phosphor-icons/core/assets/regular/plus.svg?raw";
import recycle from "@phosphor-icons/core/assets/regular/recycle.svg?raw";
import ruler from "@phosphor-icons/core/assets/regular/ruler.svg?raw";
import shieldCheck from "@phosphor-icons/core/assets/regular/shield-check.svg?raw";
import sliders from "@phosphor-icons/core/assets/regular/sliders.svg?raw";
import stack from "@phosphor-icons/core/assets/regular/stack.svg?raw";
import sun from "@phosphor-icons/core/assets/regular/sun.svg?raw";
import testTube from "@phosphor-icons/core/assets/regular/test-tube.svg?raw";
import thermometer from "@phosphor-icons/core/assets/regular/thermometer.svg?raw";
import trash from "@phosphor-icons/core/assets/regular/trash.svg?raw";
import warning from "@phosphor-icons/core/assets/regular/warning.svg?raw";
import waves from "@phosphor-icons/core/assets/regular/waves.svg?raw";
import wind from "@phosphor-icons/core/assets/regular/wind.svg?raw";
import type { CalloutItem } from "../learn/ui";
import { STEP_LABELS, type DrawingId, type Load, type Loop, type Note, type SimId, type WwLesson } from "./content";
import { DRAWINGS } from "./drawings/index";
import { EVENTS, GEN_KW, GEN_STEPS, PLANT_LOADS, type EventId } from "./power";
import { aerationKWhd, recyclePumpKWhd } from "./sim/aeration";
import { biogas } from "./sim/biogas";
import { blowerKW, doTrace, type DoSample } from "./sim/doloop";
import { isCorrectOrder, WATER_ORDER } from "./sim/order";
import { liftState, PUMP_M3H } from "./sim/lift";
import { rasState, SLR_LIMIT } from "./sim/ras";
import { roState } from "./sim/ro";
import { HIGH_ALARM_MM, RAKE_START_MM, screenLossMm } from "./sim/screen";
import { AVG_LIMIT, overflowRate, PEAK_LIMIT, Q_AVG } from "./sim/settling";
import { autoSupply, busSource, canClose, demand, ioTotals, liveNets, type Breaker, type Supply, tripLossOfMains } from "./sim/supply";
import { BANK_KW, BANKS, bankDose, banksNeeded } from "./sim/uv";

const ICONS: Record<string, string> = {
  "arrow-counter-clockwise": arrowCcw,
  "arrow-line-right": arrowLineRight,
  "arrows-clockwise": arrowsClockwise,
  "arrows-out-cardinal": arrowsOut,
  "arrows-vertical": arrowsVertical,
  "battery-charging": batteryCharging,
  bell,
  broadcast,
  bug,
  "caret-down": caretDown,
  "caret-right": caretRight,
  "caret-up": caretUp,
  circuitry,
  cloud,
  cpu,
  cube,
  cylinder,
  "drop-bold": dropBold,
  drop,
  "drop-half": dropHalf,
  engine,
  eyedropper,
  fan,
  fire,
  flame,
  flask,
  "flow-arrow": flowArrow,
  funnel,
  gauge,
  "gear-six": gearSix,
  "grid-four": gridFour,
  lightning,
  "lock-simple": lockSimple,
  minus,
  monitor,
  network,
  percent,
  pipe,
  play,
  "plugs-connected": plugsConnected,
  plus,
  recycle,
  ruler,
  "shield-check": shieldCheck,
  sliders,
  stack,
  sun,
  "test-tube": testTube,
  thermometer,
  trash,
  warning,
  waves,
  wind,
};

function icon(name: string): string {
  return `<span class="ic">${ICONS[name] ?? ""}</span>`;
}

/** Fills every `[data-icon]` under `root` with its SVG. */
export function hydrateIcons(root: ParentNode): void {
  for (const e of root.querySelectorAll<HTMLElement>("[data-icon]")) e.innerHTML = icon(e.dataset.icon ?? "");
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Number with thousands separators and a fixed number of decimals. */
const num = (v: number, d = 0) => v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

// ---------- sources ----------

const SOURCES: Record<string, string> = {
  W1: "BSM1 benchmark, Alex et al. (2008)",
  W2: "Ten States Standards (2014)",
  W3: "MPCA, reliability of activated sludge plants (2017)",
  W4: "EU Directive 2024/3019, Annex I",
  W5: "Tugyi, hazardous area classification, Univ. Miskolc",
  W6: "US DOE, Wastewater Treatment Data Guide (2017)",
  W7: "EPA, Primer for Municipal Wastewater Treatment Systems",
  W8: "TU Delft OCW, Urban Sewage Treatment",
  W9: "Univ. of Maryland Extension, Anaerobic Digestion Products",
  W10: "Texas TCEQ, chapter 217 subchapter L draft",
  W11: "EPA, Potable Reuse Compendium (2017)",
  std: "A named standard, text not read here",
  calc: "Calculated here from sourced numbers",
  assumed: "Typical value chosen for the concept, to be replaced by vendor data",
};

const chips = (src: readonly string[]) =>
  `<span class="srcs">${src.map((s) => `<span class="src" title="${esc(SOURCES[s] ?? s)}">${esc(s)}</span>`).join("")}</span>`;

// ---------- progress and lesson list ----------

export function renderProgress(host: HTMLElement, n: number): void {
  let segs = "";
  for (let i = 0; i < 12; i++) segs += `<i class="${i < n - 1 ? "on" : i === n - 1 ? "now" : ""}"></i>`;
  host.innerHTML = `<span class="h lab">Wastewater</span><span class="seg">${segs}</span><span class="mono num">${n} / 12</span>`;
}

export function buildLessonList(
  host: HTMLElement,
  titles: readonly string[],
  thumbs: readonly string[],
  unlocked: number,
  onSelect: (n: number) => void,
): void {
  host.innerHTML = "";
  titles.forEach((title, i) => {
    const n = i + 1;
    const locked = n > unlocked;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "card lesson" + (locked ? " lock" : "");
    b.dataset.n = String(n);
    if (locked) b.setAttribute("aria-disabled", "true");
    b.innerHTML =
      `<span class="num">${String(n).padStart(2, "0")}</span><img src="${thumbs[i] ?? ""}" alt="">` +
      `<span class="h">${esc(title)}</span>${icon(locked ? "lock-simple" : "caret-right")}`;
    b.addEventListener("click", () => {
      if (!locked) onSelect(n);
    });
    host.appendChild(b);
  });
}

// ---------- panel ----------

export type TabId = "overview" | "parts" | "power" | "control";

const CRIT_TITLES = {
  A: "A: on the standby generator",
  B: "B: minimum service on the generator",
  C: "C: waits for the mains",
} as const;

/** Duty units of "2+1" (2), "1" (1), "-" (0). */
const duty = (units: string): number => Number.parseInt(units, 10) || 0;

const row = (part: string | undefined, tag: string | undefined, lead: string, body: string) =>
  `<button type="button" class="partrow" data-part="${esc(part ?? "")}" data-tag="${esc(tag ?? "")}">${lead}<span>${body}</span></button>`;

const noteRow = (n: Note) =>
  row(n.part, undefined, icon(n.icon), `<span class="h">${esc(n.label)}</span><p>${esc(n.text)}${chips(n.src)}</p>`);

const loadRow = (l: Load) =>
  row(
    l.part,
    l.tag,
    `<span class="tag mono">${esc(l.tag)}</span>`,
    `<span class="h">${esc(l.name)}</span><span class="crit crit-${l.crit}" title="${CRIT_TITLES[l.crit]}">${l.crit}</span>` +
      `<p class="pw mono">${esc(l.units)} × ${l.kW} kW · ${esc(l.drive)}</p><p>${esc(l.basis)}${chips(l.src)}</p>`,
  );

const loopRow = (l: Loop) =>
  row(l.part, l.tag, `<span class="tag mono">${esc(l.tag)}</span>`, `<span class="h">${esc(l.label)}</span><p>${esc(l.text)}${chips(l.src)}</p>`);

const kwCell = (v: number, d = 1) => (v > 0 ? num(v, d) : "-");

/** Lesson 11: every load of the plant with its power on bus A, bus B and the generator. */
function plantTable(): string {
  const total = (k: "kWA" | "kWB" | "genKW") => PLANT_LOADS.reduce((s, l) => s + l[k], 0);
  const rows = PLANT_LOADS.map(
    (l) =>
      `<tr class="plrow" data-tag="${esc(l.tag)}"><td><span class="tag mono">${esc(l.tag)}</span><span class="h">${esc(l.name)}</span> <small>${esc(l.drive)}</small></td>` +
      `<td class="mono">${kwCell(l.kWA)}</td><td class="mono">${kwCell(l.kWB)}</td><td class="mono">${kwCell(l.genKW)}</td></tr>`,
  ).join("");
  const d = demand(autoSupply(true, true));
  return (
    `<table class="ptab"><thead><tr><th>Load</th><th>kW A</th><th>kW B</th><th>kW gen</th></tr></thead><tbody>${rows}</tbody>` +
    `<tfoot><tr><td class="h">Total</td><td class="mono">${kwCell(total("kWA"), 2)}</td><td class="mono">${kwCell(total("kWB"), 2)}</td><td class="mono">${kwCell(total("genKW"), 2)}</td></tr></tfoot></table>` +
    `<div class="sum"><span class="h">Both buses, storm peak</span><b class="mono">${num(d.kW, 2)} kW · ${num(d.kVA, 2)} kVA</b></div>`
  );
}

/** Text before the first space, and before ".." in a range: "P-101 A/B/C" gives "P-101", "UV-701..703" gives "UV-701". */
const tagPrefix = (tag: string) => (tag.split(" ")[0] ?? "").split("..")[0] ?? "";

export function renderPanel(body: HTMLElement, lesson: WwLesson, tab: TabId, onPart: (id: string | null, tag: string | null) => void): void {
  let html = "";
  if (tab === "overview") {
    html += `<div class="ttl h"><span>${esc(lesson.title)}</span></div>`;
    html += `<p>${esc(lesson.intro.text)}${chips(lesson.intro.src)}</p>`;
    for (const r of lesson.rows) {
      html += `<div class="feat">${icon(r.icon)}<span><b class="h">${esc(r.label)}</b> ${esc(r.text)}${chips(r.src)}</span></div>`;
    }
  } else if (tab === "parts") {
    html += lesson.parts.map(noteRow).join("");
  } else if (tab === "power") {
    html += `<div class="warn zone"><span class="h">Hazardous area</span>${esc(lesson.zone.text)}${chips(lesson.zone.src)}</div>`;
    if (lesson.sim === "supply") {
      html += plantTable();
    } else {
      const sum = lesson.loads.reduce((s, l) => s + (l.kW > 0 ? duty(l.units) * l.kW : 0), 0);
      html += lesson.loads.map(loadRow).join("");
      html += `<div class="sum"><span class="h">Duty load of this section</span><b class="mono">${num(sum, 1)} kW</b></div>`;
    }
  } else {
    html += lesson.loops.map(loopRow).join("");
  }
  body.innerHTML = html;

  let sel: HTMLElement | null = null;
  for (const r of body.querySelectorAll<HTMLElement>(".partrow, .plrow")) {
    r.addEventListener("click", () => {
      const same = sel === r;
      sel?.classList.remove("sel");
      sel = same ? null : r;
      sel?.classList.add("sel");
      onPart(sel ? (sel.dataset.part ?? null) : null, sel ? (sel.dataset.tag ?? null) : null);
    });
  }
}

/** Marks the part row that matches `id` (during the L1 run). */
export function setActiveStep(body: HTMLElement, id: string | null): void {
  for (const r of body.querySelectorAll<HTMLElement>(".partrow")) r.classList.toggle("act", id !== null && r.dataset.part === id);
}

// ---------- callouts ----------

export function createCallouts(host: HTMLElement, notes: readonly Note[]): CalloutItem[] {
  host.innerHTML = "";
  const items: CalloutItem[] = [];
  for (const n of notes) {
    const el = document.createElement("div");
    el.className = "card callout";
    el.dataset.part = n.part ?? "";
    el.innerHTML = `${icon(n.icon)}<div><div class="h">${esc(n.label)}</div><p>${esc(n.text)}</p></div>`;
    host.appendChild(el);
    items.push({ part: n.part ?? "", el });
  }
  return items;
}

// ---------- simulators ----------

export interface SimHooks {
  /** Sends the simulator state to the scene (keys as in the spec). */
  set(state: Record<string, number>): void;
  runDrop(onPart: (id: string) => void, onDone: () => void): void;
  /** Tells the panel which step the water is in. */
  onStep(id: string | null): void;
  /** Colours the single-line diagram with the breaker positions and live buses. */
  paintSupply(s: Supply): void;
  /** Marks a node (field, rio, plc, net, scada, safety, operator) in the open drawing. */
  markNode(node: string | null): void;
}

interface SliderSpec {
  name: string;
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  fmt: (v: number) => string;
}

interface OutSpec {
  key: string;
  label: string;
  accent?: boolean;
  /** Smaller text, for words instead of numbers. */
  txt?: boolean;
  wide?: boolean;
}

interface SimCfg {
  sub: string;
  sliders: SliderSpec[];
  /** Controls between the sliders and the outputs: checkbox, select, buttons. */
  extra?: string;
  outs: OutSpec[];
  /** Html under the outputs: warning box, notes. */
  tail: string;
  /** Runs after every change; `val` reads a control by its name (a checkbox gives 0 or 1). */
  update(val: (name: string) => number): void;
  /** Runs when Reset is pressed, before the controls go back to their first values. */
  onReset?(): void;
}

const sliderHtml = (s: SliderSpec) =>
  `<div class="sl"><div class="row"><label class="h" for="sim-${s.name}">${esc(s.label)}</label><b class="mono" data-val="${s.name}"></b></div>` +
  `<input type="range" id="sim-${s.name}" name="${s.name}" min="${s.min}" max="${s.max}" step="${s.step}" value="${s.value}"></div>`;

const checkHtml = (name: string, label: string, checked: boolean) =>
  `<label class="chk h"><input type="checkbox" name="${name}"${checked ? " checked" : ""}> ${esc(label)}</label>`;

const selectHtml = (name: string, label: string, options: [string, string][]) =>
  `<div class="sl"><div class="row"><label class="h" for="sim-${name}">${esc(label)}</label></div>` +
  `<select id="sim-${name}" name="${name}">${options.map(([v, t], i) => `<option value="${v}"${i === 0 ? " selected" : ""}>${esc(t)}</option>`).join("")}</select></div>`;

const outHtml = (o: OutSpec) =>
  `<div${o.wide ? ' class="wide"' : ""}><small class="h">${esc(o.label)}</small>` +
  `<div class="v mono${o.accent ? " accent" : ""}${o.txt || o.wide ? " txt" : ""}" data-out="${o.key}"></div></div>`;

const WARN = `<div class="warn" data-out="warn" role="alert" hidden></div>`;
const OK = `<div class="okline h" data-out="ok" role="status" hidden></div>`;
const note = (t: string) => `<div class="formula mono">${esc(t)}</div>`;

const resetBtn = `<button type="button" class="ibtn" data-reset aria-label="Reset">${icon("arrow-counter-clockwise")}</button>`;

const head = (sub: string, buttons: string) =>
  `<div class="top"><span class="h">Try it yourself</span><div class="btns">${buttons}</div></div><div class="sub h">${esc(sub)}</div>`;

function setOut(host: HTMLElement, key: string, text: string): void {
  const e = host.querySelector<HTMLElement>(`[data-out="${key}"]`);
  if (e) e.textContent = text;
}

/** Shows or hides a `data-out` box (warn or ok); the text is kept only while it is visible. */
function setBox(host: HTMLElement, key: "warn" | "ok", text: string, show: boolean): void {
  const e = host.querySelector<HTMLElement>(`[data-out="${key}"]`);
  if (!e) return;
  e.hidden = !show;
  e.textContent = show ? text : "";
}

/** Builds a simulator in `host`, wires every control and the Reset button, and runs `update` once. Returns a function that runs `update` again. */
function build(host: HTMLElement, cfg: SimCfg): () => void {
  host.innerHTML =
    head(cfg.sub, resetBtn) + cfg.sliders.map(sliderHtml).join("") + (cfg.extra ?? "") +
    `<div class="outs">${cfg.outs.map(outHtml).join("")}</div>` + cfg.tail;
  const inputs = [...host.querySelectorAll<HTMLInputElement | HTMLSelectElement>("input, select")];
  const val = (name: string): number => {
    const e = inputs.find((i) => i.name === name);
    return e instanceof HTMLInputElement && e.type === "checkbox" ? Number(e.checked) : Number(e?.value ?? 0);
  };
  const run = () => {
    for (const s of cfg.sliders) {
      const label = host.querySelector<HTMLElement>(`[data-val="${s.name}"]`);
      const input = inputs.find((i) => i.name === s.name);
      if (!label || !input) continue;
      label.textContent = s.fmt(Number(input.value));
      input.style.setProperty("--p", `${((Number(input.value) - s.min) / (s.max - s.min)) * 100}%`);
    }
    cfg.update(val);
  };
  for (const i of inputs) i.addEventListener("input", run);
  host.querySelector("[data-reset]")?.addEventListener("click", () => {
    cfg.onReset?.();
    for (const i of inputs) {
      if (i instanceof HTMLSelectElement) i.selectedIndex = Math.max(0, [...i.options].findIndex((o) => o.defaultSelected));
      else if (i.type === "checkbox") i.checked = i.defaultChecked;
      else i.value = i.defaultValue;
    }
    run();
  });
  run();
  return run;
}

const SHUFFLE = [5, 2, 7, 0, 4, 1, 6, 3];

function mountOrder(host: HTMLElement, hooks: SimHooks): void {
  host.innerHTML =
    head("Put the 8 steps in the order the water passes through them", `${resetBtn}<button type="button" class="ibtn run" data-run aria-label="Run">${icon("play")}</button>`) +
    `<ol class="order"></ol><div class="acts"><button type="button" class="act primary" data-check>Check</button><span class="verdict" role="status"></span></div>`;
  const list = host.querySelector<HTMLOListElement>(".order");
  const verdict = host.querySelector<HTMLElement>(".verdict");
  if (!list || !verdict) return;
  const cards = () => [...list.querySelectorAll<HTMLElement>("[data-order]")];
  const renumber = () =>
    cards().forEach((c, i) => {
      const n = c.querySelector(".n");
      if (n) n.textContent = String(i + 1);
    });
  const clearMarks = () => {
    verdict.textContent = "";
    for (const c of cards()) c.classList.remove("ok", "bad");
  };
  const buildList = () => {
    list.innerHTML = "";
    for (const k of SHUFFLE) {
      const id = WATER_ORDER[k] ?? "";
      const li = document.createElement("li");
      li.className = "ordcard";
      li.dataset.order = id;
      li.innerHTML =
        `<span class="n mono"></span><span class="h">${esc(STEP_LABELS[id] ?? id)}</span><span class="mv">` +
        `<button type="button" data-move="up" aria-label="Move up">${icon("caret-up")}</button>` +
        `<button type="button" data-move="down" aria-label="Move down">${icon("caret-down")}</button></span>`;
      list.appendChild(li);
    }
    renumber();
    clearMarks();
  };
  buildList();

  list.addEventListener("click", (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>("[data-move]");
    const li = btn?.closest<HTMLElement>("[data-order]");
    if (!btn || !li) return;
    if (btn.dataset.move === "up") {
      const prev = li.previousElementSibling;
      if (prev) list.insertBefore(li, prev);
    } else {
      const next = li.nextElementSibling;
      if (next) list.insertBefore(next, li);
    }
    renumber();
    clearMarks();
  });

  host.querySelector("[data-check]")?.addEventListener("click", () => {
    const ids = cards().map((c) => c.dataset.order ?? "");
    let right = 0;
    cards().forEach((c, i) => {
      const ok = ids[i] === WATER_ORDER[i];
      if (ok) right++;
      c.classList.toggle("ok", ok);
      c.classList.toggle("bad", !ok);
    });
    verdict.textContent = isCorrectOrder(ids) ? "Correct order." : `${right} of ${ids.length} in the right place. Try again.`;
  });

  host.querySelector("[data-reset]")?.addEventListener("click", buildList);

  const run = host.querySelector<HTMLButtonElement>("[data-run]");
  run?.addEventListener("click", () => {
    run.disabled = true;
    hooks.runDrop(
      (id) => hooks.onStep(id),
      () => {
        run.disabled = false;
        hooks.onStep(null);
      },
    );
  });
}

function mountLift(host: HTMLElement, hooks: SimHooks): void {
  build(host, {
    sub: "Size the inlet pumping",
    sliders: [{ name: "inflow", label: "Inflow", min: 0, max: 3000, step: 10, value: 770, fmt: (v) => `${num(v)} m³/h` }],
    extra: checkHtml("failed", "Pump A out of service", false),
    outs: [
      { key: "running", label: "Pumps running", txt: true },
      { key: "hz", label: "Speed of each" },
      { key: "power", label: "Power", accent: true },
      { key: "kwhm3", label: "Energy per m³" },
    ],
    tail: WARN + note(`Each pump ${num(PUMP_M3H)} m³/h at 8 m, 65 % efficient (assumed). Simplified: flow proportional to speed.`),
    update(val) {
      const inflow = val("inflow");
      const s = liftState(inflow, val("failed") === 1);
      const pumped = Math.min(inflow, 2 * PUMP_M3H);
      setOut(host, "running", `${s.running} of 3${s.standbyUsed ? ", C for A" : ""}`);
      setOut(host, "hz", `${s.perPumpHz.toFixed(0)} Hz`);
      setOut(host, "power", `${s.powerKW.toFixed(1)} kW`);
      setOut(host, "kwhm3", pumped > 0 ? `${(s.powerKW / pumped).toFixed(3)} kWh/m³` : "-");
      setBox(host, "warn", `Overflow: ${num(s.overflowM3h)} m³/h is more than the two pumps can lift.`, s.overflowM3h > 0);
      hooks.set({
        running: s.running,
        standby: s.standbyUsed ? 1 : 0,
        level: s.overflowM3h > 0 ? 1 : 0.2 + 0.6 * (pumped / (2 * PUMP_M3H)),
        overflow: s.overflowM3h > 0 ? 1 : 0,
      });
    },
  });
}

function mountScreen(host: HTMLElement, hooks: SimHooks): void {
  build(host, {
    sub: "Clog the screen",
    sliders: [
      { name: "flow", label: "Flow", min: 200, max: 2500, step: 50, value: 1250, fmt: (v) => `${num(v)} m³/h` },
      { name: "clog", label: "Blocked area", min: 0, max: 85, step: 1, value: 20, fmt: (v) => `${v} %` },
    ],
    outs: [
      { key: "dp", label: "Level difference", accent: true },
      { key: "rake", label: "Rake", txt: true },
    ],
    tail: WARN + note(`Channel 1.2 m wide, half open when clean (C = 0.7). Rake from ${RAKE_START_MM} mm and alarm at ${HIGH_ALARM_MM} mm: assumed.`),
    update(val) {
      const clog = val("clog") / 100;
      const dp = screenLossMm(val("flow"), clog);
      const raking = dp >= RAKE_START_MM;
      setOut(host, "dp", `${dp.toFixed(0)} mm`);
      setOut(host, "rake", raking ? "Running" : "Standby");
      setBox(host, "warn", "High level alarm: the water backs up in front of the screen.", dp >= HIGH_ALARM_MM);
      hooks.set({ clog, rake: raking ? 1 : 0 });
    },
  });
}

function mountSettling(host: HTMLElement, hooks: SimHooks): void {
  build(host, {
    sub: "Load the primary tanks",
    sliders: [{ name: "flow", label: "Flow", min: 10000, max: 60000, step: 1, value: Q_AVG, fmt: (v) => `${num(v)} m³/day` }],
    extra: selectHtml("tanks", "Tanks in service", [["2", "2"], ["1", "1"]]),
    outs: [
      { key: "sor", label: "Overflow rate", accent: true, txt: true },
      { key: "limit", label: "Limit", txt: true },
      { key: "verdict", label: "Verdict", wide: true },
    ],
    tail: WARN + note("Two tanks of Ø22 m. Average flow 18,446 m³/day, storm peak 60,000 m³/day (W1). Above 61 m³/m²·day at peak, less BOD is removed (W2)."),
    update(val) {
      const q = val("flow");
      const tanks = val("tanks");
      const sor = overflowRate(q, tanks);
      const avg = q <= Q_AVG;
      const limit = avg ? AVG_LIMIT : PEAK_LIMIT;
      setOut(host, "sor", `${sor.toFixed(1)} m³/m²·day`);
      setOut(host, "limit", `${limit} (${avg ? "average" : "peak"} flow)`);
      setOut(host, "verdict", sor <= limit ? (sor > 61 ? "Within the limit, but less BOD removed above 61" : "Within the limit") : "Above the limit");
      setBox(host, "warn", `The overflow rate is above ${limit} m³/m²·day: solids leave over the weir.`, sor > limit);
      hooks.set({ tanks });
    },
  });
}

const KLA_MAX = 240;
// recycle, return and waste flows of the benchmark, m3/day
const FLOWS = [55338, Q_AVG, 385] as const;
const BENCH_KWHD = 3341.4;

function mountAeration(host: HTMLElement, hooks: SimHooks): void {
  const kla = (name: string, label: string, value: number): SliderSpec => ({ name, label, min: 0, max: KLA_MAX, step: 1, value, fmt: (v) => `${v} /day` });
  build(host, {
    sub: "Set the air in the three aerated tanks",
    sliders: [kla("k3", "kLa, tank 3", 240), kla("k4", "kLa, tank 4", 240), kla("k5", "kLa, tank 5", 84)],
    outs: [
      { key: "kwhd", label: "Aeration" },
      { key: "kw", label: "Power" },
      { key: "kwhm3", label: "Per m³ treated", accent: true },
      { key: "pumps", label: "Recycle pumps" },
    ],
    tail: OK + note("Tanks 1 and 2 have no air. Per m³ is over the average inflow of 18,446 m³/day. Recycle pumps: fixed energy at the benchmark flows."),
    update(val) {
      const k3 = val("k3");
      const k4 = val("k4");
      const k5 = val("k5");
      const kwhd = aerationKWhd([0, 0, k3, k4, k5]);
      setOut(host, "kwhd", `${num(kwhd)} kWh/day`);
      setOut(host, "kw", `${(kwhd / 24).toFixed(1)} kW`);
      setOut(host, "kwhm3", `${(kwhd / Q_AVG).toFixed(3)} kWh/m³`);
      setOut(host, "pumps", `${num(recyclePumpKWhd(...FLOWS))} kWh/day`);
      setBox(host, "ok", "BSM1 open loop: 3,341 kWh/day", Math.abs(kwhd - BENCH_KWHD) <= 1);
      hooks.set({ k3: k3 / KLA_MAX, k4: k4 / KLA_MAX, k5: k5 / KLA_MAX });
    },
  });
}

// the traces of lesson 6: time 0..180 min on x; DO 0..4 mg/L and kLa 0..240 per day on the same height
const TRACE = { w: 300, h: 150, left: 36, right: 12, top: 12, bottom: 28 };
const traceX = (i: number, span = 180) => TRACE.left + (i / span) * (TRACE.w - TRACE.left - TRACE.right);
const traceY = (f: number) => TRACE.top + (1 - Math.min(1, Math.max(0, f))) * (TRACE.h - TRACE.top - TRACE.bottom);
const traceLabel = (x: number, y: number, anchor: string, text: string, cls = "") =>
  `<text${cls ? ` class="${cls}"` : ""} x="${x}" y="${y}" text-anchor="${anchor}">${text}</text>`;

function traceHtml(): string {
  const base = TRACE.h - TRACE.bottom;
  const right = TRACE.w - TRACE.right;
  return (
    `<svg class="curve" data-curve viewBox="0 0 ${TRACE.w} ${TRACE.h}" role="img" aria-label="Dissolved oxygen and kLa against time">` +
    `<path class="ax" d="M${TRACE.left} ${TRACE.top} V${base} H${right}"/>` +
    `<path class="ref" d="M${TRACE.left} ${traceY(0.5)} H${right}"/><path class="line" d=""/><path class="line2" d=""/>` +
    traceLabel(TRACE.left - 5, base + 3, "end", "0") + traceLabel(TRACE.left - 5, TRACE.top + 4, "end", "4") +
    traceLabel(TRACE.left, base + 14, "middle", "0") + traceLabel(right, base + 14, "end", "t = 3 h") +
    traceLabel(right, TRACE.top + 10, "end", "DO 0-4 mg/L") + traceLabel(right, TRACE.top + 22, "end", "kLa 0-240 /day", "k") +
    `</svg>`
  );
}

function mountDoLoop(host: HTMLElement, hooks: SimHooks): void {
  let trace: DoSample[] = [];
  const line = (cls: string) => host.querySelector<SVGPathElement>(`svg[data-curve] .${cls}`);
  const path = (y: (s: DoSample) => number) => trace.map((s, i) => `${i === 0 ? "M" : "L"}${traceX(i).toFixed(1)} ${traceY(y(s)).toFixed(1)}`).join(" ");
  build(host, {
    sub: "Raise the oxygen demand",
    sliders: [{ name: "load", label: "Oxygen demand", min: 50, max: 300, step: 10, value: 150, fmt: (v) => `${v} %` }],
    extra: checkHtml("auto", "Automatic control (PI)", true) + `<div class="acts"><button type="button" class="act primary" data-run>Run 3 h</button></div>`,
    outs: [
      { key: "doEnd", label: "Oxygen after 3 h", accent: true },
      { key: "kw", label: "Blower power" },
    ],
    tail: WARN + traceHtml() + note("Demand steps up after 5 minutes. Set-point 2 mg/L. Manual: the air stays at the open-loop value."),
    update(val) {
      trace = doTrace(val("load") / 100, val("auto") === 1);
      const end = trace[trace.length - 1] ?? { c: 0, kla: 0 };
      setOut(host, "doEnd", `${end.c.toFixed(2)} mg/L`);
      setOut(host, "kw", `${blowerKW(end.kla).toFixed(1)} kW`);
      setBox(host, "warn", "Blowers at their limit", end.kla >= KLA_MAX - 0.5);
      line("line")?.setAttribute("d", "");
      line("line2")?.setAttribute("d", "");
      hooks.set({ speed: end.kla / KLA_MAX, running: 2 });
    },
  });
  host.querySelector("[data-run]")?.addEventListener("click", () => {
    line("line")?.setAttribute("d", path((s) => s.c / 4));
    line("line2")?.setAttribute("d", path((s) => s.kla / KLA_MAX));
  });
}

function mountRas(host: HTMLElement, hooks: SimHooks): void {
  build(host, {
    sub: "Return the sludge",
    sliders: [
      { name: "mlss", label: "Solids in the reactor", min: 2000, max: 6000, step: 10, value: 3270, fmt: (v) => `${num(v)} g/m³` },
      { name: "ras", label: "Return flow", min: 50, max: 150, step: 5, value: 100, fmt: (v) => `${v} % of inflow` },
    ],
    outs: [
      { key: "xr", label: "Return sludge solids" },
      { key: "factor", label: "Thickening factor" },
      { key: "slr", label: "Solids loading", accent: true },
      { key: "pumpkw", label: "Return pumps" },
    ],
    tail: WARN + note("Area 1,500 m², waste 385 m³/day, solids in the effluent 12.5 g/m³ (W1). At average flow; the 171 limit (W2) is for the maximum day with maximum return."),
    update(val) {
      const r = rasState(val("mlss"), val("ras") / 100);
      setOut(host, "xr", `${num(r.xr)} g/m³`);
      setOut(host, "factor", r.factor.toFixed(2));
      setOut(host, "slr", `${r.slr.toFixed(1)} kg/m²·day`);
      setOut(host, "pumpkw", `${r.pumpKW.toFixed(1)} kW`);
      setBox(host, "warn", `The solids loading is above ${SLR_LIMIT} kg/m²·day: the blanket rises to the weir.`, r.slr > SLR_LIMIT);
      hooks.set({ ras: val("ras") / 150, slr: Math.min(1, r.slr / SLR_LIMIT) });
    },
  });
}

function mountUv(host: HTMLElement, hooks: SimHooks): void {
  build(host, {
    sub: "Dose the channel",
    sliders: [
      { name: "flow", label: "Flow", min: 200, max: 2500, step: 10, value: 770, fmt: (v) => `${num(v)} m³/h` },
      { name: "uvt", label: "Transmittance (UVT)", min: 45, max: 75, step: 1, value: 65, fmt: (v) => `${v} %` },
    ],
    outs: [
      { key: "dose", label: "Dose per bank" },
      { key: "banks", label: "Banks needed", accent: true },
      { key: "kw", label: "Lamp power" },
    ],
    tail: WARN + note(`Target 30 mJ/cm² (W2). Three banks of 2.6 m³ and ${BANK_KW} kW, I₀ = 10 mW/cm²: assumed.`),
    update(val) {
      const q = val("flow");
      const uvt = val("uvt") / 100;
      const banks = banksNeeded(q, uvt);
      const lit = Math.min(banks, BANKS);
      setOut(host, "dose", `${bankDose(q, uvt).toFixed(1)} mJ/cm²`);
      setOut(host, "banks", String(banks));
      setOut(host, "kw", `${lit * BANK_KW} kW`);
      setBox(host, "warn", `Not enough banks: ${banks} needed, ${BANKS} installed.`, banks > BANKS);
      hooks.set({ banks: lit });
    },
  });
}

const MAX_GAS = biogas(6000).gas;

function mountBiogas(host: HTMLElement, hooks: SimHooks): void {
  build(host, {
    sub: "Feed the digester",
    sliders: [{ name: "solids", label: "Dry solids", min: 1000, max: 6000, step: 100, value: 4000, fmt: (v) => `${num(v)} kg/day` }],
    outs: [
      { key: "gas", label: "Biogas" },
      { key: "kwhel", label: "Electricity" },
      { key: "kw", label: "Electric power", accent: true },
      { key: "share", label: "Of the aeration" },
    ],
    tail: note("75 % volatile, half of it destroyed, 0.9 m³ gas per kg, 60 % methane. Engine 38 % electric: assumed."),
    update(val) {
      const g = biogas(val("solids"));
      setOut(host, "gas", `${num(g.gas)} m³/day`);
      setOut(host, "kwhel", `${num(g.kWhEl)} kWh/day`);
      setOut(host, "kw", `${g.kWel.toFixed(1)} kW`);
      setOut(host, "share", `${num((g.kWhEl / BENCH_KWHD) * 100)} %`);
      hooks.set({ gas: g.gas / MAX_GAS });
    },
  });
}

const RO_FEED_M3H = 100;

function mountRo(host: HTMLElement, hooks: SimHooks): void {
  build(host, {
    sub: "Push the water through the membrane",
    sliders: [
      { name: "recovery", label: "Recovery", min: 50, max: 90, step: 1, value: 80, fmt: (v) => `${v} %` },
      { name: "pressure", label: "Pressure", min: 6, max: 20, step: 0.5, value: 12, fmt: (v) => `${v.toFixed(1)} bar` },
      { name: "tds", label: "Salinity of the feed", min: 500, max: 2000, step: 50, value: 1000, fmt: (v) => `${num(v)} mg/L` },
    ],
    outs: [
      { key: "permeate", label: "Permeate" },
      { key: "conc", label: "Concentrate" },
      { key: "osmotic", label: "Osmotic pressure" },
      { key: "sec", label: "Energy per m³", accent: true },
    ],
    tail: WARN + note(`Feed ${RO_FEED_M3H} m³/h. Osmotic pressure 0.77 bar per g/L, pump 75 % efficient: assumed.`),
    update(val) {
      const recovery = val("recovery") / 100;
      const s = roState(RO_FEED_M3H, recovery, val("pressure"), val("tds"));
      setOut(host, "permeate", `${s.permeate.toFixed(0)} m³/h`);
      setOut(host, "conc", `${s.concentrate.toFixed(0)} m³/h`);
      setOut(host, "osmotic", `${s.osmotic.toFixed(2)} bar`);
      setOut(host, "sec", `${s.sec.toFixed(2)} kWh/m³`);
      setBox(host, "warn", "Pressure minus osmotic pressure is under 2 bar: almost no water passes.", s.drive < 2);
      hooks.set({ recovery });
    },
  });
}

/** Stops whatever the mounted simulator is playing (timer or animation frame); set by the simulator that starts it. */
let stopPlaying: () => void = () => undefined;

const BREAKERS: readonly Breaker[] = ["Q1", "Q2", "Q3", "QG", "QC"];
const BREAKER_ROLE: Record<Breaker, string> = {
  Q1: "Incomer from transformer 1, bus A",
  Q2: "Incomer from transformer 2, bus B",
  Q3: "Tie between the buses",
  QG: "Generator, bus A",
  QC: "CHP, bus B",
};

// the generator start of lesson 11: seconds after the mains is lost on x, played this many times faster than real time
const GEN_SPAN = 100;
const GEN_SPEEDUP = 10;

function genCurveHtml(): string {
  const base = TRACE.h - TRACE.bottom;
  const right = TRACE.w - TRACE.right;
  return (
    `<svg class="curve" data-curve viewBox="0 0 ${TRACE.w} ${TRACE.h}" role="img" aria-label="Generator load against time">` +
    `<path class="ax" d="M${TRACE.left} ${TRACE.top} V${base} H${right}"/>` +
    `<path class="ref" d="M${TRACE.left} ${traceY(1)} H${right}"/><path class="line" d=""/>` +
    traceLabel(TRACE.left - 5, base + 3, "end", "0") + traceLabel(TRACE.left - 5, TRACE.top + 4, "end", String(GEN_KW)) +
    traceLabel(TRACE.left, base + 14, "middle", "0") + traceLabel(right, base + 14, "end", `t = ${GEN_SPAN} s`) +
    traceLabel(right, TRACE.top + 12, "end", "Generator load, kW") +
    `</svg>`
  );
}

/** The step curve of the loads picked up by the generator until second `t`. */
function genPath(t: number): string {
  let kW = 0;
  let d = `M${traceX(0, GEN_SPAN)} ${traceY(0)}`;
  for (const s of GEN_STEPS) {
    if (s.t > t) break;
    kW += s.kW;
    d += ` H${traceX(s.t, GEN_SPAN).toFixed(1)} V${traceY(kW / GEN_KW).toFixed(1)}`;
  }
  return `${d} H${traceX(t, GEN_SPAN).toFixed(1)}`;
}

function mountSupply(host: HTMLElement, hooks: SimHooks): void {
  let scenario = -1;
  let sup = autoSupply(true, true);
  let refused = "";
  const curve = () => host.querySelector<SVGPathElement>("svg[data-curve] .line");
  const pct = (f: number) => `${(f * 100).toFixed(0)} %`;
  const run = build(host, {
    sub: "Lose a transformer, then the mains",
    sliders: [],
    // the value of each scenario is a bit pair: 2 = transformer 1 has voltage, 1 = transformer 2 has voltage
    extra:
      selectHtml("scenario", "Scenario", [["3", "Normal"], ["1", "Transformer 1 lost"], ["2", "Transformer 2 lost"], ["0", "Mains lost"]]) +
      `<div class="brk">${BREAKERS.map((b) => `<button type="button" class="act brk-btn" data-brk="${b}" title="${BREAKER_ROLE[b]}"><b class="mono">${b}</b><small></small></button>`).join("")}</div>` +
      WARN +
      `<div class="acts"><button type="button" class="act primary" data-run>Run the generator start</button></div>`,
    outs: [
      { key: "kw", label: "Load", accent: true },
      { key: "kva", label: "Apparent power" },
      { key: "t1", label: "Transformer 1" },
      { key: "t2", label: "Transformer 2" },
      { key: "gen", label: "Generator" },
      { key: "a", label: "Bus A fed by" },
      { key: "b", label: "Bus B fed by" },
    ],
    tail:
      genCurveHtml() +
      note("Q1, Q2 incomers · Q3 tie · QG generator · QC CHP (127 kW). Dark = closed. The generator start plays 10 times faster than real time; step times are assumed."),
    update(val) {
      const v = val("scenario");
      if (v !== scenario) {
        scenario = v;
        sup = autoSupply((v & 2) !== 0, (v & 1) !== 0);
        refused = "";
      }
      const d = demand(sup);
      const src = busSource(sup);
      setOut(host, "kw", `${d.kW.toFixed(1)} kW`);
      setOut(host, "kva", `${d.kVA.toFixed(1)} kVA`);
      setOut(host, "t1", sup.t1 ? pct(d.t1) : "no voltage");
      setOut(host, "t2", sup.t2 ? pct(d.t2) : "no voltage");
      setOut(host, "gen", sup.gen ? pct(d.gen) : "stopped");
      setOut(host, "a", src.A ?? "dead");
      setOut(host, "b", src.B ?? "dead");
      for (const b of BREAKERS) {
        const btn = host.querySelector<HTMLElement>(`[data-brk="${b}"]`);
        if (!btn) continue;
        btn.setAttribute("aria-pressed", String(sup.closed[b]));
        const state = btn.querySelector("small");
        if (state) state.textContent = sup.closed[b] ? "closed" : "open";
      }
      setBox(host, "warn", refused, refused !== "");
      hooks.set({ t1: sup.t1 ? 1 : 0, t2: sup.t2 ? 1 : 0, gen: sup.gen ? 1 : 0 });
      hooks.paintSupply(sup);
    },
    onReset() {
      scenario = -1;
      stopPlaying();
      curve()?.setAttribute("d", "");
    },
  });
  for (const b of BREAKERS) {
    host.querySelector(`[data-brk="${b}"]`)?.addEventListener("click", () => {
      if (sup.closed[b]) {
        refused = "";
        sup = { ...sup, closed: { ...sup.closed, [b]: false } };
        const tripped = tripLossOfMains(sup);
        if (tripped !== sup) refused = "QC tripped: the CHP lost the mains.";
        sup = tripped;
      } else {
        const c = canClose(sup, b);
        refused = c.reason;
        if (c.ok) sup = { ...sup, closed: { ...sup.closed, [b]: true } };
      }
      run();
    });
  }
  host.querySelector("[data-run]")?.addEventListener("click", () => {
    stopPlaying();
    const start = performance.now();
    let frame = 0;
    const draw = (now: number) => {
      const t = Math.min(GEN_SPAN, Math.max(0, ((now - start) / 1000) * GEN_SPEEDUP));
      curve()?.setAttribute("d", genPath(t));
      if (t < GEN_SPAN) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    stopPlaying = () => cancelAnimationFrame(frame);
  });
}

const EVENT_IDS: readonly EventId[] = ["mains", "level", "probe", "blower", "gas", "network"];
// order of the nodes in the control scene: `node` 1..7
const NODES = ["field", "rio", "plc", "net", "scada", "safety", "operator"];
const STEP_MS = 1200;

const stepTime = (t: number) => (t < 600 ? `${t} s` : `${t / 60} min`);

function mountEvents(host: HTMLElement, hooks: SimHooks): void {
  const io = ioTotals();
  let event = -1;
  const list = () => host.querySelector<HTMLOListElement>("[data-seq]");
  const runBtn = () => host.querySelector<HTMLButtonElement>("[data-run]");
  const clear = () => {
    stopPlaying();
    const l = list();
    if (l) l.textContent = "";
    const b = runBtn();
    if (b) b.disabled = false;
    hooks.set({ node: 0 });
    hooks.markNode(null);
  };
  build(host, {
    sub: "Break something and read who answers, in order",
    sliders: [],
    extra:
      selectHtml("event", "Event", EVENT_IDS.map((id, i): [string, string] => [String(i), EVENTS[id].title])) +
      `<div class="acts"><button type="button" class="act primary" data-run>Run</button></div>`,
    outs: [
      { key: "di", label: "Digital inputs (with spare)" },
      { key: "do", label: "Digital outputs (with spare)" },
      { key: "ai", label: "Analog inputs (with spare)" },
    ],
    tail:
      `<ol class="seq" data-seq></ol>` +
      note("Times are assumed, to be agreed in the functional description. Spare is 20 %, rounded up."),
    update(val) {
      setOut(host, "di", `${io.di} (${io.diSpare})`);
      setOut(host, "do", `${io.do} (${io.doSpare})`);
      setOut(host, "ai", `${io.ai} (${io.aiSpare})`);
      const v = val("event");
      if (v !== event) {
        event = v;
        clear();
      }
    },
    onReset() {
      event = -1;
    },
  });
  host.querySelector("[data-run]")?.addEventListener("click", () => {
    const steps = EVENTS[EVENT_IDS[event] ?? "mains"].steps;
    clear();
    const l = list();
    const b = runBtn();
    if (!l || !b) return;
    b.disabled = true;
    let i = 0;
    let timer = 0;
    const next = () => {
      const s = steps[i++];
      if (!s) {
        b.disabled = false;
        return;
      }
      l.querySelector(".act")?.classList.remove("act");
      const li = document.createElement("li");
      li.className = "act";
      li.innerHTML =
        `<span class="t mono">${stepTime(s.t)}</span><span class="lay lay-${s.layer}">${s.layer}</span><span>${esc(s.text)}</span>`;
      l.appendChild(li);
      li.scrollIntoView({ block: "nearest" });
      hooks.set({ node: NODES.indexOf(s.node) + 1 });
      hooks.markNode(s.node);
      timer = window.setTimeout(next, STEP_MS);
    };
    stopPlaying = () => window.clearTimeout(timer);
    next();
  });
}

const SIMS: Record<SimId, (host: HTMLElement, hooks: SimHooks) => void> = {
  order: mountOrder,
  lift: mountLift,
  screen: mountScreen,
  settling: mountSettling,
  aeration: mountAeration,
  doloop: mountDoLoop,
  ras: mountRas,
  uv: mountUv,
  biogas: mountBiogas,
  ro: mountRo,
  supply: mountSupply,
  events: mountEvents,
};

export function mountSim(host: HTMLElement, lesson: WwLesson, hooks: SimHooks): void {
  stopPlaying();
  stopPlaying = () => undefined;
  host.innerHTML = "";
  SIMS[lesson.sim](host, hooks);
}

// ---------- drawings over the scene ----------

export interface DrawingPane {
  /** Sets the drawings of the lesson (none: the control stays hidden) and opens `first`, or the 3D scene when it is null. */
  setLesson(ids: readonly DrawingId[], first: DrawingId | null): void;
  /** Lights the elements of the open drawing with this `data-part` or `data-node`, or whose `data-tag` starts like `tag`. */
  highlight(part: string | null, tag: string | null): void;
  paintSupply(s: Supply): void;
}

/**
 * `sw` is the segmented control (3D and one button per drawing), `card` the box that shows the drawing.
 * `onOpen` tells the page whether a drawing covers the scene.
 */
export function createDrawingPane(sw: HTMLElement, card: HTMLElement, onOpen: (open: boolean) => void): DrawingPane {
  const big = document.createElement("button");
  big.type = "button";
  big.className = "act dwg-big";
  const view = document.createElement("div");
  view.className = "dwg-view";
  const inner = document.createElement("div");
  inner.className = "dwg-inner";
  view.append(inner);
  card.append(big, view);

  let ids: readonly DrawingId[] = [];
  let supply: Supply | null = null;
  let hl = { part: "", prefix: "" };
  const zoom = { k: 1, x: 0, y: 0 };

  const place = () => {
    zoom.x = Math.min(0, Math.max(zoom.x, -(zoom.k - 1) * view.clientWidth));
    zoom.y = Math.min(0, Math.max(zoom.y, -(zoom.k - 1) * view.clientHeight));
    inner.style.transform = `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.k})`;
  };
  const resetZoom = () => {
    zoom.k = 1;
    zoom.x = 0;
    zoom.y = 0;
    place();
  };

  const paint = () => {
    if (!supply) return;
    const live: Record<string, boolean> = liveNets(supply);
    for (const w of inner.querySelectorAll<SVGElement>("[data-net]")) w.classList.toggle("dead", !live[w.dataset.net ?? ""]);
    const closed: Record<string, boolean> = supply.closed;
    for (const g of inner.querySelectorAll<SVGElement>("[data-breaker]")) {
      g.dataset.state = closed[g.dataset.breaker ?? ""] ? "closed" : "open";
    }
  };

  const mark = () => {
    for (const e of inner.querySelectorAll<SVGElement>(".hl")) e.classList.remove("hl");
    if (hl.part === "" && hl.prefix === "") return;
    for (const e of inner.querySelectorAll<SVGElement>("[data-part], [data-node], [data-tag]")) {
      const byPart = hl.part !== "" && (e.dataset.part === hl.part || e.dataset.node === hl.part);
      const byTag = hl.prefix !== "" && (e.dataset.tag ?? "").startsWith(hl.prefix);
      if (byPart || byTag) e.classList.add("hl");
    }
  };

  const show = (id: DrawingId | null) => {
    for (const b of sw.querySelectorAll<HTMLElement>("button")) b.classList.toggle("on", b.dataset.id === (id ?? ""));
    card.hidden = id === null;
    card.classList.remove("big");
    big.textContent = "Enlarge";
    if (id === null) {
      inner.innerHTML = "";
    } else {
      inner.innerHTML = DRAWINGS[id].render();
      resetZoom();
      paint();
      mark();
    }
    onOpen(id !== null);
  };

  sw.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("button");
    if (b) show(ids.find((id) => id === b.dataset.id) ?? null);
  });

  const toggleBig = () => {
    big.textContent = card.classList.toggle("big") ? "Close" : "Enlarge";
    resetZoom();
  };
  big.addEventListener("click", toggleBig);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && card.classList.contains("big")) toggleBig();
  });

  view.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const r = view.getBoundingClientRect();
      const px = e.clientX - r.left;
      const py = e.clientY - r.top;
      const k = Math.min(6, Math.max(1, zoom.k * Math.exp(-e.deltaY * 0.0015)));
      zoom.x = px - ((px - zoom.x) * k) / zoom.k;
      zoom.y = py - ((py - zoom.y) * k) / zoom.k;
      zoom.k = k;
      place();
    },
    { passive: false },
  );
  let drag: { x: number; y: number } | null = null;
  view.addEventListener("pointerdown", (e) => {
    drag = { x: e.clientX, y: e.clientY };
    view.setPointerCapture(e.pointerId);
  });
  view.addEventListener("pointermove", (e) => {
    if (!drag) return;
    zoom.x += e.clientX - drag.x;
    zoom.y += e.clientY - drag.y;
    drag = { x: e.clientX, y: e.clientY };
    place();
  });
  const endDrag = () => {
    drag = null;
  };
  view.addEventListener("pointerup", endDrag);
  view.addEventListener("pointercancel", endDrag);

  return {
    setLesson(next, first) {
      ids = next;
      supply = null;
      hl = { part: "", prefix: "" };
      sw.hidden = next.length === 0;
      sw.innerHTML =
        `<button type="button" data-id="">3D</button>` +
        next.map((id) => `<button type="button" data-id="${id}">${esc(DRAWINGS[id].title)}</button>`).join("");
      show(first);
    },
    highlight(part, tag) {
      hl = { part: part ?? "", prefix: tag ? tagPrefix(tag) : "" };
      mark();
    },
    paintSupply(s) {
      supply = s;
      paint();
    },
  };
}
