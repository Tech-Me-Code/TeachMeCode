import { describe, expect, it } from "vitest";
import { tokenizeJava } from "./java-highlight";

function kinds(source: string): string[] {
  return tokenizeJava(source).map((token) => token.kind);
}

describe("tokenizeJava", () => {
  it("recognizes keywords, types, numbers and strings", () => {
    const tokens = tokenizeJava('public class Main { int x = 7; String s = "ok"; }');

    expect(tokens.filter((token) => token.kind === "keyword").map((token) => token.value)).toEqual([
      "public",
      "class",
    ]);
    expect(tokens.filter((token) => token.kind === "type").map((token) => token.value)).toEqual([
      "int",
      "String",
    ]);
    expect(tokens.find((token) => token.kind === "number")?.value).toBe("7");
    expect(tokens.find((token) => token.kind === "string")?.value).toBe('"ok"');
  });

  it("handles line and block comments", () => {
    const tokens = tokenizeJava("int x = 1; // note\n/* bloc\nsuite */ int y = 2;");

    expect(tokens.filter((token) => token.kind === "comment").map((token) => token.value)).toEqual([
      "// note",
      "/* bloc\nsuite */",
    ]);
  });

  it("handles escaped quotes", () => {
    const tokens = tokenizeJava('String s = "a\\"b";');

    expect(tokens.find((token) => token.kind === "string")?.value).toBe('"a\\"b"');
  });

  it("preserves the source when tokens are concatenated", () => {
    const source =
      'public class Main {\n  public static void main(String[] args) {\n    System.out.println("ok");\n  }\n}\n';

    expect(
      tokenizeJava(source)
        .map((token) => token.value)
        .join(""),
    ).toBe(source);
  });

  it("never produces HTML tokens", () => {
    expect(kinds("<script>alert(1)</script>")).not.toContain("html");
  });
});
