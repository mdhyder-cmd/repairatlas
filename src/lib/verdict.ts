import type { Difficulty, PartCost } from "./schema";

/**
 * Fix-or-recycle verdict. Deterministic, like the danger check: the AI only
 * supplies estimates, and a real iFixit guide's difficulty replaces the AI's.
 */

export type VerdictKind = "fix" | "try" | "pro" | "recycle";

export type RepairVerdict = {
  kind: VerdictKind;
  title: string;
  reason: string;
};

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  very_easy: "Very easy",
  easy: "Easy",
  moderate: "Moderate",
  difficult: "Difficult",
  very_difficult: "Very difficult",
};

export const PART_COST_LABEL: Record<PartCost, string> = {
  none: "No new part needed",
  small: "Cheap part",
  medium: "Part costs a fair share of a new one",
  large: "Part costs about as much as a new one",
};

const TITLES: Record<VerdictKind, string> = {
  fix: "Worth fixing",
  try: "Worth a try",
  pro: "Get a repair shop quote",
  recycle: "Probably not worth fixing",
};

const REASONS: Record<VerdictKind, (d: Difficulty, c: PartCost) => string> = {
  fix: (d, c) => `${DIFFICULTY_LABEL[d]} fix, and ${lower(PART_COST_LABEL[c])}.`,
  try: (d, c) =>
    c === "medium"
      ? "Doable, but the part isn't cheap. Check the price before you order it."
      : `${DIFFICULTY_LABEL[d]} work, but the part is cheap. Go slowly and follow every step.`,
  pro: (d) =>
    d === "very_difficult"
      ? "Even experienced fixers find this hard. A shop can tell you if it's worth it."
      : "Hard work with a pricey part. One mistake could cost more than a shop repair.",
  recycle: () => "The part costs about as much as a new device. Ask a shop for a quote, or recycle it safely.",
};

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

export function repairVerdict(difficulty: Difficulty, partCost: PartCost): RepairVerdict {
  let kind: VerdictKind;
  if (partCost === "large") kind = "recycle";
  else if (difficulty === "very_difficult") kind = "pro";
  else if (difficulty === "difficult") kind = partCost === "medium" ? "pro" : "try";
  else if (difficulty === "moderate") kind = partCost === "medium" ? "try" : "fix";
  else kind = "fix";

  return { kind, title: TITLES[kind], reason: REASONS[kind](difficulty, partCost) };
}

/** Maps iFixit's difficulty labels ("Very easy" … "Very difficult") onto our scale. */
export function parseIFixitDifficulty(label: string | null | undefined): Difficulty | null {
  const key = label?.trim().toLowerCase().replace(/\s+/g, "_");
  return key && Object.hasOwn(DIFFICULTY_LABEL, key) ? (key as Difficulty) : null;
}

export function formatMinutes(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes <= 0) return "unknown";
  if (minutes < 60) return `about ${Math.max(5, Math.round(minutes / 5) * 5)} min`;
  const hours = Math.round((minutes / 60) * 2) / 2;
  return `about ${hours} ${hours === 1 ? "hour" : "hours"}`;
}
