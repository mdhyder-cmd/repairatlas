// Runs one REAL diagnosis (uses 1 Gemini request) through the UI and saves a screenshot.
// Usage: node scripts/real-check.mjs <photo> "<description>"   (with `npm run dev` running)
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";

const [photo, description = ""] = process.argv.slice(2);
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = ".impeccable/review";
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: "reduce" });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));

const started = Date.now();
let reply = null;
page.on("response", async (res) => {
  if (res.url().endsWith("/api/diagnose")) reply = await res.json().catch(() => null);
});

await page.goto(BASE, { waitUntil: "networkidle" });
if (photo) {
  await page.locator('input[type="file"]').nth(1).setInputFiles(photo);
  await page.getByText("Change photo").waitFor();
}
if (description) await page.getByRole("textbox").fill(description);
await page.getByRole("button", { name: "Diagnose" }).click();
await page.locator("text=/Likely causes|Stop\\. Don|The lab hit|couldn't|busy/").first().waitFor({ timeout: 70000 });
const seconds = ((Date.now() - started) / 1000).toFixed(1);
await page.waitForTimeout(900);
const name = `real-${(photo ?? "text").replace(/^.*[\\/]/, "").replace(/\.\w+$/, "")}`;
await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });

const d = reply?.diagnosis;
console.log(`${seconds}s via ${reply?.model ?? "?"} -> ${OUT}/${name}.png`);
if (reply?.error) console.log("ERROR:", reply.error);
if (d) {
  console.log(`DEVICE: ${d.device.name} [${d.device.category}] ${Math.round(d.device.confidence * 100)}%`);
  console.log(`SAFETY: ${reply.safety.level} (${reply.safety.findings.map((f) => f.ruleId).join(", ")}) hazards=${d.hazards.join(",")}`);
  for (const c of d.causes) console.log(`CAUSE: ${c.title} ${Math.round(c.likelihood * 100)}% ${c.difficulty}/${c.partCost} q="${c.ifixitQuery}"`);
  for (const p of d.parts) console.log(`PART: ${p.label} -> ${p.causeId} [${p.box.join(",")}]`);
}
if (errors.length) console.log("PAGE ERRORS:", errors.join(" | "));
await browser.close();
