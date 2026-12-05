import type { Attribution } from "./common";
import type { CourseDraft, LessonDraft } from "./course";
import type { LessonBlock } from "./blocks";

export type ExerciseSnapshotRef = {
  versionId: string;
  attribution: Attribution;
};

export type ExerciseSnapshotRefs = ReadonlyMap<string, ExerciseSnapshotRef>;

function visitBlocks(blocks: readonly LessonBlock[], visitor: (block: LessonBlock) => void): void {
  for (const block of blocks) {
    visitor(block);

    if ("children" in block && block.children) {
      visitBlocks(block.children, visitor);
    }
  }
}

function visitLessons(course: CourseDraft, visitor: (lesson: LessonDraft) => void): void {
  for (const courseModule of course.modules) {
    for (const lesson of courseModule.lessons) {
      visitor(lesson);
    }
  }
}

/**
 * Liste les clés d'exercices référencées par un cours source.
 */
export function collectExerciseKeys(course: CourseDraft): string[] {
  const keys = new Set<string>();

  visitLessons(course, (lesson) => {
    visitBlocks(lesson.blocks, (block) => {
      if (block.type === "exerciseRef" && block.props.exerciseKey) {
        keys.add(block.props.exerciseKey);
      }
    });
  });

  return [...keys];
}

/**
 * Remplace les références sources (`exerciseKey`) par des références de
 * snapshot (`exerciseVersionId`) et fige l'attribution d'origine.
 *
 * Les références déjà résolues sont laissées intactes, ce qui rend la fonction
 * idempotente sur un snapshot existant.
 */
export function resolveCourseExerciseRefs(
  course: CourseDraft,
  refs: ExerciseSnapshotRefs,
): CourseDraft {
  const snapshot = structuredClone(course);

  visitLessons(snapshot, (lesson) => {
    visitBlocks(lesson.blocks, (block) => {
      if (block.type !== "exerciseRef") {
        return;
      }

      if (block.props.exerciseVersionId) {
        return;
      }

      const key = block.props.exerciseKey;
      if (!key) {
        throw new Error(`Référence d'exercice sans clé dans le bloc ${block.id}.`);
      }

      const ref = refs.get(key);
      if (!ref) {
        throw new Error(`Exercice introuvable pour la référence : ${key}`);
      }

      const props = { ...block.props };
      delete props.exerciseKey;
      block.props = {
        ...props,
        exerciseVersionId: ref.versionId,
        attribution: ref.attribution,
      };
    });
  });

  return snapshot;
}
