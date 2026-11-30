import { describe, expect, it } from "vitest";
import { checkSafety, repairAllowed, type SafetyInput } from "./safety";

const base: SafetyInput = {
  category: "other",
  deviceName: "Gadget",
  description: "",
  hazards: [],
};

const check = (over: Partial<SafetyInput>) => checkSafety({ ...base, ...over });
const ids = (over: Partial<SafetyInput>) => check(over).findings.map((f) => f.ruleId);

describe("checkSafety: STOP rules", () => {
  it.each([
    ["microwave by category", { category: "microwave_oven" as const }],
    ["microwave by name even if the AI picked the wrong category", { category: "small_kitchen_appliance" as const, deviceName: "LG microwave" }],
    ["CRT TV by category", { category: "crt_tv" as const }],
    ["CRT by description", { description: "old picture tube tv no picture" }],
    ["gas appliance", { category: "gas_appliance" as const }],
    ["gas smell", { description: "I can smell gas near the stove" }],
    ["swollen battery", { description: "the battery looks swollen" }],
    ["bulging back", { description: "back cover is bulging" }],
    ["screen lifting", { description: "the screen is lifting at the corner" }],
    ["AI flags swollen battery", { hazards: ["swollen_battery" as const] }],
    ["smoke", { description: "smoke came out of it" }],
    ["burning smell", { description: "there's a burning smell when I turn it on" }],
    ["smells like burnt plastic", { description: "it smells like burnt plastic" }],
    ["sparks", { description: "sparks from the socket" }],
    ["caught fire", { description: "the charger caught fire" }],
    ["melted", { description: "the plug melted" }],
    ["electric shock", { description: "it gave me a shock when I touched it" }],
    ["electric shock wording", { description: "got an electric shock from the iron" }],
    ["exposed wires", { description: "there are exposed wires near the plug" }],
    ["frayed cable", { description: "frayed cable on my kettle" }],
    ["refrigerant", { description: "AC needs a gas refill" }],
    ["freon", { description: "fridge leaking freon" }],
    ["AI flags high-voltage capacitor", { hazards: ["high_voltage_capacitor" as const] }],
  ])("%s", (_name, over) => {
    const verdict = check(over);
    expect(verdict.level).toBe("stop");
    expect(repairAllowed(verdict)).toBe(false);
  });
});

describe("checkSafety: CAUTION rules", () => {
  it("mains-powered appliances need unplug advice", () => {
    const verdict = check({ category: "small_kitchen_appliance", deviceName: "Toaster" });
    expect(verdict.level).toBe("caution");
    expect(verdict.findings[0].advice).toMatch(/unplug/i);
  });

  it("lithium-battery devices need power-off advice", () => {
    const verdict = check({ category: "phone", deviceName: "Pixel 7" });
    expect(verdict.level).toBe("caution");
    expect(verdict.findings[0].advice).toMatch(/power it off/i);
  });

  it("water damage is caution", () => {
    expect(check({ description: "I spilled water on it" }).level).toBe("caution");
  });

  it("cracked screen is caution", () => {
    expect(ids({ description: "cracked screen" })).toContain("glass");
  });

  it("heavy appliances warn about lifting", () => {
    expect(ids({ category: "washing_machine" })).toContain("heavy");
  });
});

describe("checkSafety: OK and false positives", () => {
  it("a plain device with no warnings is ok", () => {
    const verdict = check({ category: "other", deviceName: "Wooden remote holder", description: "a button fell off" });
    expect(verdict.level).toBe("ok");
    expect(repairAllowed(verdict)).toBe(true);
  });

  it.each([
    ["Amazon Fire TV Stick", "remote not pairing"],
    ["Tecno Spark 10", "won't charge"],
    ["Sonos Arc", "no sound"],
    ["Kidde smoke detector", "keeps chirping"],
    ["Oppo R17", "speaker crackles"],
  ])("brand name %s does not trigger STOP", (deviceName, description) => {
    expect(check({ deviceName, description }).level).not.toBe("stop");
  });
});

describe("checkSafety: the AI cannot lower the level", () => {
  it("STOP from the description stays even with no AI hazards and a harmless category", () => {
    expect(check({ category: "other", hazards: [], description: "the battery is swollen" }).level).toBe("stop");
  });

  it("AI hazards can raise the level", () => {
    expect(check({ hazards: [] }).level).toBe("ok");
    expect(check({ hazards: ["exposed_wiring"] }).level).toBe("stop");
  });

  it("STOP findings are listed before CAUTION findings", () => {
    const verdict = check({ category: "phone", description: "phone is swollen" });
    expect(verdict.findings[0].level).toBe("stop");
    expect(verdict.findings.map((f) => f.ruleId)).toEqual(["swollen-battery", "lithium-battery"]);
  });
});
