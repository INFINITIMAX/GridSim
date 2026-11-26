// Screenshots of the Power and Control tabs and of a few simulators of /wastewater/ (review helper).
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
};
const shot = (name) => page.screenshot({ path: resolve(ROOT, `shots/ww-${name}.png`) });
await go(2);
await page.click("[data-tab=power]");
await page.waitForTimeout(400);
await page.locator("#panel-body button").first().click();
await page.waitForTimeout(400);
await shot("tab-power");
await go(6);
await page.click("[data-tab=control]");
await page.locator("#sim .act").first().click();
await page.waitForTimeout(800);
await shot("tab-control");
await go(7);
await page.evaluate(() => { const e = document.querySelector("#sim input[name=mlss]"); e.value = "6000"; e.dispatchEvent(new Event("input", { bubbles: true })); });
await page.waitForTimeout(1500);
await shot("sim-7");
await browser.close();
await server.close();
