import { createHash } from "node:crypto";
import type { LessonBlock } from "@/domain/content/blocks";
import type { CourseDraft, LessonDraft } from "@/domain/content/course";
import { stableStringify } from "@/lib/stable-json";

export type CourseExerciseReference = {
  moduleId: string;
  lessonId: string;
  blockId: string;
  exerciseVersionId?: string;
  exerciseKey?: string;
};

function walkBlocks(blocks: readonly LessonBlock[], visitor: (block: LessonBlock) => void): void {
  for (const block of blocks) {
    visitor(block);

    if ("children" in block && block.children) {
      walkBlocks(block.children, visitor);
    }
  }
}

function walkLessons(
  course: CourseDraft,
  visitor: (lesson: LessonDraft, moduleId: string) => void,
): void {
  for (const courseModule of course.modules) {
    for (const lesson of courseModule.lessons) {
      visitor(lesson, courseModule.id);
    }
  }
}

export function collectCourseExerciseReferences(course: CourseDraft): CourseExerciseReference[] {
  const references: CourseExerciseReference[] = [];

  walkLessons(course, (lesson, moduleId) => {
    walkBlocks(lesson.blocks, (block) => {
      if (block.type !== "exerciseRef") {
        return;
      }

      references.push({
        moduleId,
        lessonId: lesson.id,
        blockId: block.id,
        exerciseVersionId: block.props.exerciseVersionId,
        exerciseKey: block.props.exerciseKey,
      });
    });
  });

  return references;
}

export function collectCourseMediaIds(course: CourseDraft): string[] {
  const ids = new Set<string>();

  walkLessons(course, (lesson) => {
    walkBlocks(lesson.blocks, (block) => {
      if (block.type === "image" && block.props.mediaId) {
        ids.add(block.props.mediaId);
      }
    });
  });

  return [...ids];
}

export function courseContentHash(course: CourseDraft): string {
  return createHash("sha256").update(stableStringify(course)).digest("hex");
}

/**
 * Contrôles de publication indépendants de la base.
 * Les références d'exercices sont vérifiées séparément contre les versions publiées.
 */
export function validateCourseForPublish(course: CourseDraft): string[] {
  const issues: string[] = [];
  const references = collectCourseExerciseReferences(course);

  for (const reference of references) {
    if (reference.exerciseKey && !reference.exerciseVersionId) {
      issues.push(
        `La référence de l’exercice ${reference.exerciseKey} n’est pas résolue. Réenregistre la leçon.`,
      );
    }
  }

  walkLessons(course, (lesson) => {
    walkBlocks(lesson.blocks, (block) => {
      if (block.type !== "codeBlock") {
        return;
      }

      if (block.props.runnable || block.props.snippetId) {
        issues.push(
          `La leçon « ${lesson.title} » contient un extrait exécutable. Le studio ne publie que des extraits statiques.`,
        );
      }
    });
  });

  return issues;
}
