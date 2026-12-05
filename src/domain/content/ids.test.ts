import { describe, expect, it } from "vitest";
import { CONTENT_NAMESPACE, contentId, stableUuid, UUID_PATTERN } from "./ids";

describe("stableUuid", () => {
  it("produces a deterministic RFC 4122 v5 UUID", () => {
    const first = stableUuid(CONTENT_NAMESPACE, "course:java-decouverte");
    const second = stableUuid(CONTENT_NAMESPACE, "course:java-decouverte");

    expect(first).toBe(second);
    expect(first).toMatch(UUID_PATTERN);
    expect(first[14]).toBe("5");
    expect(["8", "9", "a", "b"]).toContain(first[19]);
  });

  it("separates keys and namespaces", () => {
    expect(stableUuid(CONTENT_NAMESPACE, "course:a")).not.toBe(
      stableUuid(CONTENT_NAMESPACE, "course:b"),
    );
    expect(stableUuid(CONTENT_NAMESPACE, "course:a")).not.toBe(
      stableUuid("11111111-1111-5111-8111-111111111111", "course:a"),
    );
  });

  it("rejects invalid namespaces and empty keys", () => {
    expect(() => stableUuid("not-a-uuid", "course:a")).toThrow();
    expect(() => stableUuid(CONTENT_NAMESPACE, "")).toThrow();
  });
});

describe("contentId", () => {
  it("produces stable ids per entity kind", () => {
    const course = contentId("course", "java-decouverte");
    const lesson = contentId("lesson", "java-decouverte");

    expect(course).toMatch(UUID_PATTERN);
    expect(course).not.toBe(lesson);
    expect(course).toBe(contentId("course", "java-decouverte"));
  });
});
