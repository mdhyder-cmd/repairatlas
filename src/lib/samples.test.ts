import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkSafety } from "./safety";
import { SAMPLES } from "./samples";
import { AiDiagnosisSchema } from "./schema";

const EXPECTED_LEVEL: Record<string, string> = {
  toaster: "caution",
  "phone-screen": "caution",
  fan: "caution",
  "swollen-battery": "stop",
};

describe("demo samples", () => {
  it.each(SAMPLES.map((s) => [s.id, s] as const))("%s is a valid saved diagnosis", (_id, s) => {
    expect(AiDiagnosisSchema.safeParse(s.diagnosis).success).toBe(true);
    expect(existsSync(`public${s.photo}`)).toBe(true);
    expect(s.description.length).toBeGreaterThanOrEqual(5);

    const ids = new Set(s.diagnosis.causes.map((c) => c.id));
    for (const p of s.diagnosis.parts) expect(ids.has(p.causeId)).toBe(true);
    for (const q of s.diagnosis.questions) {
      for (const id of [...q.yesFavors, ...q.noFavors]) expect(ids.has(id)).toBe(true);
    }
  });

  it.each(SAMPLES.map((s) => [s.id, s] as const))("%s gets the expected danger level from today's rules", (id, s) => {
    const verdict = checkSafety({
      category: s.diagnosis.device.category,
      deviceName: s.diagnosis.device.name,
      description: s.description,
      hazards: s.diagnosis.hazards,
    });
    expect(verdict.level).toBe(EXPECTED_LEVEL[id]);
  });

  it("includes a STOP sample so the danger check can be demoed", () => {
    expect(SAMPLES.some((s) => EXPECTED_LEVEL[s.id] === "stop")).toBe(true);
  });
});
