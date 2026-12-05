import { describe, expect, it } from "vitest";
import { buildStarterCourse, type CourseMetadata } from "./metadata";
import {
  collectCourseExerciseReferences,
  courseContentHash,
  validateCourseForPublish,
} from "./publication";

const metadata: CourseMetadata = {
  title: "Publication",
  slug: "publication",
  description: "Description",
  level: "debutant",
  categoryIds: [],
  objectives: ["Objectif"],
  prerequisites: [],
  estimatedMinutes: 30,
};

function course() {
  return buildStarterCourse(metadata, "Tech-Me-Code");
}

describe("studio publication rules", () => {
  it("accepts a starter course without exercise references", () => {
    const document = course();
    expect(collectCourseExerciseReferences(document)).toEqual([]);
    expect(validateCourseForPublish(document)).toEqual([]);
  });

  it("rejects unresolved exercise keys", () => {
    const document = course();
    document.modules[0]!.lessons[0]!.blocks.push({
      id: "exercice-non-resolu",
      type: "exerciseRef",
      props: { exerciseKey: "quiz-boucle", required: true, showHints: true },
    });

    expect(validateCourseForPublish(document)).toContain(
      "La référence de l’exercice quiz-boucle n’est pas résolue. Réenregistre la leçon.",
    );
  });

  it("rejects runnable code blocks in creator content", () => {
    const document = course();
    document.modules[0]!.lessons[0]!.blocks.push({
      id: "code-executable",
      type: "codeBlock",
      props: { language: "java", runnable: true, snippetId: "extrait" },
      content: [{ type: "text", text: "int x = 1;" }],
    });

    expect(validateCourseForPublish(document).some((issue) => issue.includes("exécutable"))).toBe(
      true,
    );
  });

  it("collects the stable version id of nested exercise references", () => {
    const document = course();
    document.modules[0]!.lessons[0]!.blocks.push({
      id: "exercice",
      type: "exerciseRef",
      props: {
        exerciseVersionId: "11111111-1111-4111-8111-111111111111",
        required: true,
        showHints: true,
      },
    });

    expect(collectCourseExerciseReferences(document)).toEqual([
      {
        moduleId: document.modules[0]!.id,
        lessonId: document.modules[0]!.lessons[0]!.id,
        blockId: "exercice",
        exerciseVersionId: "11111111-1111-4111-8111-111111111111",
        exerciseKey: undefined,
      },
    ]);
  });

  it("changes the hash when the content changes", () => {
    const first = course();
    const second = { ...first, title: "Autre titre" };

    expect(courseContentHash(first)).toBe(courseContentHash(first));
    expect(courseContentHash(first)).not.toBe(courseContentHash(second));
  });
});
