import { describe, expect, it } from "vitest";
import { addRevived, readRevived, REVIVED_KEY } from "./revival";

const memory = (initial: Record<string, string> = {}) => {
  const data = { ...initial };
  return {
    getItem: (k: string) => data[k] ?? null,
    setItem: (k: string, v: string) => {
      data[k] = v;
    },
  };
};

describe("revival counter", () => {
  it("starts at zero and counts up", () => {
    const store = memory();
    expect(readRevived(store)).toBe(0);
    expect(addRevived(store)).toBe(1);
    expect(addRevived(store)).toBe(2);
    expect(readRevived(store)).toBe(2);
  });

  it("ignores junk values", () => {
    expect(readRevived(memory({ [REVIVED_KEY]: "lots" }))).toBe(0);
    expect(readRevived(memory({ [REVIVED_KEY]: "-4" }))).toBe(0);
  });

  it("survives storage that throws or is missing", () => {
    const broken = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("denied");
      },
    };
    expect(readRevived(broken)).toBe(0);
    expect(addRevived(broken)).toBe(1);
    expect(readRevived(null)).toBe(0);
  });
});
