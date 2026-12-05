import { describe, expect, it } from "vitest";
import { courseDraftSchema, courseLessonIds } from "./course";

function paragraph(id: string, text = "Bonjour") {
  return {
    id,
    type: "paragraph" as const,
    content: [{ type: "text" as const, text }],
  };
}

function course(overrides: Record<string, unknown> = {}) {
  return {
    schemaVersion: 1,
    title: "Découvrir Java",
    slug: "decouvrir-java",
    description: "Une introduction à l'algorithmie procédurale en Java 21.",
    languageId: "java",
    level: "debutant",
    categoryIds: ["bases"],
    technologyIds: ["java"],
    objectives: ["Lire un programme Java simple."],
    prerequisites: [],
    estimatedMinutes: 60,
    license: "CC-BY-SA-4.0",
    attribution: { authorName: "Tech-Me-Code" },
    modules: [
      {
        id: "module-0",
        title: "Premiers pas",
        lessons: [
          {
            id: "lecon-1",
            title: "Un programme Java",
            objectives: ["Identifier la méthode main."],
            blocks: [paragraph("b1")],
          },
        ],
      },
    ],
    ...overrides,
  };
}

describe("courseDraftSchema", () => {
  it("accepts a minimal valid course", () => {
    const parsed = courseDraftSchema.safeParse(course());

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(courseLessonIds(parsed.data)).toEqual(["lecon-1"]);
    }
  });

  it("rejects invalid slugs", () => {
    expect(courseDraftSchema.safeParse(course({ slug: "Découvrir Java" })).success).toBe(false);
  });

  it("rejects duplicate module ids", () => {
    const input = course();
    input.modules.push({ ...input.modules[0]! });

    expect(courseDraftSchema.safeParse(input).success).toBe(false);
  });

  it("rejects duplicate lesson ids across modules", () => {
    const input = course();
    input.modules.push({
      id: "module-1",
      title: "Deuxième module",
      lessons: [
        {
          id: "lecon-1",
          title: "Doublon",
          objectives: [],
          blocks: [paragraph("b2")],
        },
      ],
    });

    expect(courseDraftSchema.safeParse(input).success).toBe(false);
  });

  it("rejects lessons larger than the document limit", () => {
    const input = course();
    input.modules[0]!.lessons[0]!.blocks = Array.from({ length: 20 }, (_, index) =>
      paragraph(`b${index}`, "x".repeat(5000)),
    );

    expect(courseDraftSchema.safeParse(input).success).toBe(false);
  });

  it("rejects duplicate block ids inside a lesson", () => {
    const input = course();
    input.modules[0]!.lessons[0]!.blocks = [paragraph("b1"), paragraph("b1")];

    expect(courseDraftSchema.safeParse(input).success).toBe(false);
  });
});
