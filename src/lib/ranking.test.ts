import { describe, expect, it } from "vitest";
import { rankCauses, toPercentages } from "./ranking";
import type { Cause, Question } from "./schema";

const cause = (id: string, likelihood: number): Cause => ({
  id,
  title: id,
  why: "",
  likelihood,
  ifixitQuery: id,
  quickCheck: "",
  difficulty: "easy",
  partCost: "small",
  minutes: 30,
});

const causes = [cause("fuse", 0.5), cause("element", 0.3), cause("switch", 0.2)];
const questions: Question[] = [
  { id: "q1", text: "Does the light come on?", yesFavors: ["element"], noFavors: ["fuse"] },
  { id: "q2", text: "Does it click?", yesFavors: ["switch"], noFavors: [] },
];

const order = (r: ReturnType<typeof rankCauses>) => r.map((c) => c.id);
const sum = (r: ReturnType<typeof rankCauses>) => r.reduce((a, c) => a + c.score, 0);

describe("rankCauses", () => {
  it("keeps the AI order when nothing is answered", () => {
    const r = rankCauses(causes, questions, {});
    expect(order(r)).toEqual(["fuse", "element", "switch"]);
    expect(sum(r)).toBeCloseTo(1);
  });

  it("yes raises yesFavors and lowers noFavors", () => {
    const r = rankCauses(causes, questions, { q1: "yes" });
    expect(order(r)[0]).toBe("element");
    expect(r.find((c) => c.id === "fuse")!.score).toBeLessThan(0.5);
    expect(sum(r)).toBeCloseTo(1);
  });

  it("no does the reverse", () => {
    const r = rankCauses(causes, questions, { q1: "no" });
    expect(order(r)[0]).toBe("fuse");
    expect(r.find((c) => c.id === "element")!.score).toBeLessThan(0.3);
  });

  it("not sure changes nothing", () => {
    expect(rankCauses(causes, questions, { q1: "unsure" })).toEqual(rankCauses(causes, questions, {}));
  });

  it("answers combine", () => {
    const r = rankCauses(causes, questions, { q1: "yes", q2: "yes" });
    expect(order(r)).toEqual(["element", "switch", "fuse"]);
  });

  it("a zero-likelihood cause can still rise", () => {
    const r = rankCauses([cause("a", 1), cause("b", 0)], [{ id: "q", text: "", yesFavors: ["b"], noFavors: ["a"] }], { q: "yes" });
    expect(r.find((c) => c.id === "b")!.score).toBeGreaterThan(0);
  });

  it("handles an empty list", () => {
    expect(rankCauses([], questions, {})).toEqual([]);
  });
});

describe("toPercentages", () => {
  it("always adds up to 100", () => {
    expect(toPercentages([1, 1, 1])).toEqual([34, 33, 33]);
    expect(toPercentages([0.5, 0.3, 0.2]).reduce((a, b) => a + b)).toBe(100);
    expect(toPercentages([0.123, 0.456, 0.421]).reduce((a, b) => a + b)).toBe(100);
  });

  it("handles empty input", () => {
    expect(toPercentages([])).toEqual([]);
  });
});
