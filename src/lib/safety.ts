import type {
  DeviceCategory,
  Hazard,
  SafetyFinding,
  SafetyLevel,
  SafetyVerdict,
} from "./schema";

/**
 * Hard-coded danger rules. Gemini output is only one of the inputs, so the AI
 * can add findings but can never remove one. See .kiro/steering/safety.md.
 */

export type SafetyInput = {
  category: DeviceCategory;
  deviceName: string;
  description: string;
  hazards: readonly Hazard[];
};

type Rule = {
  id: string;
  level: SafetyLevel;
  reason: string;
  advice: string;
  categories?: readonly DeviceCategory[];
  hazards?: readonly Hazard[];
  /** Tested against the device name and the user's description. */
  pattern?: RegExp;
};

const MAINS_POWERED: readonly DeviceCategory[] = [
  "desktop_pc",
  "tv_monitor",
  "audio",
  "game_console",
  "charger_power_adapter",
  "small_kitchen_appliance",
  "washing_machine",
  "refrigerator",
  "air_conditioner",
  "large_appliance",
  "heater",
  "fan",
  "lighting",
  "power_tool",
];

const LITHIUM_BATTERY: readonly DeviceCategory[] = [
  "phone",
  "tablet",
  "laptop",
  "camera",
  "battery_pack",
  "e_bike_scooter",
];

export const RULES: readonly Rule[] = [
  {
    id: "microwave",
    level: "stop",
    reason: "Microwave ovens hold a deadly charge inside, even when unplugged.",
    advice: "Don't open the case. Unplug it and take it to a repair shop, or recycle it as e-waste.",
    categories: ["microwave_oven"],
    hazards: ["microwave_magnetron"],
    pattern: /\b(micro\s?wave|magnetron)\b/i,
  },
  {
    id: "crt",
    level: "stop",
    reason: "Old tube TVs and monitors store very high voltage for weeks after unplugging.",
    advice: "Don't open the back. A TV technician or an e-waste recycler should handle it.",
    categories: ["crt_tv"],
    hazards: ["crt_high_voltage"],
    pattern: /\b(crt|tube (tv|television|monitor)|picture tube)\b/i,
  },
  {
    id: "gas",
    level: "stop",
    reason: "Gas appliances can leak, catch fire or produce carbon monoxide.",
    advice:
      "If you smell gas, shut the supply valve, open windows, avoid switches and flames, and call your gas provider. Repairs need a licensed technician.",
    categories: ["gas_appliance"],
    hazards: ["gas_line"],
    pattern: /\b(gas (leak|smell|stove|geyser|heater|line|cylinder|hob|burner)|smell(s|ing)? (of |like )?gas|lpg|propane|natural gas)\b/i,
  },
  {
    id: "swollen-battery",
    level: "stop",
    reason: "A swollen or damaged lithium battery can catch fire or explode.",
    advice:
      "Stop charging it and don't press, puncture or try to remove it. Put the device on a non-flammable surface away from anything that burns, and take it to a repair shop or battery recycler.",
    hazards: ["swollen_battery", "damaged_lithium_battery"],
    pattern:
      /\b(swell(s|ing)?|swollen|bulg(e|es|ed|ing)|puff(y|ed|ing)|bloat(ed|ing)?|battery (is )?(leak(ing|ed)?|punctured|dented|hot to (the )?touch))\b|\bscreen (is )?(lifting|pushed up|popping (off|out))\b/i,
  },
  {
    id: "smoke-fire",
    level: "stop",
    reason: "Smoke, burning smells, sparks or melting mean something is overheating right now.",
    advice: "Unplug it if you can do so safely, keep it away from anything flammable, and don't power it on again. Have a technician inspect it.",
    hazards: ["smoke_or_burning"],
    // Brand names like "Fire TV", "Tecno Spark" and "Sonos Arc" must not trigger this,
    // so single words that are also product names only count inside a phrase.
    pattern:
      /\b(smok(e|es|ed|ing|y)(?! (detector|alarm))|burn(ing|t|ed)?( plastic)? smell|smell(s|ed|ing)? (of |like )?(burn(ing|t)?|plastic)|sparks|sparking|sparked|a spark|arcing|flames?|(caught|catch(es|ing)?|on|started( a)?) fire|melt(ed|ing|s)?|scorch(ed|ing)?|charred)\b/i,
  },
  {
    id: "shock",
    level: "stop",
    reason: "If a device gave you a shock, live parts may be exposed or the earth connection has failed.",
    advice: "Don't touch or use it again. Switch it off at the wall or breaker, unplug it, and have an electrician check it.",
    pattern: /\b(electric(al)? shock|shocked me|(gave|giving|gives) (me )?(a )?shock|got (a )?shock|zapped|tingl(e|ing) when (i )?touch)/i,
  },
  {
    id: "exposed-wires",
    level: "stop",
    reason: "Exposed or damaged wiring can electrocute you or start a fire.",
    advice: "Unplug it and don't use it. Replace the cable or have a technician repair it. Don't tape over it.",
    hazards: ["exposed_wiring"],
    pattern: /\b(exposed|bare|frayed|cut|chewed|damaged|melted|torn) (copper |live )?(wire|wires|wiring|cable|cord|lead)s?\b/i,
  },
  {
    id: "refrigerant",
    level: "stop",
    reason: "Refrigerant gas work needs special equipment and a licence.",
    advice: "Call an AC or fridge technician for gas refills, leaks or compressor work.",
    hazards: ["refrigerant"],
    pattern: /\b(refrigerant|freon|gas (refill|refilling|charging|top.?up|leak(ing)? from (the )?(ac|fridge))|(refill|top.?up) (the )?gas|compressor (leak|replacement))\b/i,
  },
  {
    id: "high-voltage-capacitor",
    level: "stop",
    reason: "Large capacitors inside can hold a dangerous charge after unplugging.",
    advice: "Don't open the power section. Take it to a technician who can discharge it safely.",
    hazards: ["high_voltage_capacitor"],
  },
  {
    id: "mains-power",
    level: "caution",
    reason: "This runs on mains power.",
    advice: "Unplug it and wait a few minutes before you open anything. Never work on it while it's plugged in.",
    categories: MAINS_POWERED,
    hazards: ["mains_voltage_inside"],
  },
  {
    id: "lithium-battery",
    level: "caution",
    reason: "This has a lithium battery inside.",
    advice: "Power it off fully. Don't bend, puncture or heat the battery. Discharge it below 25% before opening, if you can.",
    categories: LITHIUM_BATTERY,
  },
  {
    id: "water",
    level: "caution",
    reason: "Water and electricity together can cause shocks and short circuits.",
    advice: "Switch it off and unplug it. Don't power it on until it has dried completely, inside and out.",
    hazards: ["water_and_electricity"],
    pattern: /\b(water|wet|liquid|spill(ed|t)?|flood(ed|ing)?|rain|dropped (it )?in(to)? (the )?(water|toilet|sink|pool))\b/i,
  },
  {
    id: "glass",
    level: "caution",
    reason: "Broken glass can cut you.",
    advice: "Wear gloves and eye protection, and cover cracked glass with packing tape before handling it.",
    hazards: ["sharp_glass"],
    pattern: /\b(shatter(ed)?|cracked (glass|screen)|broken (glass|screen))\b/i,
  },
  {
    id: "heavy",
    level: "caution",
    reason: "This is heavy and can tip over or crush fingers.",
    advice: "Get a second person to help move it, and keep it stable before you work on it.",
    categories: ["washing_machine", "refrigerator", "large_appliance"],
    hazards: ["heavy_object"],
  },
];

const LEVEL_RANK: Record<SafetyLevel, number> = { ok: 0, caution: 1, stop: 2 };

function ruleMatches(rule: Rule, input: SafetyInput, text: string): boolean {
  if (rule.categories?.includes(input.category)) return true;
  if (rule.hazards?.some((h) => input.hazards.includes(h))) return true;
  if (rule.pattern?.test(text)) return true;
  return false;
}

export function checkSafety(input: SafetyInput): SafetyVerdict {
  const text = `${input.deviceName}\n${input.description}`;
  const findings: SafetyFinding[] = RULES.filter((rule) =>
    ruleMatches(rule, input, text),
  ).map(({ id, level, reason, advice }) => ({ ruleId: id, level, reason, advice }));

  findings.sort((a, b) => LEVEL_RANK[b.level] - LEVEL_RANK[a.level]);

  const level = findings.reduce<SafetyLevel>(
    (max, f) => (LEVEL_RANK[f.level] > LEVEL_RANK[max] ? f.level : max),
    "ok",
  );

  return { level, findings };
}

/** Steps and tips may only be shown when this is true. */
export function repairAllowed(verdict: SafetyVerdict): boolean {
  return verdict.level !== "stop";
}
