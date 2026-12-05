import { describe, expect, it } from "vitest";
import type { CourseDraft } from "./course";
import { collectExerciseKeys, resolveCourseExerciseRefs } from "./snapshot";

function courseWithRef(exerciseKey = "quiz-test"): CourseDraft {
  return {
    schemaVersion: 1,
    title: "Cours",
    slug: "cours",
    description: "Description",
    languageId: "java",
    level: "debutant",
    categoryIds: [],
    technologyIds: ["java"],
    objectives: ["Objectif"],
    prerequisites: [],
    estimatedMinutes: 30,
    license: "CC-BY-SA-4.0",
    attribution: { authorName: "Tech-Me-Code" },
    modules: [
      {
        id: "module-0",
        title: "Module",
        lessons: [
          {
            id: "lecon-1",
            title: "Leçon",
            objectives: [],
            blocks: [
              {
                id: "b1",
                type: "exerciseRef",
                props: { exerciseKey, required: true, showHints: true },
              },
            ],
          },
        ],
      },
    ],
  };
}

describe("course exercise references", () => {
  it("collects unique exercise keys", () => {
    expect(collectExerciseKeys(courseWithRef())).toEqual(["quiz-test"]);
  });

  it("resolves keys to exercise version ids with attribution", () => {
    const snapshot = resolveCourseExerciseRefs(
      courseWithRef(),
      new Map([
        [
          "quiz-test",
          {
            versionId: "11111111-1111-5111-8111-111111111111",
            attribution: { authorName: "Autrice" },
          },
        ],
      ]),
    );

    const block = snapshot.modules[0]!.lessons[0]!.blocks[0]!;
    if (block.type !== "exerciseRef") {
      throw new Error("Expected exerciseRef block");
    }

    expect(block.props.exerciseVersionId).toBe("11111111-1111-5111-8111-111111111111");
    expect(block.props.exerciseKey).toBeUndefined();
    expect(block.props.attribution).toEqual({ authorName: "Autrice" });
  });

  it("is idempotent on an already resolved snapshot", () => {
    const resolved = resolveCourseExerciseRefs(
      courseWithRef(),
      new Map([
        [
          "quiz-test",
          {
            versionId: "11111111-1111-5111-8111-111111111111",
            attribution: { authorName: "Autrice" },
          },
        ],
      ]),
    );

    expect(resolveCourseExerciseRefs(resolved, new Map())).toEqual(resolved);
  });

  it("rejects a missing exercise reference", () => {
    expect(() => resolveCourseExerciseRefs(courseWithRef("missing"), new Map())).toThrow(
      /Exercice introuvable/,
    );
  });
});
