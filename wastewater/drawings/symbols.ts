// SVG string helpers for the schematics: IEC 60617 (single line) and ISA-5.1 (P&ID). Pure strings, no DOM.
// Every drawing is complete on its own: the styles sit in a <style> block scoped by the root class .dwg.
// A breaker is <g data-breaker="Q1" data-state="closed|open"> with both blades; the state attribute picks the visible one.

export const INK = "#1c2531";
export const ACCENT = "#e0442e";
export const MUTED = "#9aa3ad";

export type Anchor = "start" | "middle" | "end";
export type Attrs = Record<string, string>;

const CSS = `
.dwg{font-family:"Barlow Semi Condensed",sans-serif}
.dwg .ln{fill:none;stroke:${INK};stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round}
.dwg .fl{fill:#fff;stroke:${INK};stroke-width:1.8;stroke-linejoin:round}
.dwg .wire{fill:none;stroke:${INK};stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.dwg .wire.dead{stroke:${MUTED}}
.dwg .bus{fill:none;stroke:${INK};stroke-width:6;stroke-linecap:butt}
.dwg .bus.dead{stroke:${MUTED}}
.dwg .pipe{fill:none;stroke:${INK};stroke-width:3.2;stroke-linejoin:round}
.dwg .sig-e{fill:none;stroke:${INK};stroke-width:1.6;stroke-dasharray:6 4}
.dwg .sig-d{fill:none;stroke:${INK};stroke-width:1.6;stroke-dasharray:1 5;stroke-linecap:round}
.dwg .dash{fill:none;stroke:${INK};stroke-width:1.6;stroke-dasharray:7 4}
.dwg .zone{fill:none;stroke:${MUTED};stroke-width:1.6;stroke-dasharray:8 5}
.dwg .dot{fill:none;stroke:${INK};stroke-width:1.8;stroke-dasharray:2 4;stroke-linecap:round}
.dwg .lead{fill:none;stroke:${MUTED};stroke-width:1.2}
.dwg .jn{fill:${INK};stroke:none}
.dwg .tx{fill:${INK};font-weight:500}
.dwg .tx.b{font-weight:700}
.dwg .tx.m{fill:#5b6672}
.dwg .tg{fill:${INK};font-family:"JetBrains Mono",monospace;font-weight:500}
.dwg [data-state="closed"] .b-open{display:none}
.dwg [data-state="open"] .b-closed{display:none}
.dwg .hl .ln,.dwg .hl .fl,.dwg .hl .wire,.dwg .hl .pipe,.dwg .hl .bus,.dwg .hl .sig-e,.dwg .hl .sig-d{stroke:${ACCENT}}
.dwg .hl .tx,.dwg .hl .tg{fill:${ACCENT}}
.dwg .hl .jn{fill:${ACCENT}}
.dwg .ln.hl,.dwg .fl.hl,.dwg .wire.hl,.dwg .pipe.hl,.dwg .bus.hl{stroke:${ACCENT}}
`;

export function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function at(a?: Attrs): string {
  return a ? Object.entries(a).map(([k, v]) => ` ${k}="${esc(v)}"`).join("") : "";
}

/** The root element: complete on its own, transparent paper. */
export function frame(w: number, h: number, body: string): string {
  return `<svg class="dwg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><style>${CSS}</style>${body}</svg>`;
}

export function g(inner: string, a?: Attrs): string {
  return `<g${at(a)}>${inner}</g>`;
}

/** Text in the label font. */
export function txt(x: number, y: number, s: string, anchor: Anchor = "middle", size = 13, cls = "tx"): string {
  return `<text class="${cls}" x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}">${esc(s)}</text>`;
}

/** Equipment or loop tag in the mono font. */
export function tag(x: number, y: number, s: string, anchor: Anchor = "middle", size = 15): string {
  return `<text class="tg" x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}">${esc(s)}</text>`;
}

export function path(d: string, cls = "ln"): string {
  return `<path class="${cls}" d="${d}"/>`;
}

/** A conductor of a net (A, B, T1, T2, GEN, CHP). */
export function wire(d: string, net: string, dead = false): string {
  return `<path class="wire${dead ? " dead" : ""}" data-net="${net}" d="${d}"/>`;
}

export function bus(x1: number, x2: number, y: number, net: string, dead = false): string {
  return `<path class="bus${dead ? " dead" : ""}" data-net="${net}" d="M${x1} ${y}H${x2}"/>`;
}

export function rect(x: number, y: number, w: number, h: number, cls = "fl"): string {
  return `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
}

export function circle(x: number, y: number, r: number, cls = "fl"): string {
  return `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"/>`;
}

export function junction(x: number, y: number): string {
  return `<circle class="jn" cx="${x}" cy="${y}" r="3.2"/>`;
}

function rot(x: number, y: number, deg: number): string {
  return deg === 0 ? "" : ` transform="rotate(${deg} ${x} ${y})"`;
}

// ---- IEC 60617, single line ----

/** Circuit breaker, vertical (rotate -90 for a horizontal tie). Wires meet it at y - 16 and y + 16. */
export function breaker(x: number, y: number, id: string, closed: boolean, deg = 0): string {
  const closedBlade = `<g class="b-closed">${path(`M${x} ${y + 16}V${y - 16}`)}${path(`M${x - 5} ${y - 14}L${x + 5} ${y - 4}M${x + 5} ${y - 14}L${x - 5} ${y - 4}`)}</g>`;
  const openBlade = `<g class="b-open">${path(`M${x} ${y + 16}L${x - 11} ${y - 11}`)}${path(`M${x - 16} ${y - 16}L${x - 6} ${y - 6}M${x - 6} ${y - 16}L${x - 16} ${y - 6}`)}</g>`;
  return `<g data-breaker="${id}" data-state="${closed ? "closed" : "open"}"${rot(x, y, deg)}><circle class="jn" cx="${x}" cy="${y - 16}" r="2.6"/><circle class="jn" cx="${x}" cy="${y + 16}" r="2.6"/>${closedBlade}${openBlade}</g>`;
}

/** Contactor (DOL starter): switch with an arc on the contact. Wires meet it at y - 16 and y + 16. */
export function contactor(x: number, y: number): string {
  return g(`${path(`M${x} ${y - 16}V${y - 8}M${x} ${y + 16}V${y + 8}`)}${path(`M${x} ${y + 8}L${x - 9} ${y - 8}`)}${path(`M${x - 4} ${y - 8}A4 4 0 0 1 ${x + 4} ${y - 8}`)}`);
}

function tilde(x: number, y: number): string {
  return path(`M${x} ${y}q2 -3 4 0t4 0`, "ln");
}

/** Frequency converter: square with a diagonal and the AC sign on both sides. Height 22, width 28. */
export function vfd(x: number, y: number): string {
  return g(`${rect(x - 14, y - 11, 28, 22)}${path(`M${x - 14} ${y + 11}L${x + 14} ${y - 11}`)}${tilde(x - 11, y - 5)}${tilde(x + 3, y + 7)}`);
}

export function motor(x: number, y: number): string {
  return g(`${circle(x, y, 14)}${txt(x, y + 5, "M", "middle", 15, "tx b")}`);
}

/** Board or panel as a box with a short label inside. */
export function board(x: number, y: number, w: number, h: number, label: string): string {
  return g(`${rect(x - w / 2, y, w, h)}${txt(x, y + h / 2 + 5, label, "middle", 13, "tx b")}`);
}

/** Two-winding transformer: two overlapping circles, 22 apart in height. */
export function transformer(x: number, y: number): string {
  return g(`${circle(x, y - 11, 18, "ln")}${circle(x, y + 11, 18, "ln")}`);
}

/** Generator: circle with G and the 3-phase sign. */
export function generator(x: number, y: number): string {
  return g(`${circle(x, y, 22)}${txt(x, y, "G", "middle", 15, "tx b")}${txt(x, y + 14, "3~", "middle", 13)}`);
}

export function ground(x: number, y: number): string {
  return path(`M${x - 9} ${y}H${x + 9}M${x - 5.5} ${y + 4}H${x + 5.5}M${x - 2} ${y + 8}H${x + 2}`);
}

/** Surge arrester: a box with an arrow, hanging from y; the earth is drawn by the caller. Height 18. */
export function arrester(x: number, y: number): string {
  return g(`${rect(x - 4, y, 8, 18)}${path(`M${x} ${y + 3}V${y + 13}M${x - 3} ${y + 10}L${x} ${y + 14}L${x + 3} ${y + 10}`)}`);
}

/** Current transformer on a vertical line. */
export function ct(x: number, y: number): string {
  return circle(x, y, 5, "ln");
}

// ---- ISA-5.1, P&ID ----

/** Gate valve (two triangles), pipe along x; rotate 90 for a vertical pipe. */
export function valve(x: number, y: number, deg = 0): string {
  return `<g${rot(x, y, deg)}><path class="fl" d="M${x - 10} ${y - 8}L${x + 10} ${y + 8}V${y - 8}L${x - 10} ${y + 8}Z"/></g>`;
}

/** Check valve: triangle pointing with the flow (+x) and a stop bar. */
export function check(x: number, y: number, deg = 0): string {
  return `<g${rot(x, y, deg)}><path class="fl" d="M${x - 8} ${y - 8}L${x - 8} ${y + 8}L${x + 8} ${y}Z"/>${path(`M${x + 8} ${y - 9}V${y + 9}`)}</g>`;
}

/** Valve with a motor actuator (circle with M on a stem). Pipe along x with the actuator up, or along y with it to the right. */
export function mov(x: number, y: number, vertical = false): string {
  const stem = vertical ? path(`M${x} ${y}H${x + 16}`) + circle(x + 25, y, 9) + txt(x + 25, y + 4, "M", "middle", 13, "tx b") : path(`M${x} ${y}V${y - 16}`) + circle(x, y - 25, 9) + txt(x, y - 21, "M", "middle", 13, "tx b");
  return g(`${valve(x, y, vertical ? 90 : 0)}${stem}`);
}

/** Control valve with a diaphragm actuator on a stem, pipe along x. */
export function cv(x: number, y: number): string {
  return g(`${valve(x, y)}${path(`M${x} ${y}V${y - 14}`)}<path class="fl" d="M${x - 11} ${y - 14}A11 11 0 0 1 ${x + 11} ${y - 14}Z"/>`);
}

/** Pump: circle with the flow triangle and a discharge line leaving up; r = 20. */
export function pump(x: number, y: number): string {
  return g(`${circle(x, y, 20)}<path class="fl" d="M${x - 9} ${y + 8}L${x} ${y - 10}L${x + 9} ${y + 8}Z"/>`);
}

/** Fan or blower: circle with three blades, r = 20. */
export function fan(x: number, y: number): string {
  const blades = [0, 120, 240].map((a) => {
    const r = (a * Math.PI) / 180;
    return `M${x} ${y}L${(x + 14 * Math.cos(r)).toFixed(1)} ${(y + 14 * Math.sin(r)).toFixed(1)}`;
  });
  return g(circle(x, y, 20) + path(blades.join("")));
}

/** Instrument bubble r = 24: letters over number; shared display or control = circle in a square. */
export function bubble(x: number, y: number, letters: string, num: string, shared: boolean, tg: string): string {
  const sq = shared ? rect(x - 26, y - 26, 52, 52) : "";
  return `<g data-tag="${esc(tg)}">${sq}${circle(x, y, 24)}${path(`M${x - 24} ${y}H${x + 24}`)}${tag(x, y - 5, letters, "middle", 15)}${tag(x, y + 15, num, "middle", 15)}</g>`;
}

/** Flow arrow on a pipe, pointing along +x before rotation. */
export function flow(x: number, y: number, deg = 0): string {
  return `<path class="jn"${rot(x, y, deg)} d="M${x - 6} ${y - 5}L${x + 6} ${y}L${x - 6} ${y + 5}Z"/>`;
}
