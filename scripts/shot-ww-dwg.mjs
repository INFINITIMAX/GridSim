// Screenshots of the four schematics of /wastewater/, inline and enlarged (review helper).
import { resolve } from "node:path";
import { chromium } from "@playwright/test";
import { createServer } from "vite";
import { ROOT } from "./lib.mjs";

const server = await createServer({ root: ROOT, server: { port: 5198, strictPort: true }, logLevel: "error" });
await server.listen();
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("pageerror", (e) => console.log("ERROR", e.message));
const go = async (n) => {
  await page.goto(`http://localhost:5198/wastewater/?lesson=${n}`);
  await page.waitForFunction(() => window.__learnReady === true, null, { timeout: 60000 });
  await page.waitForTimeout(700);
};
const shot = (name) => page.screenshot({ path: resolve(ROOT, `shots/ww-${name}.png`) });
await go(11); await page.locator("#sim select[name=scenario]").selectOption("0"); await page.waitForTimeout(300); await shot("11");
const { DRAWINGS } = await server.ssrLoadModule("/wastewater/drawings/index.ts");
for (const d of Object.values(DRAWINGS)) {
  await page.setContent(`<body style="margin:0;background:#f8f9fa">${d.render()}</body>`);
  await page.setViewportSize({ width: d.viewBox[0], height: d.viewBox[1] });
  await shot(`dwg-${d.id}`);
}
await page.setViewportSize({ width: 1440, height: 900 });
await go(12); await page.locator("#sim [data-run]").click(); await page.waitForTimeout(4200); await shot("12"); await page.click(".dwg-big"); await page.waitForTimeout(500); await shot("12-big"); await page.keyboard.press("Escape"); await go(11); await page.locator("#tabs [data-tab=power]").click(); await page.locator("[data-brk=Q3]").click(); await page.waitForTimeout(300); await shot("11-power");
for (const n of [11, 12]) {
  await go(n);
  await page.locator("#vsw button").first().click();
  await page.waitForTimeout(900);
  await shot(`${n}-3d`);
}
await browser.close();
await server.close();
