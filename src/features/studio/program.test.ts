import { describe, expect, it } from "vitest";
import { courseDraftSchema } from "@/domain/content/course";
import { buildStarterCourse, type CourseMetadata } from "./metadata";
import {
  addExerciseReference,
  addLesson,
  addModule,
  exerciseRefBlocks,
  moveModule,
  removeExerciseReference,
  removeLesson,
  removeModule,
  updateLessonTitle,
  updateModuleTitle,
} from "./program";

const metadata: CourseMetadata = {
  title: "Programme",
  slug: "programme",
  description: "Description",
  level: "debutant",
  categoryIds: [],
  objectives: ["Objectif"],
  prerequisites: [],
  estimatedMinutes: 30,
};

function starter() {
  return buildStarterCourse(metadata, "Tech-Me-Code");
}

describe("studio program editing", () => {
  it("adds modules and lessons with stable ids", () => {
    const initial = starter();
    const withModule = addModule(initial, "Module 2");
    const moduleId = withModule.modules[1]!.id;

    expect(withModule.modules).toHaveLength(2);
    expect(courseDraftSchema.safeParse(withModule).success).toBe(true);

    const withLesson = addLesson(withModule, moduleId, "Leçon 2");
    expect(withLesson.modules[1]!.lessons).toHaveLength(2);
    expect(withLesson.modules[1]!.id).toBe(moduleId);

    const moved = moveModule(withLesson, moduleId, -1);
    expect(moved.modules[0]!.id).toBe(moduleId);
    expect(moved.modules[1]!.id).toBe(initial.modules[0]!.id);
  });

  it("renames modules and lessons without changing ids", () => {
    const initial = starter();
    const moduleId = initial.modules[0]!.id;
    const lessonId = initial.modules[0]!.lessons[0]!.id;

    const renamed = updateLessonTitle(
      updateModuleTitle(initial, moduleId, "Module renommé"),
      moduleId,
      lessonId,
      "Leçon renommée",
    );

    expect(renamed.modules[0]!.title).toBe("Module renommé");
    expect(renamed.modules[0]!.lessons[0]!.title).toBe("Leçon renommée");
    expect(renamed.modules[0]!.lessons[0]!.id).toBe(lessonId);
  });

  it("refuses to delete the last module or the last lesson", () => {
    const initial = starter();
    expect(removeModule(initial, initial.modules[0]!.id)).toBe(initial);
    expect(removeLesson(initial, initial.modules[0]!.id, initial.modules[0]!.lessons[0]!.id)).toBe(
      initial,
    );
  });

  it("adds and removes an exercise reference with attribution", () => {
    const initial = starter();
    const moduleId = initial.modules[0]!.id;
    const lessonId = initial.modules[0]!.lessons[0]!.id;
    const withExercise = addExerciseReference(initial, moduleId, lessonId, {
      id: "11111111-1111-4111-8111-111111111111",
      authorName: "Autrice",
    });

    const blocks = exerciseRefBlocks(withExercise.modules[0]!.lessons[0]!);
    expect(blocks).toHaveLength(1);
    expect(blocks[0]!.props.attribution).toEqual({ authorName: "Autrice" });
    expect(courseDraftSchema.safeParse(withExercise).success).toBe(true);

    const withoutExercise = removeExerciseReference(
      withExercise,
      moduleId,
      lessonId,
      blocks[0]!.id,
    );
    expect(exerciseRefBlocks(withoutExercise.modules[0]!.lessons[0]!)).toHaveLength(0);
  });
});
