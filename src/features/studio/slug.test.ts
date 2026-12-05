import { describe, expect, it } from "vitest";
import { slugify } from "./slug";

describe("slugify", () => {
  it("removes accents and normalizes separators", () => {
    expect(slugify("Découvrir Java : variables & expressions")).toBe(
      "decouvrir-java-variables-expressions",
    );
  });

  it("trims leading and trailing separators", () => {
    expect(slugify("  --Boucles--  ")).toBe("boucles");
  });

  it("limits the length", () => {
    expect(slugify("a".repeat(120))).toHaveLength(80);
  });
});
