// Screenshots of /wastewater/ for review: node scripts/shot-ww.mjs [lesson ...]. Saves shots/ww-N.png, prints console errors.
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";
import { createServer } from "vite";
import { ROOT, fail } from "./lib.mjs";

const list = process.argv.slice(2).map(Number);
const lessons = list.length ? list : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const server = await createServer({ root: ROOT, server: { port: 5198, strictPort: true }, logLevel: "error" });
await server.listen();
const browser = await chromium.launch({ channel: "chrome" });
mkdirSync(resolve(ROOT, "shots"), { recursive: true });
let bad = 0;
for (const n of lessons) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`http://localhost:5198/wastewater/?lesson=${n}`);
  try {
    await page.waitForFunction(() => window.__learnReady === true, null, { timeout: 60000 });
  } catch { errors.push("page not ready"); }
  await page.waitForTimeout(1500);
  await page.screenshot({ path: resolve(ROOT, `shots/ww-${n}.png`) });
  bad += errors.length;
  console.log(`lesson ${n}: ${errors.length ? errors.join(" | ") : "no console errors"}`);
  await page.close();
}
await browser.close();
await server.close();
if (bad) fail(`${bad} console errors`);
console.log("wastewater screenshots done");
