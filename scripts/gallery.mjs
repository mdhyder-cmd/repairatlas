// Takes gallery screenshots from the LIVE site using sample patients (no AI calls).
// Usage: node scripts/gallery.mjs
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";

const BASE = process.env.BASE_URL ?? "https://repairatlas.vercel.app";
const OUT = "docs/screenshots";
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe",
});

async function shot(name, steps) {
  // 1440x960 at 1.5x gives 2160x1440: the 3:2 shape Devpost's gallery recommends.
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1.5, reducedMotion: "reduce" });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await steps(page);
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/${name}.jpg`, type: "jpeg", quality: 82 });
  console.log("saved", `${OUT}/${name}.jpg`);
  await page.close();
}

await shot("1-start", async (page) => {
  await page.getByText("Try a sample patient").scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollTo(0, 0));
});

await shot("2-diagnosis", async (page) => {
  await page.getByRole("button", { name: "Wobbly fan" }).click();
  await page.getByText("Likely causes").waitFor({ timeout: 15000 });
  await page.getByText("Yes", { exact: true }).first().click();
  await page.evaluate(() => window.scrollTo(0, 0));
});

await shot("3-stop", async (page) => {
  await page.getByRole("button", { name: "Swollen battery" }).click();
  await page.getByText("Stop. Don't repair this at home.").waitFor({ timeout: 15000 });
  await page.evaluate(() => window.scrollTo(0, 0));
});

await shot("4-guide", async (page) => {
  await page.getByRole("button", { name: "Cold toaster" }).click();
  await page.getByText("Likely causes").waitFor({ timeout: 15000 });
  await page.getByRole("button", { name: "Find repair guides" }).first().click();
  const guide = page.getByRole("button", { name: /heating element replacement/i }).first();
  await guide.waitFor({ timeout: 20000 });
  await guide.click();
  await page.getByText(/steps done/).waitFor({ timeout: 20000 });
  await page.locator('input[type="checkbox"]').first().check();
  await page.waitForLoadState("networkidle");
  // Let the app's own smooth scroll finish, then put the guide title near the top.
  await page.waitForTimeout(1500);
  const title = page.locator("h3", { hasText: /heating element replacement/i }).first();
  await title.evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 140, behavior: "instant" }));
});

await browser.close();
