import { describe, expect, it } from "vitest";
import { levelFromXp, xpForLevel, xpProgressInLevel } from "./level";

describe("levelFromXp", () => {
  it.each([
    [0, 1],
    [99, 1],
    [100, 2],
    [399, 2],
    [400, 3],
    [899, 3],
    [900, 4],
  ])("maps %i XP to level %i", (xp, expected) => {
    expect(levelFromXp(xp)).toBe(expected);
  });

  it("rejects negative and non-finite values", () => {
    expect(() => levelFromXp(-1)).toThrow(RangeError);
    expect(() => levelFromXp(Number.NaN)).toThrow(RangeError);
    expect(() => levelFromXp(Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });
});

describe("xpForLevel", () => {
  it("returns the lower bound of each level", () => {
    expect(xpForLevel(1)).toBe(0);
    expect(xpForLevel(2)).toBe(100);
    expect(xpForLevel(3)).toBe(400);
    expect(xpForLevel(4)).toBe(900);
  });

  it("rejects invalid levels", () => {
    expect(() => xpForLevel(0)).toThrow(RangeError);
    expect(() => xpForLevel(1.5)).toThrow(RangeError);
  });
});

describe("xpProgressInLevel", () => {
  it("computes progress inside the current level", () => {
    expect(xpProgressInLevel(150)).toEqual({
      level: 2,
      current: 50,
      required: 300,
      ratio: 50 / 300,
    });
  });

  it("starts a level at zero progress", () => {
    expect(xpProgressInLevel(100)).toEqual({
      level: 2,
      current: 0,
      required: 300,
      ratio: 0,
    });
  });
});
