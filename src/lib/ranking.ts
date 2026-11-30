import type { Answer, Cause, Question } from "./schema";

export const FAVOR_FACTOR = 2.5;
export const DISFAVOR_FACTOR = 0.4;
const FLOOR = 0.01;

export type RankedCause = Cause & { score: number };

/**
 * Re-ranks causes from doctor-question answers without another AI call.
 * Scores always add up to 1. Ties keep the AI's original order.
 */
export function rankCauses(
  causes: readonly Cause[],
  questions: readonly Question[],
  answers: Readonly<Record<string, Answer | undefined>>,
): RankedCause[] {
  if (causes.length === 0) return [];

  const weights = new Map<string, number>(
    causes.map((c) => [c.id, Math.max(c.likelihood, FLOOR)]),
  );

  for (const q of questions) {
    const answer = answers[q.id];
    if (answer !== "yes" && answer !== "no") continue;
    const favored = new Set(answer === "yes" ? q.yesFavors : q.noFavors);
    const disfavored = new Set(answer === "yes" ? q.noFavors : q.yesFavors);
    for (const [id, w] of weights) {
      if (favored.has(id) && !disfavored.has(id)) weights.set(id, w * FAVOR_FACTOR);
      else if (disfavored.has(id) && !favored.has(id)) weights.set(id, w * DISFAVOR_FACTOR);
    }
  }

  const total = [...weights.values()].reduce((a, b) => a + b, 0);

  return causes
    .map((c, index) => ({ cause: c, index, score: weights.get(c.id)! / total }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map(({ cause, score }) => ({ ...cause, score }));
}

/**
 * Whole percentages that add up to exactly 100 (largest-remainder method),
 * so the list never shows 33% + 33% + 33%.
 */
export function toPercentages(scores: readonly number[]): number[] {
  if (scores.length === 0) return [];
  const total = scores.reduce((a, b) => a + b, 0) || 1;
  const raw = scores.map((s) => (s / total) * 100);
  const floored = raw.map(Math.floor);
  let remaining = 100 - floored.reduce((a, b) => a + b, 0);
  const order = raw
    .map((r, i) => ({ i, rest: r - Math.floor(r) }))
    .sort((a, b) => b.rest - a.rest || a.i - b.i);
  for (const { i } of order) {
    if (remaining <= 0) break;
    floored[i] += 1;
    remaining -= 1;
  }
  return floored;
}
