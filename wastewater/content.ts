// Lesson data for the wastewater plant. Pure data, written by the planner. Source codes (W1-W11, calc, assumed) are
// listed in docs/wastewater/spec.md. The part ids are the anchors of the 3D scenes.

export interface Note {
  /** Part id in the 3D scene (callouts, parts). */
  part?: string;
  /** Phosphor icon name, resolved in ui.ts. */
  icon: string;
  label: string;
  text: string;
  src: string[];
  /** Shown in the Parts tab only, without a callout over the scene. */
  quiet?: true;
}

export type Drive = "VFD" | "DOL" | "Soft starter" | "Feeder";

export interface Load {
  part: string;
  tag: string;
  name: string;
  /** Duty + standby, e.g. "2+1". */
  units: string;
  /** Rated motor power of one unit, kW. */
  kW: number;
  drive: Drive;
  /** A: on the standby generator. B: minimum service on the generator. C: waits for the mains. */
  crit: "A" | "B" | "C";
  basis: string;
  src: string[];
}

export interface Loop {
  part: string;
  tag: string;
  label: string;
  text: string;
  src: string[];
}

export type SceneId =
  | "plant" | "lift" | "headworks" | "primary" | "bioreactor" | "blowers" | "secondary" | "polishing" | "sludge" | "reuse"
  | "electrical" | "control";
export type SimId = "order" | "lift" | "screen" | "settling" | "aeration" | "doloop" | "ras" | "uv" | "biogas" | "ro" | "supply" | "events";
export type DrawingId = "sld" | "pid-lift" | "pid-air" | "network";

export interface WwLesson {
  n: number;
  title: string;
  scene: SceneId;
  sim: SimId;
  intro: { text: string; src: string[] };
  rows: Note[];
  parts: Note[];
  /** Hazardous area note shown on top of the Power tab. */
  zone: { text: string; src: string[] };
  loads: Load[];
  loops: Loop[];
  /** Schematics that can be opened over the scene. */
  drawings?: readonly DrawingId[];
}

export const TITLES: readonly string[] = [
  "Meet the plant",
  "Inlet pumping",
  "Screens & grit",
  "Primary settling",
  "Biological reactor",
  "Blowers & oxygen",
  "Final settling",
  "Filter & UV",
  "Sludge & biogas",
  "Back to drinking water",
  "Power supply",
  "Automation",
];

export const UNLOCKED = 12;

/** Labels of the eight steps in the ordering exercise of lesson 1. */
export const STEP_LABELS: Record<string, string> = {
  lift: "Inlet pumping",
  screens: "Screens",
  grit: "Grit chamber",
  primary: "Primary settling",
  bio: "Biological reactor",
  secondary: "Final settling",
  filter: "Filter",
  uv: "UV channel",
};

const ZONE_STUDY = "The real limits come from the area classification study (IEC 60079-10-1), signed by a competent person.";

export const LESSONS: readonly WwLesson[] = [
  {
    n: 1,
    title: "Meet the plant",
    scene: "plant",
    sim: "order",
    intro: {
      text: "Sewage goes through screens, settling tanks and a tank full of hungry bacteria, then back to the river. The water leaves clean enough for the river, not for drinking: that takes the extra treatment of section 10.",
      src: ["W1", "W7"],
    },
    rows: [
      { icon: "drop", label: "Flow", text: "18,446 m³/day on average, the BSM1 reference plant", src: ["W1"] },
      { icon: "lightning", label: "Energy", text: "Pumping and aeration: about two-thirds to three-quarters of the energy", src: ["W6"] },
      { icon: "shield-check", label: "Limit", text: "Out: BOD₅ ≤ 25, COD ≤ 125 mg/L (EU 2024/3019)", src: ["W4"] },
    ],
    parts: [
      { part: "lift", icon: "arrows-vertical", label: "Inlet pumping", text: "Lifts the sewage so it can flow by gravity through the plant.", src: ["W2"] },
      { part: "headworks", icon: "grid-four", label: "Screens & grit", text: "Take out rags, plastic, sand and gravel.", src: ["W7"] },
      { part: "primary", icon: "funnel", label: "Primary settling", text: "Slow water: heavy solids sink, grease floats.", src: ["W7", "W2"], quiet: true },
      { part: "bio", icon: "bug", label: "Biological reactor", text: "Bacteria eat what is dissolved. The air comes from the blowers.", src: ["W1", "W7"] },
      { part: "secondary", icon: "drop-half", label: "Final settling", text: "The bacteria sink and most of them go back to work.", src: ["W1"], quiet: true },
      { part: "polish", icon: "sun", label: "Filter & UV", text: "Last solids out, then ultraviolet light against germs.", src: ["W7"] },
      { part: "digester", icon: "fire", label: "Sludge & biogas", text: "The sludge is digested without air and gives methane.", src: ["W7"] },
      { part: "substation", icon: "lightning", label: "Substation", text: "Two transformers and a standby generator feed the plant.", src: ["W2"] },
    ],
    zone: {
      text: "Gas can gather in the inlet well, the enclosed headworks and around the digester. " + ZONE_STUDY,
      src: ["W2", "W5"],
    },
    loads: [
      { part: "lift", tag: "P-101", name: "Inlet pumps", units: "2+1", kW: 45, drive: "VFD", crit: "A", basis: "41.9 kW each at 1,250 m³/h and 8 m", src: ["calc"] },
      { part: "bio", tag: "B-501", name: "Blowers", units: "2+1", kW: 110, drive: "VFD", crit: "B", basis: "178 kW at the highest kLa of BSM1", src: ["W1", "calc"] },
      { part: "secondary", tag: "P-601", name: "Return sludge pumps", units: "2+1", kW: 7.5, drive: "VFD", crit: "B", basis: "0.008 kWh/m³", src: ["W1", "calc"] },
      { part: "polish", tag: "UV-701", name: "UV banks", units: "2+1", kW: 15, drive: "Feeder", crit: "A", basis: "Disinfection must not stop in an outage", src: ["W2", "assumed"] },
      { part: "digester", tag: "CF-901", name: "Centrifuge", units: "1", kW: 37, drive: "VFD", crit: "C", basis: "Can wait: the sludge is stored", src: ["assumed"] },
    ],
    loops: [
      { part: "lift", tag: "LIC-101", label: "Level", text: "Well level sets how many pumps run and how fast.", src: ["W2"] },
      { part: "bio", tag: "AIC-501", label: "Dissolved oxygen", text: "The oxygen probe sets the blower speed; the set-point is 2 mg/L.", src: ["W1", "W2"] },
      { part: "secondary", tag: "FFIC-601", label: "Return sludge", text: "The return flow follows the inlet flow.", src: ["W2"] },
      { part: "polish", tag: "AIC-701", label: "UV dose", text: "Flow and transmittance decide how many banks are on.", src: ["calc"] },
    ],
  },
  {
    n: 2,
    title: "Inlet pumping",
    scene: "lift",
    sim: "lift",
    drawings: ["pid-lift"],
    intro: {
      text: "The sewer arrives deep underground. Pumps lift the water a few metres, then gravity does the rest. If this station stops, the sewer backs up, so it is the first thing on the generator.",
      src: ["W2"],
    },
    rows: [
      { icon: "stack", label: "N+1", text: "With any pump out, the rest must still carry the peak flow", src: ["W2"] },
      { icon: "gauge", label: "Peak", text: "About 2,500 m³/h: the storm peak, read off the BSM1 chart", src: ["W1", "calc"] },
      { icon: "bell", label: "Alarm", text: "Power failure, high level, pump failure: alarm on backup power", src: ["W2"] },
    ],
    parts: [
      { part: "rack", icon: "grid-four", label: "Coarse rack", text: "Wide bars in front of the pumps keep out the big things.", src: ["W2"] },
      { part: "well", icon: "drop-half", label: "Wet well", text: "The buffer the pumps draw from. Its level drives the control.", src: ["W2"] },
      { part: "pumps", icon: "engine", label: "Submersible pumps", text: "Two on duty, one standby. They take turns so they wear evenly.", src: ["W2"] },
      { part: "level", icon: "broadcast", label: "Level sensor", text: "Radar over calm water, plus a float switch as backup.", src: ["W2", "assumed"] },
      { part: "valves", icon: "pipe", label: "Check & gate valves", text: "Stop the water from falling back through a stopped pump.", src: ["W2"] },
      { part: "mcc", icon: "lightning", label: "Pump panel", text: "Drives and controls stand outside the gas area.", src: ["W2"] },
    ],
    zone: {
      text: "Wet well: treat as hazardous (the US standard asks for Class I, Division 1). Forced ventilation, at least 12 air changes per hour. " + ZONE_STUDY,
      src: ["W2"],
    },
    loads: [
      { part: "pumps", tag: "P-101 A/B/C", name: "Inlet pumps, Ex rated", units: "2+1", kW: 45, drive: "VFD", crit: "A", basis: "9.81 · 0.347 m³/s · 8 m / 0.65 = 41.9 kW", src: ["calc", "assumed"] },
      { part: "well", tag: "FN-101 A/B", name: "Well ventilation, Ex rated", units: "1+1", kW: 1.5, drive: "DOL", crit: "A", basis: "12 air changes per hour", src: ["W2", "assumed"] },
      { part: "valves", tag: "MOV-101", name: "Valve actuators", units: "3", kW: 0.75, drive: "Feeder", crit: "A", basis: "Typical size", src: ["assumed"] },
      { part: "mcc", tag: "UPS-101", name: "PLC and alarm UPS", units: "1", kW: 1, drive: "Feeder", crit: "A", basis: "Alarms need backup power", src: ["W2", "assumed"] },
    ],
    loops: [
      { part: "level", tag: "LIC-101", label: "Level control", text: "Level up: first pump starts and speeds up, then the second joins. Level down: they leave in reverse.", src: ["assumed"] },
      { part: "pumps", tag: "KS-101", label: "Alternation", text: "The PLC changes the lead pump automatically.", src: ["W2"] },
      { part: "level", tag: "LSHH-101", label: "Hard-wired backup", text: "The high float starts the pumps without the PLC and raises the alarm.", src: ["assumed"] },
      { part: "pumps", tag: "XA-101", label: "Pump protection", text: "Winding temperature and seal leak trip the pump; the standby takes over.", src: ["assumed"] },
    ],
  },
  {
    n: 3,
    title: "Screens & grit",
    scene: "headworks",
    sim: "screen",
    intro: {
      text: "Rags, plastic and sand would block pumps and wear out everything after them. Screens catch what is big; the grit chamber lets sand sink while the lighter stuff flows on.",
      src: ["W7"],
    },
    rows: [
      { icon: "grid-four", label: "Units", text: "At least two fine screens, each with its own drive", src: ["W2"] },
      { icon: "wind", label: "Grit air", text: "4.7–12.4 L/s of air per metre of tank", src: ["W2"] },
      { icon: "gauge", label: "Time", text: "3–5 minutes in the grit chamber at peak flow", src: ["W2"] },
    ],
    parts: [
      { part: "screens", icon: "grid-four", label: "Fine screens", text: "A moving rake lifts what the bars catch.", src: ["W7"] },
      { part: "dp", icon: "arrows-vertical", label: "Level difference", text: "Two level sensors: the more it clogs, the bigger the step.", src: ["W8"] },
      { part: "press", icon: "trash", label: "Wash press", text: "Washes and squeezes the screenings before the skip.", src: ["assumed"] },
      { part: "grit", icon: "waves", label: "Aerated grit chamber", text: "Air makes the water roll: sand drops, lighter stuff stays up.", src: ["W2", "W7"] },
      { part: "gritair", icon: "fan", label: "Grit blowers", text: "Adjustable air, one on duty and one standby.", src: ["W2"] },
      { part: "flow", icon: "gauge", label: "Flow meter", text: "Every flow-paced loop in the plant uses this signal.", src: ["W2"] },
    ],
    zone: {
      text: "Enclosed screen and grit rooms: electrical equipment as for explosive gas where it can gather, 12 air changes per hour, gas detectors. " + ZONE_STUDY,
      src: ["W2"],
    },
    loads: [
      { part: "screens", tag: "SC-201 A/B", name: "Fine screens", units: "2", kW: 1.5, drive: "DOL", crit: "A", basis: "Typical size, torque protection", src: ["assumed"] },
      { part: "press", tag: "WP-202", name: "Wash press", units: "1", kW: 3, drive: "DOL", crit: "B", basis: "Typical size", src: ["assumed"] },
      { part: "gritair", tag: "B-203 A/B", name: "Grit blowers", units: "1+1", kW: 11, drive: "VFD", crit: "B", basis: "8 L/s·m · 20 m, 35 kPa, 55 % → 10.2 kW", src: ["W2", "calc"] },
      { part: "grit", tag: "GB-204", name: "Grit bridge and classifier", units: "2", kW: 0.75, drive: "DOL", crit: "B", basis: "Typical size", src: ["assumed"] },
    ],
    loops: [
      { part: "dp", tag: "LDIC-201", label: "Screen cleaning", text: "The rake starts on level difference, on a timer, and on high level even if the timer says no.", src: ["W2", "assumed"] },
      { part: "screens", tag: "OS-201", label: "Jam protection", text: "Over-torque stops the rake, reverses once, then alarms.", src: ["assumed"] },
      { part: "gritair", tag: "FIC-203", label: "Grit air", text: "Air follows the number of lanes in use.", src: ["W2"] },
      { part: "screens", tag: "AE-205", label: "Gas detection", text: "Methane and H₂S: ventilation to high, alarm, then power off to non-Ex equipment.", src: ["assumed"] },
    ],
  },
  {
    n: 4,
    title: "Primary settling",
    scene: "primary",
    sim: "settling",
    intro: {
      text: "In a wide, calm tank the water almost stops. Solids sink to the floor and a slow scraper pushes them to the centre, while grease is skimmed off the top.",
      src: ["W7"],
    },
    rows: [
      { icon: "percent", label: "Removal", text: "About one-third of the BOD at 41 m³/m²·day", src: ["W2"] },
      { icon: "stack", label: "Units", text: "Two tanks, so one can be emptied", src: ["W2"] },
      { icon: "ruler", label: "Size", text: "2 × Ø22 m, sized for the storm peak", src: ["calc"] },
    ],
    parts: [
      { part: "well", icon: "arrow-line-right", label: "Centre well", text: "Calms the incoming water and spreads it evenly.", src: ["W7"] },
      { part: "scraper", icon: "gear-six", label: "Scraper bridge", text: "Turns very slowly and pushes sludge to the hopper.", src: ["W7"] },
      { part: "weir", icon: "waves", label: "Overflow weir", text: "Clear water leaves over the notched rim.", src: ["W2"] },
      { part: "scum", icon: "drop-half", label: "Scum skimmer", text: "Collects the grease that floats.", src: ["W7"] },
      { part: "hopper", icon: "funnel", label: "Sludge hopper", text: "The thick sludge waits here for the pump.", src: ["W7"] },
      { part: "pump", icon: "engine", label: "Sludge pumps", text: "Progressive cavity pumps in the pump room.", src: ["assumed"] },
    ],
    zone: {
      text: "Open tanks are usually outside the gas zones; covered scum pits are not. " + ZONE_STUDY,
      src: ["W2"],
    },
    loads: [
      { part: "scraper", tag: "SM-301 A/B", name: "Scraper drives", units: "2", kW: 0.55, drive: "DOL", crit: "B", basis: "Typical size, torque switch", src: ["assumed"] },
      { part: "pump", tag: "P-302 A/B", name: "Primary sludge pumps", units: "1+1", kW: 4, drive: "VFD", crit: "B", basis: "Typical size", src: ["assumed"] },
      { part: "scum", tag: "P-303", name: "Scum pump, Ex rated", units: "1", kW: 2.2, drive: "DOL", crit: "C", basis: "Typical size", src: ["assumed"] },
    ],
    loops: [
      { part: "pump", tag: "KIC-302", label: "Sludge withdrawal", text: "Timed pumping, stopped early when the sludge gets too thin.", src: ["assumed"] },
      { part: "scraper", tag: "WSH-301", label: "Torque", text: "High torque: alarm. Very high: the scraper stops before it bends.", src: ["assumed"] },
      { part: "pump", tag: "PSH-302", label: "Dry run and blockage", text: "Pressure and temperature switches protect the rubber stator.", src: ["assumed"] },
    ],
  },
  {
    n: 5,
    title: "Biological reactor",
    scene: "bioreactor",
    sim: "aeration",
    intro: {
      text: "Five tanks full of bacteria. In the first two there is no air, so they take oxygen from nitrate and turn it into nitrogen gas. In the last three they get air and eat the rest, including ammonia.",
      src: ["W1"],
    },
    rows: [
      { icon: "cube", label: "Volume", text: "2 × 1,000 m³ without air, 3 × 1,333 m³ with air", src: ["W1"] },
      { icon: "arrows-clockwise", label: "Recycle", text: "55,338 m³/day goes round inside, three times the inflow", src: ["W1"] },
      { icon: "lightning", label: "Aeration", text: "3,341 kWh/day in the benchmark's open loop", src: ["W1"] },
    ],
    parts: [
      { part: "anoxic", icon: "flask", label: "Anoxic tanks", text: "No air, only mixing: nitrate becomes nitrogen gas.", src: ["W1"] },
      { part: "mixers", icon: "fan", label: "Mixers", text: "Keep the bacteria from sinking where there is no air.", src: ["W1"] },
      { part: "aerated", icon: "wind", label: "Aerated tanks", text: "Fine bubbles give oxygen and keep everything moving.", src: ["W1"] },
      { part: "diffusers", icon: "circuitry", label: "Diffusers", text: "Porous discs on the floor, 4 m deep in the benchmark.", src: ["W1"] },
      { part: "recycle", icon: "arrows-clockwise", label: "Internal recycle", text: "Brings nitrate back to the start.", src: ["W1"] },
      { part: "probe", icon: "test-tube", label: "Oxygen probe", text: "In the last tank: set-point 2 mg/L.", src: ["W1"] },
    ],
    zone: {
      text: "Open aerated tanks: normally not a gas zone. The danger here is drowning: water full of bubbles does not hold you up, so railings and emergency stops.",
      src: ["assumed"],
    },
    loads: [
      { part: "mixers", tag: "MX-401..404", name: "Submersible mixers", units: "4", kW: 3, drive: "DOL", crit: "B", basis: "5 W/m³ · 2,000 m³ = 10 kW for all", src: ["W1", "calc"] },
      { part: "recycle", tag: "P-402 A/B/C", name: "Internal recycle pumps", units: "2+1", kW: 7.5, drive: "VFD", crit: "C", basis: "0.004 kWh/m³ · 55,338 m³/d = 9.2 kW for both", src: ["W1", "calc"] },
    ],
    loops: [
      { part: "probe", tag: "AIC-501", label: "Dissolved oxygen", text: "PI controller: holds 2 mg/L in the last tank by changing the air.", src: ["W1"] },
      { part: "recycle", tag: "AIC-402", label: "Nitrate", text: "PI controller: holds 1 mg/L nitrate in tank 2 by changing the recycle flow.", src: ["W1"] },
      { part: "mixers", tag: "XA-401", label: "Mixer running", text: "A stopped mixer is only an alarm: the solids settle slowly.", src: ["assumed"] },
    ],
  },
  {
    n: 6,
    title: "Blowers & oxygen",
    scene: "blowers",
    sim: "doloop",
    drawings: ["pid-air"],
    intro: {
      text: "The blowers are the biggest electrical load of the plant. A probe measures the oxygen in the tank, the controller changes their speed, and every bit of air you do not need is money saved.",
      src: ["W6", "W1"],
    },
    rows: [
      { icon: "percent", label: "Share", text: "Aeration can be 50 % or more of the plant's energy", src: ["W6"] },
      { icon: "stack", label: "N+1", text: "Maximum air with the largest blower out of service", src: ["W3"] },
      { icon: "battery-charging", label: "Outage", text: "The generator need not carry full aeration; minimum air may be required", src: ["W2", "W3"] },
    ],
    parts: [
      { part: "blowers", icon: "fan", label: "Turbo blowers", text: "Two on duty, one standby, each with its own drive.", src: ["W3", "assumed"] },
      { part: "header", icon: "pipe", label: "Air header", text: "One pipe for all; its pressure is measured here.", src: ["assumed"] },
      { part: "avalves", icon: "sliders", label: "Air valves", text: "Share the air between the tanks.", src: ["assumed"] },
      { part: "vfd", icon: "lightning", label: "Drives", text: "Frequency converters: watch harmonics and cable length.", src: ["assumed"] },
      { part: "filter", icon: "funnel", label: "Intake filter", text: "Clean, cool air keeps the blower efficient.", src: ["assumed"] },
      { part: "plc", icon: "cpu", label: "Aeration PLC", text: "Runs the oxygen loop and the blower sequence.", src: ["assumed"] },
    ],
    zone: {
      text: "Blower room: normally not a gas zone. Noise and heat are the problem: forced cooling, hearing protection.",
      src: ["assumed"],
    },
    loads: [
      { part: "blowers", tag: "B-501 A/B/C", name: "Turbo blowers", units: "2+1", kW: 110, drive: "VFD", crit: "B", basis: "kLa 240/day in three tanks → 177.7 kW for two", src: ["W1", "calc"] },
      { part: "avalves", tag: "FCV-501..503", name: "Air control valves", units: "3", kW: 0.2, drive: "Feeder", crit: "B", basis: "Typical size", src: ["assumed"] },
      { part: "filter", tag: "FN-502", name: "Room ventilation", units: "1+1", kW: 3, drive: "DOL", crit: "B", basis: "Removes the drives' and motors' heat", src: ["assumed"] },
    ],
    loops: [
      { part: "plc", tag: "AIC-501", label: "Oxygen (outer loop)", text: "Compares the probe with 2 mg/L and asks for more or less air.", src: ["W1"] },
      { part: "avalves", tag: "FIC-501", label: "Air flow (inner loop)", text: "Each tank's valve gives the air it was asked for.", src: ["assumed"] },
      { part: "header", tag: "PIC-501", label: "Header pressure", text: "Blower speed holds the pressure, as low as the most open valve allows.", src: ["assumed"] },
      { part: "blowers", tag: "FSL-501", label: "Surge protection", text: "Too little flow: the blow-off valve opens before the blower surges.", src: ["assumed"] },
    ],
  },
  {
    n: 7,
    title: "Final settling",
    scene: "secondary",
    sim: "ras",
    intro: {
      text: "Here the bacteria sink and the clear water overflows. Most of the sludge goes straight back to the reactor; a little is taken out every day so the plant does not fill up.",
      src: ["W1"],
    },
    rows: [
      { icon: "ruler", label: "Area", text: "1,500 m², 4 m deep", src: ["W1"] },
      { icon: "arrows-clockwise", label: "Return", text: "18,446 m³/day, as much as the inflow", src: ["W1"] },
      { icon: "recycle", label: "Waste", text: "385 m³/day, sludge about 9 days old", src: ["W1"] },
    ],
    parts: [
      { part: "feed", icon: "arrow-line-right", label: "Centre feed", text: "Mixed water enters through the middle column.", src: ["W1"] },
      { part: "blanket", icon: "stack", label: "Sludge blanket", text: "The layer of settled bacteria. If it rises to the weir, solids escape.", src: ["assumed"] },
      { part: "weir", icon: "waves", label: "Overflow weir", text: "Only clear water should get here.", src: ["W2"] },
      { part: "scraper", icon: "gear-six", label: "Scraper", text: "Moves the sludge to the middle, slowly.", src: ["assumed"] },
      { part: "ras", icon: "engine", label: "Return pumps", text: "Full return flow even with the largest pump out.", src: ["W2"] },
      { part: "was", icon: "pipe", label: "Waste pump", text: "Takes out a small, measured flow.", src: ["W1"] },
    ],
    zone: {
      text: "Open tanks: normally outside the gas zones. " + ZONE_STUDY,
      src: ["assumed"],
    },
    loads: [
      { part: "scraper", tag: "SM-601 A/B", name: "Scraper drives", units: "2", kW: 0.75, drive: "DOL", crit: "B", basis: "Typical size, torque switch", src: ["assumed"] },
      { part: "ras", tag: "P-601 A/B/C", name: "Return sludge pumps", units: "2+1", kW: 7.5, drive: "VFD", crit: "B", basis: "0.008 kWh/m³; up to 150 % of the inflow → 9.2 kW for two", src: ["W1", "W2", "calc"] },
      { part: "was", tag: "P-602 A/B", name: "Waste sludge pumps", units: "1+1", kW: 2.2, drive: "VFD", crit: "C", basis: "0.05 kWh/m³ · 385 m³/d = 0.8 kW", src: ["W1", "calc"] },
    ],
    loops: [
      { part: "ras", tag: "FFIC-601", label: "Return ratio", text: "The return flow follows the inlet flow at a chosen ratio.", src: ["W2"] },
      { part: "blanket", tag: "LIC-602", label: "Blanket level", text: "High blanket: more return flow, then an alarm.", src: ["assumed"] },
      { part: "was", tag: "FQIC-602", label: "Sludge age", text: "A daily total of wasted sludge keeps the age constant.", src: ["assumed"] },
    ],
  },
  {
    n: 8,
    title: "Filter & UV",
    scene: "polishing",
    sim: "uv",
    intro: {
      text: "A fine filter takes the last flakes, then the water passes between ultraviolet lamps that stop germs from multiplying. From here it goes to the river.",
      src: ["W7"],
    },
    rows: [
      { icon: "stack", label: "Banks", text: "At least two UV banks in series in each channel", src: ["W2"] },
      { icon: "battery-charging", label: "Outage", text: "Where disinfection is required, it continues through any outage", src: ["W2"] },
      { icon: "shield-check", label: "Nutrients", text: "10 mg/L nitrogen, 0.7 mg/L phosphorus from 10,000 to 150,000 p.e. (tertiary)", src: ["W4"] },
    ],
    parts: [
      { part: "filter", icon: "funnel", label: "Disc filter", text: "Cloth discs turn slowly; a spray cleans them.", src: ["assumed"] },
      { part: "backwash", icon: "engine", label: "Backwash pump", text: "Starts when the level in front of the discs rises.", src: ["assumed"] },
      { part: "uv", icon: "sun", label: "UV banks", text: "Lamps in quartz sleeves, hung in the channel.", src: ["W2"] },
      { part: "ballast", icon: "lightning", label: "Ballast cabinets", text: "Feed the lamps; a source of harmonics.", src: ["assumed"] },
      { part: "sensors", icon: "eyedropper", label: "UV & turbidity", text: "Intensity, transmittance and turbidity.", src: ["assumed"] },
      { part: "outfall", icon: "waves", label: "Outfall", text: "Flow meter and sampler, then the river.", src: ["W2"] },
    ],
    zone: {
      text: "Open channel, clean water: normally not a gas zone. Interlock the covers: ultraviolet light burns eyes and skin.",
      src: ["assumed"],
    },
    loads: [
      { part: "filter", tag: "DF-701 A/B", name: "Disc filter drives", units: "2", kW: 1.5, drive: "VFD", crit: "B", basis: "Typical size", src: ["assumed"] },
      { part: "backwash", tag: "P-702 A/B", name: "Backwash pumps", units: "1+1", kW: 7.5, drive: "DOL", crit: "B", basis: "Typical size", src: ["assumed"] },
      { part: "ballast", tag: "UV-701..703", name: "UV banks", units: "2+1", kW: 15, drive: "Feeder", crit: "A", basis: "Two banks give 30 mJ/cm² at the storm peak and 65 % transmittance", src: ["W2", "calc", "assumed"] },
    ],
    loops: [
      { part: "uv", tag: "AIC-701", label: "Dose pacing", text: "Flow and transmittance decide how many banks are lit.", src: ["calc"] },
      { part: "backwash", tag: "LIC-702", label: "Backwash", text: "Level before the discs starts the spray.", src: ["assumed"] },
      { part: "sensors", tag: "AAH-703", label: "Low intensity", text: "Separate alarms for lamp failure and low intensity; the wiper runs, then the next bank starts.", src: ["W2", "assumed"] },
      { part: "outfall", tag: "FQI-704", label: "Compliance record", text: "Flow, samples and alarms are logged on a UPS.", src: ["W2"] },
    ],
  },
  {
    n: 9,
    title: "Sludge & biogas",
    scene: "sludge",
    sim: "biogas",
    intro: {
      text: "All the sludge ends here. It is thickened, kept warm without air for weeks, then spun dry. The gas it gives off runs an engine that makes electricity and heat for the plant.",
      src: ["W7"],
    },
    rows: [
      { icon: "thermometer", label: "Warm", text: "29–38 °C for the usual (mesophilic) digestion", src: ["W2"] },
      { icon: "flame", label: "Gas", text: "About 60 % methane", src: ["W9"] },
      { icon: "recycle", label: "Use", text: "The engine's heat keeps the digester warm", src: ["W7"] },
    ],
    parts: [
      { part: "thickener", icon: "funnel", label: "Thickener", text: "Takes out the easy water first.", src: ["W7"] },
      { part: "digester", icon: "cylinder", label: "Digester", text: "Closed, heated and mixed. No air gets in.", src: ["W7", "W2"] },
      { part: "holder", icon: "cloud", label: "Gas holder", text: "A membrane that rises and falls with the gas.", src: ["assumed"] },
      { part: "chp", icon: "engine", label: "CHP engine", text: "Electricity for the plant, heat for the digester.", src: ["W7"] },
      { part: "flare", icon: "flame", label: "Flare", text: "Burns the gas that cannot be used.", src: ["W2"] },
      { part: "centrifuge", icon: "gear-six", label: "Centrifuge", text: "Spins the digested sludge into a cake.", src: ["W7"] },
    ],
    zone: {
      text: "Same plant, two answers: a Hungarian decree calls the inside of the gas holder Zone 0, the IEC 60079-10-1 calculation gives Zone 2. The study and the local law decide, before you buy equipment.",
      src: ["W5"],
    },
    loads: [
      { part: "thickener", tag: "TH-801", name: "Drum thickener and feed", units: "1+1", kW: 5.5, drive: "VFD", crit: "C", basis: "Typical size", src: ["assumed"] },
      { part: "digester", tag: "P-902 A/B", name: "Digester mixing pumps, Ex where needed", units: "1+1", kW: 15, drive: "Soft starter", crit: "B", basis: "Typical size", src: ["assumed"] },
      { part: "digester", tag: "P-903 A/B", name: "Heating loop pumps", units: "1+1", kW: 4, drive: "DOL", crit: "B", basis: "Typical size", src: ["assumed"] },
      { part: "centrifuge", tag: "CF-901", name: "Centrifuge", units: "1", kW: 37, drive: "VFD", crit: "C", basis: "Long run-up: high inertia", src: ["assumed"] },
      { part: "chp", tag: "G-904", name: "CHP generator (source, not load)", units: "1", kW: -130, drive: "Feeder", crit: "C", basis: "4,000 kg solids/day → about 127 kW", src: ["W9", "calc"] },
    ],
    loops: [
      { part: "digester", tag: "TIC-903", label: "Temperature", text: "Hot water through the heat exchanger, slow changes only.", src: ["W2", "assumed"] },
      { part: "holder", tag: "LIC-904", label: "Gas level", text: "High: the engine speeds up, then the flare lights. Low: the engine stops.", src: ["assumed"] },
      { part: "digester", tag: "PSV-905", label: "Pressure protection", text: "Pressure and vacuum relief with flame traps, mechanical, no PLC.", src: ["W2"] },
      { part: "chp", tag: "ESD-906", label: "Gas detection", text: "Gas in the engine room: gas valve shuts, engine stops, fans to full.", src: ["assumed"] },
    ],
  },
  {
    n: 10,
    title: "Back to drinking water",
    scene: "reuse",
    sim: "ro",
    intro: {
      text: "An optional extra plant, not part of a normal one. Micro-filters, reverse osmosis and strong UV with peroxide can turn the treated water into drinking quality. Some dry regions do it; most plants stop at the river.",
      src: ["W11"],
    },
    rows: [
      { icon: "flow-arrow", label: "Train", text: "Microfiltration, then reverse osmosis, then UV with oxidant", src: ["W11"] },
      { icon: "lightning", label: "Energy", text: "0.23–2.0 kWh/m³ for published trains, pumping to the plant not included", src: ["W11"] },
      { icon: "warning", label: "Limit", text: "Needs its own permit, monitoring and barriers", src: ["W11"] },
    ],
    parts: [
      { part: "mf", icon: "funnel", label: "Microfiltration", text: "Hollow fibres stop the particles that would foul the next step.", src: ["W11"] },
      { part: "hp", icon: "engine", label: "High-pressure pump", text: "Pushes the water through the membrane.", src: ["W11"] },
      { part: "ro", icon: "cylinder", label: "Reverse osmosis", text: "Salt and dissolved chemicals stay behind.", src: ["W11"] },
      { part: "conc", icon: "warning", label: "Concentrate", text: "The salty stream that must go somewhere.", src: ["W11"] },
      { part: "aop", icon: "sun", label: "UV + oxidant", text: "Breaks what slipped through the membrane.", src: ["W11"] },
      { part: "tank", icon: "shield-check", label: "Product tank", text: "Water is checked before it leaves.", src: ["W11"] },
    ],
    zone: {
      text: "Normally not a gas zone. Chemicals are the hazard: peroxide and acid, spill basins, eye showers.",
      src: ["assumed"],
    },
    loads: [
      { part: "mf", tag: "P-A01 A/B", name: "MF feed pumps", units: "1+1", kW: 15, drive: "VFD", crit: "C", basis: "Typical size, 100 m³/h", src: ["assumed"] },
      { part: "hp", tag: "P-A02 A/B", name: "RO pumps", units: "1+1", kW: 55, drive: "VFD", crit: "C", basis: "12 bar · 100 m³/h / (36 · 0.75) = 44.4 kW", src: ["calc", "assumed"] },
      { part: "aop", tag: "UV-A03", name: "UV/AOP reactor", units: "1", kW: 20, drive: "Feeder", crit: "C", basis: "Typical size", src: ["assumed"] },
    ],
    loops: [
      { part: "hp", tag: "FIC-A02", label: "Permeate flow", text: "Pump speed holds the permeate flow as the membrane ages.", src: ["assumed"] },
      { part: "conc", tag: "FFIC-A03", label: "Recovery", text: "The concentrate valve holds the recovery.", src: ["assumed"] },
      { part: "ro", tag: "AIT-A04", label: "Membrane integrity", text: "Conductivity up: divert the water, do not send it on.", src: ["assumed"] },
      { part: "aop", tag: "AIC-A05", label: "Barrier check", text: "UV lamp fault: the product valve closes by itself.", src: ["assumed"] },
    ],
  },
  {
    n: 11,
    title: "Power supply",
    scene: "electrical",
    sim: "supply",
    drawings: ["sld"],
    intro: {
      text: "Two transformers feed two halves of one switchboard. If one is lost, the other takes everything. If the mains is lost, a generator carries what must not stop, and the biogas engine lets go.",
      src: ["W2", "calc"],
    },
    rows: [
      { icon: "lightning", label: "Demand", text: "404 kW, 431 kVA at the storm peak", src: ["calc"] },
      { icon: "stack", label: "N-1", text: "One 630 kVA transformer carries it all: 68 %, or 50 % with the biogas engine running", src: ["calc"] },
      { icon: "battery-charging", label: "Generator", text: "271 kW on a 400 kVA set (320 kW)", src: ["calc"] },
    ],
    parts: [
      { part: "mv", icon: "plugs-connected", label: "MV switchgear", text: "Two 20 kV feeders from separate substations, if the utility can give them.", src: ["W2", "assumed"] },
      { part: "tr", icon: "lightning", label: "Transformers", text: "2 × 630 kVA, 20/0.4 kV. Each can carry the whole plant.", src: ["calc"] },
      { part: "lv", icon: "circuitry", label: "Main switchboard", text: "Two bus sections, tie normally open. The duty pumps and blowers sit on different halves.", src: ["assumed"] },
      { part: "gen", icon: "engine", label: "Generator", text: "400 kVA, starts by itself and takes the loads step by step.", src: ["W2", "calc"] },
      { part: "vfd", icon: "sliders", label: "Drives", text: "About three-quarters of the load: plan for harmonics.", src: ["calc"] },
      { part: "ups", icon: "battery-charging", label: "UPS & batteries", text: "Controls, network and trip coils never lose power.", src: ["assumed"] },
    ],
    zone: {
      text: "Put the electrical rooms outside the gas zones, with clean air blown in: H₂S eats copper and contacts. Motors in a gas zone on a drive must be certified for that drive.",
      src: ["std", "assumed"],
    },
    loads: [],
    loops: [
      { part: "lv", tag: "ATS-001", label: "Transfer", text: "One incomer lost: it opens, the tie closes after a delay. Two of three at most, locked mechanically.", src: ["assumed"] },
      { part: "gen", tag: "GCP-001", label: "Generator start", text: "Mains lost: start, reach speed, prove both incomers open, close, then load in steps.", src: ["W2", "assumed"] },
      { part: "lv", tag: "LSH-001", label: "Load shedding", text: "Category C is cut before the generator breaker closes.", src: ["assumed"] },
      { part: "mv", tag: "LOM-001", label: "Loss of mains", text: "The CHP and any solar trip off a dead network (EN 50549).", src: ["std"] },
      { part: "lv", tag: "F-001", label: "Protection", text: "About 25 kA from a transformer, about 5 kA from the generator: two setting groups.", src: ["calc", "assumed"] },
      { part: "vfd", tag: "PQ-001", label: "Power quality", text: "Harmonic study with the generator as source; active front ends on the blowers if needed.", src: ["assumed"] },
    ],
  },
  {
    n: 12,
    title: "Automation",
    scene: "control",
    sim: "events",
    drawings: ["network", "pid-lift", "pid-air"],
    intro: {
      text: "Sensors tell a PLC what happens, the PLC decides, and people watch on the SCADA screens. What protects life or the environment does not depend on any of them: it is wired directly.",
      src: ["assumed"],
    },
    rows: [
      { icon: "cpu", label: "I/O", text: "198 digital inputs, 62 outputs, 36 analog, before 20 % spare", src: ["calc", "assumed"] },
      { icon: "network", label: "Network", text: "Ring between areas: one cut stops nothing", src: ["assumed"] },
      { icon: "bell", label: "Alarms", text: "Each alarm needs an action; if there is none, it is only an event", src: ["std"] },
    ],
    parts: [
      { part: "field", icon: "gauge", label: "Field devices", text: "Transmitters, switches, drives and actuators.", src: ["assumed"] },
      { part: "rio", icon: "circuitry", label: "Remote I/O", text: "One panel per area, close to the machines.", src: ["assumed"] },
      { part: "plc", icon: "cpu", label: "PLC pair", text: "Two controllers; the second takes over without a bump.", src: ["assumed"] },
      { part: "net", icon: "network", label: "Network", text: "Control ring, firewall, then the office and remote access.", src: ["std", "assumed"] },
      { part: "scada", icon: "monitor", label: "SCADA", text: "Two servers, screens, alarms, records for the permit.", src: ["assumed"] },
      { part: "safety", icon: "shield-check", label: "Hard-wired safety", text: "Floats, gas, emergency stops and overpressure, without the PLC.", src: ["assumed"] },
    ],
    zone: {
      text: "Signals from a gas zone usually come through intrinsically safe barriers. Remote access goes through a separate zone (IEC 62443), never straight to the PLC.",
      src: ["std"],
    },
    loads: [
      { part: "plc", tag: "UPS-801 A/B", name: "Control room UPS", units: "1+1", kW: 3, drive: "Feeder", crit: "A", basis: "PLC, servers, network: one unit per bus, counted in SV-001", src: ["assumed"] },
      { part: "rio", tag: "RIO-1..6", name: "Remote I/O panels", units: "6", kW: 0.3, drive: "Feeder", crit: "A", basis: "Fed from UPS, counted in SV-001", src: ["assumed"] },
    ],
    loops: [
      { part: "plc", tag: "SEQ-001", label: "Duty and standby", text: "Every pair of machines: same block, same screens, automatic swap.", src: ["assumed"] },
      { part: "plc", tag: "SEQ-002", label: "Restart after power loss", text: "Machines come back one by one in an agreed order.", src: ["W2"] },
      { part: "field", tag: "SEQ-003", label: "Bad signals", text: "A lost 4–20 mA signal is never taken as zero: alarm and fallback.", src: ["assumed"] },
      { part: "safety", tag: "SEQ-004", label: "Safe state", text: "Each output has a state for loss of PLC, network or power, written down in the cause and effect table.", src: ["assumed"] },
      { part: "scada", tag: "SEQ-005", label: "Records", text: "Flows, samples and alarms kept for the permit; computers on UPS.", src: ["W2"] },
    ],
  },
];
