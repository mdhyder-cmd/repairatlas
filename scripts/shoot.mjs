// Walks the repair flow in a real browser and saves screenshots.
// The diagnose call is faked so no Gemini quota is used; iFixit calls are real.
// Usage: node scripts/shoot.mjs   (with `npm run dev` running)
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = ".impeccable/review";
mkdirSync(OUT, { recursive: true });

const toaster = {
  model: "fake-model",
  diagnosis: {
    device: { name: "Pop-up toaster", category: "small_kitchen_appliance", confidence: 0.82 },
    summary: "The heating element has probably broken, so the slots stay cold.",
    hazards: ["mains_voltage_inside"],
    causes: [
      { id: "heating-element", title: "Broken heating element", why: "The lever stays down but nothing glows, which points at a snapped element wire.", likelihood: 0.55, ifixitQuery: "toaster heating element", quickCheck: "Look into the slots with a torch and check for a visibly broken wire.", difficulty: "moderate", partCost: "small", minutes: 45 },
      { id: "thermal-fuse", title: "Blown thermal fuse", why: "A fuse cuts all heat at once if the toaster overheated before.", likelihood: 0.3, ifixitQuery: "toaster thermal fuse", quickCheck: "Try a different wall socket to rule out the outlet.", difficulty: "difficult", partCost: "small", minutes: 60 },
      { id: "lever-switch", title: "Worn lever switch", why: "If the contacts under the lever are dirty, power never reaches the element.", likelihood: 0.15, ifixitQuery: "toaster lever switch", quickCheck: "Listen for a click when you press the lever down.", difficulty: "moderate", partCost: "large", minutes: 40 },
    ],
    questions: [
      { id: "glow-1", text: "Do any of the wires inside glow orange at all?", yesFavors: ["heating-element"], noFavors: ["thermal-fuse", "lever-switch"] },
      { id: "click-2", text: "Does the lever stay down when you press it?", yesFavors: ["heating-element", "thermal-fuse"], noFavors: ["lever-switch"] },
    ],
    parts: [
      { causeId: "heating-element", label: "Heating element", box: [150, 120, 520, 480] },
      { causeId: "heating-element", label: "Element clip", box: [600, 520, 760, 700] },
      { causeId: "lever-switch", label: "Lever switch", box: [30, 760, 200, 960] },
    ],
  },
  safety: {
    level: "caution",
    findings: [
      { ruleId: "mains-power", level: "caution", reason: "This runs on mains power.", advice: "Unplug it and wait a few minutes before you open anything. Never work on it while it's plugged in." },
    ],
  },
};

const swollen = {
  ...toaster,
  diagnosis: {
    ...toaster.diagnosis,
    device: { name: "Samsung Galaxy A52", category: "phone", confidence: 0.9 },
    summary: "The battery has swollen and is pushing the screen up.",
    hazards: ["swollen_battery"],
  },
  safety: {
    level: "stop",
    findings: [
      { ruleId: "swollen-battery", level: "stop", reason: "A swollen or damaged lithium battery can catch fire or explode.", advice: "Stop charging it and don't press, puncture or try to remove it. Put the device on a non-flammable surface away from anything that burns, and take it to a repair shop or battery recycler." },
      { ruleId: "lithium-battery", level: "caution", reason: "This has a lithium battery inside.", advice: "Power it off fully." },
    ],
  },
};

const browser = await chromium.launch({
  executablePath: process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe",
});

async function run(name, viewport, reply, steps) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    isMobile: viewport.width < 600,
    hasTouch: viewport.width < 600,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.route("**/api/diagnose", async (route) => {
    await new Promise((r) => setTimeout(r, 600));
    await route.fulfill({ json: reply });
  });
  await page.goto(BASE, { waitUntil: "networkidle" });
  const width = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  if (width[0] > width[1]) errors.push(`horizontal overflow: ${width[0]} > ${width[1]}`);
  try {
    await steps(page);
  } catch (err) {
    errors.push(err.message.split("\n")[0]);
  }
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
  console.log(name, errors.length ? `ERRORS: ${errors.join(" | ")}` : "ok");
  await context.close();
}

const desktop = { width: 1440, height: 1000 };
const mobile = { width: 390, height: 844 };

for (const [label, vp] of [["desktop", desktop], ["mobile", mobile]]) {
  await run(`${label}`, vp, toaster, async () => {});

  await run(`${label}-result`, vp, toaster, async (page) => {
    await page.locator('input[type="file"]').nth(1).setInputFiles("scripts/sample-photo.jpg");
    await page.getByText("Change photo").waitFor();
    await page.getByRole("button", { name: "Toaster clicks down but never heats" }).click();
    await page.getByRole("button", { name: "Diagnose" }).click();
    await page.getByText("Likely causes").waitFor();
    await page.getByText("Yes", { exact: true }).first().click();
    await page.waitForTimeout(700);
    await page.evaluate(() => window.scrollTo(0, 0));
  });

  await run(`${label}-guide`, vp, toaster, async (page) => {
    await page.getByRole("button", { name: "Toaster clicks down but never heats" }).click();
    await page.getByRole("button", { name: "Diagnose" }).click();
    await page.getByRole("button", { name: "Find repair guides" }).first().click();
    const guide = page.getByRole("button", { name: /element replacement/i }).first();
    await guide.waitFor({ timeout: 15000 });
    await guide.click();
    await page.getByText(/steps done/).waitFor({ timeout: 15000 });
    await page.locator('input[type="checkbox"]').first().check();
    await page.getByRole("button", { name: "It works again" }).click();
    await page.getByText("It's alive!").waitFor();
    await page.waitForLoadState("networkidle");
  });

  // Photo + markers on the lever switch, whose part costs too much: the recycle verdict.
  await run(`${label}-recycle`, vp, toaster, async (page) => {
    await page.locator('input[type="file"]').nth(1).setInputFiles("scripts/sample-photo.jpg");
    await page.getByText("Change photo").waitFor();
    await page.getByRole("button", { name: "Toaster clicks down but never heats" }).click();
    await page.getByRole("button", { name: "Diagnose" }).click();
    await page.getByRole("button", { name: "Find repair guides" }).nth(2).click();
    await page.getByText("Probably not worth fixing").waitFor();
    await page.waitForTimeout(800);
  });

  // Sample patients use saved results, so these never call the AI.
  await run(`${label}-sample-fan`, vp, toaster, async (page) => {
    await page.getByRole("button", { name: "Wobbly fan" }).click();
    await page.getByText("Likely causes").waitFor({ timeout: 10000 });
    await page.waitForTimeout(800);
    await page.evaluate(() => window.scrollTo(0, 0));
  });

  await run(`${label}-sample-stop`, vp, toaster, async (page) => {
    await page.getByRole("button", { name: "Swollen battery" }).click();
    await page.getByText("Stop. Don't repair this at home.").waitFor({ timeout: 10000 });
    await page.waitForTimeout(500);
    await page.evaluate(() => window.scrollTo(0, 0));
  });

  await run(`${label}-stop`, vp, swollen, async (page) => {
    await page.getByRole("textbox").fill("Back of my phone is bulging and the screen is lifting");
    await page.getByRole("button", { name: "Diagnose" }).click();
    await page.getByText("Stop. Don't repair this at home.").waitFor();
  });
}

await browser.close();
