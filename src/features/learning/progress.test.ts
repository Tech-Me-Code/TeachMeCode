import { describe, expect, it } from "vitest";
import type { ModuleDraft } from "@/domain/content/course";
import {
  courseLessonCount,
  findCourseLesson,
  flattenCourseLessons,
  lessonExerciseRefs,
  nextLessonId,
  previousLessonId,
  requiredExerciseVersionIds,
} from "./progress";

const EXERCISE_ONE = "11111111-1111-4111-8111-111111111111";
const EXERCISE_TWO = "22222222-2222-4222-8222-222222222222";

const modules: ModuleDraft[] = [
  {
    id: "module-0",
    title: "Module 0",
    lessons: [
      {
        id: "lecon-1",
        title: "Leçon 1",
        objectives: [],
        blocks: [
          {
            id: "b1",
            type: "exerciseRef",
            props: {
              exerciseVersionId: EXERCISE_ONE,
              required: true,
              showHints: true,
            },
          },
          {
            id: "b2",
            type: "exerciseRef",
            props: {
              exerciseVersionId: EXERCISE_TWO,
              required: false,
              showHints: true,
            },
          },
        ],
      },
      {
        id: "lecon-2",
        title: "Leçon 2",
        objectives: [],
        blocks: [
          {
            id: "b3",
            type: "paragraph",
            content: [{ type: "text", text: "Texte" }],
          },
        ],
      },
    ],
  },
  {
    id: "module-1",
    title: "Module 1",
    lessons: [
      {
        id: "lecon-3",
        title: "Leçon 3",
        objectives: [],
        blocks: [
          {
            id: "b4",
            type: "paragraph",
            content: [{ type: "text", text: "Texte" }],
          },
        ],
      },
    ],
  },
];

describe("course progress helpers", () => {
  it("flattens lessons in order", () => {
    expect(flattenCourseLessons(modules).map((entry) => entry.lesson.id)).toEqual([
      "lecon-1",
      "lecon-2",
      "lecon-3",
    ]);
    expect(courseLessonCount(modules)).toBe(3);
  });

  it("finds a lesson with its module", () => {
    const entry = findCourseLesson(modules, "lecon-3");
    expect(entry?.module.id).toBe("module-1");
    expect(entry?.globalIndex).toBe(2);
    expect(findCourseLesson(modules, "inconnue")).toBeUndefined();
  });

  it("extracts required exercise versions", () => {
    expect(lessonExerciseRefs(modules, "lecon-1")).toEqual([
      { exerciseVersionId: EXERCISE_ONE, required: true },
      { exerciseVersionId: EXERCISE_TWO, required: false },
    ]);
    expect(requiredExerciseVersionIds(modules, "lecon-1")).toEqual([EXERCISE_ONE]);
    expect(requiredExerciseVersionIds(modules, "lecon-2")).toEqual([]);
  });

  it("navigates between lessons", () => {
    expect(nextLessonId(modules, "lecon-1")).toBe("lecon-2");
    expect(nextLessonId(modules, "lecon-3")).toBeUndefined();
    expect(previousLessonId(modules, "lecon-2")).toBe("lecon-1");
    expect(previousLessonId(modules, "lecon-1")).toBeUndefined();
  });
});
