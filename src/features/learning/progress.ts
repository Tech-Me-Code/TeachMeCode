import type { LessonBlock } from "@/domain/content/blocks";
import type { LessonDraft, ModuleDraft } from "@/domain/content/course";

export type CourseLessonEntry = {
  module: ModuleDraft;
  moduleIndex: number;
  lesson: LessonDraft;
  lessonIndex: number;
  globalIndex: number;
};

export type LessonExerciseRef = {
  exerciseVersionId: string;
  required: boolean;
};

function walkBlocks(blocks: readonly LessonBlock[], visitor: (block: LessonBlock) => void): void {
  for (const block of blocks) {
    visitor(block);

    if ("children" in block && block.children) {
      walkBlocks(block.children, visitor);
    }
  }
}

export function flattenCourseLessons(modules: readonly ModuleDraft[]): CourseLessonEntry[] {
  const entries: CourseLessonEntry[] = [];
  let globalIndex = 0;

  for (const [moduleIndex, courseModule] of modules.entries()) {
    for (const [lessonIndex, lesson] of courseModule.lessons.entries()) {
      entries.push({
        module: courseModule,
        moduleIndex,
        lesson,
        lessonIndex,
        globalIndex,
      });
      globalIndex += 1;
    }
  }

  return entries;
}

export function findCourseLesson(
  modules: readonly ModuleDraft[],
  lessonId: string,
): CourseLessonEntry | undefined {
  return flattenCourseLessons(modules).find((entry) => entry.lesson.id === lessonId);
}

export function courseLessonCount(modules: readonly ModuleDraft[]): number {
  return modules.reduce((total, courseModule) => total + courseModule.lessons.length, 0);
}

export function lessonExerciseRefs(
  modules: readonly ModuleDraft[],
  lessonId: string,
): LessonExerciseRef[] {
  const entry = findCourseLesson(modules, lessonId);
  if (!entry) {
    return [];
  }

  const refs: LessonExerciseRef[] = [];

  walkBlocks(entry.lesson.blocks, (block) => {
    if (block.type !== "exerciseRef") {
      return;
    }

    const exerciseVersionId = block.props.exerciseVersionId;
    if (!exerciseVersionId) {
      return;
    }

    refs.push({
      exerciseVersionId,
      required: block.props.required,
    });
  });

  return refs;
}

export function requiredExerciseVersionIds(
  modules: readonly ModuleDraft[],
  lessonId: string,
): string[] {
  return [
    ...new Set(
      lessonExerciseRefs(modules, lessonId)
        .filter((ref) => ref.required)
        .map((ref) => ref.exerciseVersionId),
    ),
  ];
}

export function nextLessonId(
  modules: readonly ModuleDraft[],
  lessonId: string,
): string | undefined {
  const lessons = flattenCourseLessons(modules);
  const index = lessons.findIndex((entry) => entry.lesson.id === lessonId);
  return index >= 0 ? lessons[index + 1]?.lesson.id : undefined;
}

export function previousLessonId(
  modules: readonly ModuleDraft[],
  lessonId: string,
): string | undefined {
  const lessons = flattenCourseLessons(modules);
  const index = lessons.findIndex((entry) => entry.lesson.id === lessonId);
  return index > 0 ? lessons[index - 1]?.lesson.id : undefined;
}
