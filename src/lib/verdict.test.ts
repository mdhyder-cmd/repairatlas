import { describe, expect, it } from "vitest";
import { formatMinutes, parseIFixitDifficulty, repairVerdict } from "./verdict";

describe("repairVerdict", () => {
  it.each([
    ["very_easy", "none", "fix"],
    ["easy", "small", "fix"],
    ["easy", "medium", "fix"],
    ["moderate", "small", "fix"],
    ["moderate", "medium", "try"],
    ["difficult", "small", "try"],
    ["difficult", "medium", "pro"],
    ["very_difficult", "none", "pro"],
    ["very_easy", "large", "recycle"],
    ["very_difficult", "large", "recycle"],
  ] as const)("%s + %s part -> %s", (difficulty, cost, kind) => {
    expect(repairVerdict(difficulty, cost).kind).toBe(kind);
  });

  it("explains itself in plain words", () => {
    expect(repairVerdict("easy", "small")).toEqual({
      kind: "fix",
      title: "Worth fixing",
      reason: "Easy fix, and cheap part.",
    });
    expect(repairVerdict("moderate", "large").reason).toMatch(/recycle/);
  });
});

describe("parseIFixitDifficulty", () => {
  it("maps iFixit labels", () => {
    expect(parseIFixitDifficulty("Very easy")).toBe("very_easy");
    expect(parseIFixitDifficulty("Moderate")).toBe("moderate");
    expect(parseIFixitDifficulty(" very  Difficult ")).toBe("very_difficult");
  });

  it("returns null for anything else", () => {
    expect(parseIFixitDifficulty("Hard")).toBeNull();
    expect(parseIFixitDifficulty(null)).toBeNull();
    expect(parseIFixitDifficulty("constructor")).toBeNull();
  });
});

describe("formatMinutes", () => {
  it("rounds to friendly values", () => {
    expect(formatMinutes(3)).toBe("about 5 min");
    expect(formatMinutes(22)).toBe("about 20 min");
    expect(formatMinutes(60)).toBe("about 1 hour");
    expect(formatMinutes(100)).toBe("about 1.5 hours");
    expect(formatMinutes(0)).toBe("unknown");
  });
});
