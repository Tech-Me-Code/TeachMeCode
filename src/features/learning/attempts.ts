import { and, desc, eq, sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schema from "@/db/schema";
import {
  courseVersions,
  courses,
  enrollments,
  exerciseAttempts,
  exerciseVersions,
  exercises,
  lessonCompletions,
} from "@/db/schema";
import { moduleDraftSchema, type ModuleDraft } from "@/domain/content/course";
import type { ExerciseAnswer } from "@/domain/exercises/answers";
import {
  evaluateExercise,
  type ExerciseSolution,
  type FillBlankResult,
} from "@/domain/exercises/engine";
import { exerciseDefinitionSchema, type ExerciseDefinition } from "@/domain/exercises/schema";
import { requiredExerciseVersionIds, lessonExerciseRefs } from "./progress";

export type LearningDatabase = NodePgDatabase<typeof schema>;

export type AttemptFeedback = {
  status: "correct" | "incorrect" | "invalid_answer";
  correct: boolean;
  feedback: string;
  explanation?: string;
  solution?: ExerciseSolution;
  details?: FillBlankResult[];
};

export type RecordAttemptInput = {
  exerciseVersionId: string;
  courseVersionId: string;
  lessonId: string;
  answer: unknown;
  hintsUsed?: number[];
  solutionViewed?: boolean;
};

export type RecordAttemptResult =
  | {
      ok: true;
      recorded: boolean;
      feedback: AttemptFeedback;
      xpAwarded: number;
      firstSuccess: boolean;
      alreadySolved: boolean;
      lessonCompleted: boolean;
      attemptsCount: number;
    }
  | {
      ok: false;
      error:
        | "exercise_not_found"
        | "exercise_not_published"
        | "course_not_found"
        | "course_not_published"
        | "invalid_content"
        | "exercise_not_in_lesson"
        | "invalid_definition";
      message: string;
    };

function sanitizeHints(hintsUsed: readonly number[] | undefined, hintCount: number): number[] {
  return [
    ...new Set(
      (hintsUsed ?? []).filter(
        (order) => Number.isInteger(order) && order >= 1 && order <= hintCount,
      ),
    ),
  ].sort((a, b) => a - b);
}

function feedbackForLearner(
  evaluation: ReturnType<typeof evaluateExercise>,
  definition: ExerciseDefinition,
): AttemptFeedback {
  if (evaluation.status === "invalid_answer" || evaluation.status === "invalid_definition") {
    return {
      status: "invalid_answer",
      correct: false,
      feedback: evaluation.feedback,
    };
  }

  const policy = definition.solutionPolicy ?? "after_attempt";
  const includeSolution =
    policy === "always" ||
    policy === "after_attempt" ||
    (policy === "after_correct" && evaluation.correct);

  return {
    status: evaluation.correct ? "correct" : "incorrect",
    correct: evaluation.correct,
    feedback: evaluation.feedback,
    explanation: includeSolution ? evaluation.explanation : undefined,
    solution: includeSolution ? evaluation.solution : undefined,
    details: evaluation.details,
  };
}

function parseModules(modules: unknown): ModuleDraft[] | null {
  const parsed = moduleDraftSchema.array().safeParse(modules);
  return parsed.success ? parsed.data : null;
}

/**
 * Enregistre une tentative après réévaluation serveur.
 *
 * - La définition est rechargée depuis la base.
 * - L'exercice doit appartenir à la leçon et à la version de cours fournies.
 * - L'XP n'est créditée qu'à la première réussite de cette version d'exercice.
 * - La complétion de leçon est calculée à partir des exercices obligatoires.
 */
export async function recordExerciseAttempt(options: {
  database: LearningDatabase;
  userId: string;
  input: RecordAttemptInput;
}): Promise<RecordAttemptResult> {
  const { database, userId, input } = options;

  const exerciseRows = await database
    .select({
      id: exerciseVersions.id,
      exerciseId: exerciseVersions.exerciseId,
      type: exerciseVersions.type,
      languageId: exerciseVersions.languageId,
      title: exerciseVersions.title,
      prompt: exerciseVersions.prompt,
      difficulty: exerciseVersions.difficulty,
      tags: exerciseVersions.tags,
      payload: exerciseVersions.payload,
      solution: exerciseVersions.solution,
      hints: exerciseVersions.hints,
      feedback: exerciseVersions.feedback,
      xp: exerciseVersions.xp,
      license: exerciseVersions.license,
      attribution: exerciseVersions.attribution,
      key: exercises.key,
      exerciseStatus: exercises.status,
    })
    .from(exerciseVersions)
    .innerJoin(exercises, eq(exerciseVersions.exerciseId, exercises.id))
    .where(eq(exerciseVersions.id, input.exerciseVersionId))
    .limit(1);

  const exerciseRow = exerciseRows[0];
  if (!exerciseRow) {
    return { ok: false, error: "exercise_not_found", message: "Exercice introuvable." };
  }

  if (exerciseRow.exerciseStatus !== "published") {
    return {
      ok: false,
      error: "exercise_not_published",
      message: "Cet exercice n'est pas publié.",
    };
  }

  const versionRows = await database
    .select({ courseId: courseVersions.courseId })
    .from(courseVersions)
    .where(eq(courseVersions.id, input.courseVersionId))
    .limit(1);

  const versionRow = versionRows[0];
  if (!versionRow) {
    return { ok: false, error: "course_not_found", message: "Cours introuvable." };
  }

  const courseRows = await database
    .select({
      courseId: courses.id,
      courseStatus: courses.status,
      currentVersionId: courses.currentPublishedVersionId,
      modules: courseVersions.modules,
    })
    .from(courses)
    .innerJoin(courseVersions, eq(courses.currentPublishedVersionId, courseVersions.id))
    .where(eq(courses.id, versionRow.courseId))
    .limit(1);

  const courseRow = courseRows[0];
  if (!courseRow) {
    return { ok: false, error: "course_not_found", message: "Cours introuvable." };
  }

  if (courseRow.courseStatus !== "published") {
    return {
      ok: false,
      error: "course_not_published",
      message: "Ce cours n'est pas publié.",
    };
  }

  const effectiveVersionId = courseRow.currentVersionId;
  if (!effectiveVersionId) {
    return { ok: false, error: "course_not_found", message: "Cours introuvable." };
  }

  const modules = parseModules(courseRow.modules);
  if (!modules) {
    return {
      ok: false,
      error: "invalid_content",
      message: "Le contenu du cours est invalide.",
    };
  }

  const refs = lessonExerciseRefs(modules, input.lessonId);
  if (!refs.some((ref) => ref.exerciseVersionId === input.exerciseVersionId)) {
    return {
      ok: false,
      error: "exercise_not_in_lesson",
      message: "Cet exercice n'appartient pas à cette leçon.",
    };
  }

  const parsedDefinition = exerciseDefinitionSchema.safeParse({
    schemaVersion: 1,
    key: exerciseRow.key,
    type: exerciseRow.type,
    languageId: exerciseRow.languageId,
    title: exerciseRow.title,
    prompt: exerciseRow.prompt,
    difficulty: exerciseRow.difficulty,
    tags: exerciseRow.tags,
    payload: exerciseRow.payload,
    solution: exerciseRow.solution,
    hints: exerciseRow.hints,
    feedback: exerciseRow.feedback,
    xp: exerciseRow.xp,
    license: exerciseRow.license,
    attribution: exerciseRow.attribution,
  });

  if (!parsedDefinition.success) {
    return {
      ok: false,
      error: "invalid_definition",
      message: "La définition de cet exercice est invalide.",
    };
  }

  const definition = parsedDefinition.data;
  const evaluation = evaluateExercise(definition, input.answer);

  if (evaluation.status === "invalid_definition") {
    return {
      ok: false,
      error: "invalid_definition",
      message: evaluation.feedback,
    };
  }

  if (evaluation.status === "invalid_answer") {
    return {
      ok: true,
      recorded: false,
      feedback: feedbackForLearner(evaluation, definition),
      xpAwarded: 0,
      firstSuccess: false,
      alreadySolved: false,
      lessonCompleted: false,
      attemptsCount: 0,
    };
  }

  const hintsUsed = sanitizeHints(input.hintsUsed, definition.hints.length);
  const solutionViewed = Boolean(input.solutionViewed);

  return database.transaction(async (tx) => {
    const previous = await tx
      .select({ id: exerciseAttempts.id, isCorrect: exerciseAttempts.isCorrect })
      .from(exerciseAttempts)
      .where(
        and(
          eq(exerciseAttempts.userId, userId),
          eq(exerciseAttempts.exerciseVersionId, input.exerciseVersionId),
        ),
      );

    const alreadySolved = previous.some((attempt) => attempt.isCorrect);
    const candidateXp = evaluation.correct && !alreadySolved ? definition.xp : 0;

    await tx
      .insert(enrollments)
      .values({
        userId,
        courseId: courseRow.courseId,
        courseVersionId: effectiveVersionId,
      })
      .onConflictDoUpdate({
        target: [enrollments.userId, enrollments.courseId],
        set: { courseVersionId: effectiveVersionId },
      });

    const attemptValues = {
      userId,
      exerciseVersionId: input.exerciseVersionId,
      courseVersionId: effectiveVersionId,
      lessonId: input.lessonId,
      answer: input.answer as ExerciseAnswer,
      isCorrect: evaluation.correct,
      hintsUsed,
      solutionViewed,
    };

    let xpAwarded = 0;

    if (candidateXp > 0) {
      const inserted = await tx
        .insert(exerciseAttempts)
        .values({ ...attemptValues, xpAwarded: candidateXp })
        .onConflictDoNothing({
          target: [exerciseAttempts.userId, exerciseAttempts.exerciseVersionId],
          where: sql`${exerciseAttempts.xpAwarded} > 0`,
        })
        .returning({ id: exerciseAttempts.id });

      if (inserted.length > 0) {
        xpAwarded = candidateXp;
      }
    }

    if (xpAwarded === 0) {
      await tx.insert(exerciseAttempts).values({ ...attemptValues, xpAwarded: 0 });
    }

    const requiredIds = requiredExerciseVersionIds(modules, input.lessonId);
    let lessonCompleted = false;

    if (evaluation.correct && requiredIds.length > 0) {
      const successful = await tx
        .selectDistinct({ exerciseVersionId: exerciseAttempts.exerciseVersionId })
        .from(exerciseAttempts)
        .where(
          and(
            eq(exerciseAttempts.userId, userId),
            eq(exerciseAttempts.lessonId, input.lessonId),
            eq(exerciseAttempts.isCorrect, true),
          ),
        );

      const successfulIds = new Set(successful.map((row) => row.exerciseVersionId));

      if (requiredIds.every((id) => successfulIds.has(id))) {
        await tx
          .insert(lessonCompletions)
          .values({
            userId,
            courseVersionId: effectiveVersionId,
            lessonId: input.lessonId,
          })
          .onConflictDoNothing({
            target: [
              lessonCompletions.userId,
              lessonCompletions.courseVersionId,
              lessonCompletions.lessonId,
            ],
          });
        lessonCompleted = true;
      }
    }

    return {
      ok: true,
      recorded: true,
      feedback: feedbackForLearner(evaluation, definition),
      xpAwarded,
      firstSuccess: xpAwarded > 0,
      alreadySolved,
      lessonCompleted,
      attemptsCount: previous.length + 1,
    };
  });
}

export type CompleteLessonResult =
  | { ok: true; completed: boolean }
  | {
      ok: false;
      error:
        | "course_not_found"
        | "course_not_published"
        | "invalid_content"
        | "lesson_not_found"
        | "lesson_requires_exercises";
      message: string;
    };

export async function completeLesson(options: {
  database: LearningDatabase;
  userId: string;
  courseVersionId: string;
  lessonId: string;
}): Promise<CompleteLessonResult> {
  const { database, userId, courseVersionId, lessonId } = options;

  const versionRows = await database
    .select({ courseId: courseVersions.courseId })
    .from(courseVersions)
    .where(eq(courseVersions.id, courseVersionId))
    .limit(1);

  const versionRow = versionRows[0];
  if (!versionRow) {
    return { ok: false, error: "course_not_found", message: "Cours introuvable." };
  }

  const courseRows = await database
    .select({
      courseId: courses.id,
      courseStatus: courses.status,
      currentVersionId: courses.currentPublishedVersionId,
      modules: courseVersions.modules,
    })
    .from(courses)
    .innerJoin(courseVersions, eq(courses.currentPublishedVersionId, courseVersions.id))
    .where(eq(courses.id, versionRow.courseId))
    .limit(1);

  const courseRow = courseRows[0];
  if (!courseRow) {
    return { ok: false, error: "course_not_found", message: "Cours introuvable." };
  }

  if (courseRow.courseStatus !== "published") {
    return { ok: false, error: "course_not_published", message: "Ce cours n'est pas publié." };
  }

  const effectiveVersionId = courseRow.currentVersionId;
  if (!effectiveVersionId) {
    return { ok: false, error: "course_not_found", message: "Cours introuvable." };
  }

  const modules = parseModules(courseRow.modules);
  if (!modules) {
    return { ok: false, error: "invalid_content", message: "Le contenu du cours est invalide." };
  }

  const refs = lessonExerciseRefs(modules, lessonId);
  if (refs.length === 0 && !modules.some((m) => m.lessons.some((l) => l.id === lessonId))) {
    return { ok: false, error: "lesson_not_found", message: "Leçon introuvable." };
  }

  if (requiredExerciseVersionIds(modules, lessonId).length > 0) {
    return {
      ok: false,
      error: "lesson_requires_exercises",
      message: "Cette leçon se termine en réussissant ses exercices obligatoires.",
    };
  }

  await database.transaction(async (tx) => {
    await tx
      .insert(enrollments)
      .values({ userId, courseId: courseRow.courseId, courseVersionId: effectiveVersionId })
      .onConflictDoUpdate({
        target: [enrollments.userId, enrollments.courseId],
        set: { courseVersionId: effectiveVersionId },
      });

    await tx
      .insert(lessonCompletions)
      .values({ userId, courseVersionId: effectiveVersionId, lessonId })
      .onConflictDoNothing({
        target: [
          lessonCompletions.userId,
          lessonCompletions.courseVersionId,
          lessonCompletions.lessonId,
        ],
      });
  });

  return { ok: true, completed: true };
}

export type EnrollResult =
  | { ok: true; courseId: string; courseVersionId: string }
  | {
      ok: false;
      error: "course_not_found" | "course_not_published" | "course_without_version";
      message: string;
    };

export async function enrollInCourse(options: {
  database: LearningDatabase;
  userId: string;
  courseId: string;
}): Promise<EnrollResult> {
  const { database, userId, courseId } = options;

  const rows = await database
    .select({
      id: courses.id,
      status: courses.status,
      currentVersionId: courses.currentPublishedVersionId,
    })
    .from(courses)
    .where(eq(courses.id, courseId))
    .limit(1);

  const course = rows[0];
  if (!course) {
    return { ok: false, error: "course_not_found", message: "Cours introuvable." };
  }

  if (course.status !== "published") {
    return { ok: false, error: "course_not_published", message: "Ce cours n'est pas publié." };
  }

  if (!course.currentVersionId) {
    return {
      ok: false,
      error: "course_without_version",
      message: "Ce cours n'a pas de version publiée.",
    };
  }

  await database
    .insert(enrollments)
    .values({ userId, courseId, courseVersionId: course.currentVersionId })
    .onConflictDoUpdate({
      target: [enrollments.userId, enrollments.courseId],
      set: { courseVersionId: course.currentVersionId },
    });

  return { ok: true, courseId, courseVersionId: course.currentVersionId };
}

export type LessonExerciseState = {
  exerciseVersionId: string;
  attemptsCount: number;
  solved: boolean;
  xpEarned: number;
  lastAttemptAt: Date | null;
};

export async function getLessonAttemptState(options: {
  database: LearningDatabase;
  userId: string;
  lessonId: string;
  exerciseVersionIds: readonly string[];
}): Promise<Map<string, LessonExerciseState>> {
  const { database, userId, lessonId, exerciseVersionIds } = options;
  const state = new Map<string, LessonExerciseState>();

  for (const id of exerciseVersionIds) {
    state.set(id, {
      exerciseVersionId: id,
      attemptsCount: 0,
      solved: false,
      xpEarned: 0,
      lastAttemptAt: null,
    });
  }

  if (exerciseVersionIds.length === 0) {
    return state;
  }

  const rows = await database
    .select({
      exerciseVersionId: exerciseAttempts.exerciseVersionId,
      isCorrect: exerciseAttempts.isCorrect,
      xpAwarded: exerciseAttempts.xpAwarded,
      attemptedAt: exerciseAttempts.attemptedAt,
    })
    .from(exerciseAttempts)
    .where(and(eq(exerciseAttempts.userId, userId), eq(exerciseAttempts.lessonId, lessonId)))
    .orderBy(desc(exerciseAttempts.attemptedAt));

  for (const row of rows) {
    const current = state.get(row.exerciseVersionId);
    if (!current) {
      continue;
    }

    current.attemptsCount += 1;
    current.xpEarned += row.xpAwarded;
    current.solved = current.solved || row.isCorrect;
    current.lastAttemptAt = current.lastAttemptAt ?? row.attemptedAt;
  }

  return state;
}

export type EnrollmentRecord = {
  id: string;
  courseVersionId: string;
};

export async function getEnrollment(options: {
  database: LearningDatabase;
  userId: string;
  courseId: string;
}): Promise<EnrollmentRecord | null> {
  const rows = await options.database
    .select({ id: enrollments.id, courseVersionId: enrollments.courseVersionId })
    .from(enrollments)
    .where(and(eq(enrollments.userId, options.userId), eq(enrollments.courseId, options.courseId)))
    .limit(1);

  return rows[0] ?? null;
}

export type CourseProgress = {
  completedLessonIds: string[];
  totalLessons: number;
  completedLessons: number;
  percent: number;
  nextLessonId: string | null;
};

export async function getCourseProgress(options: {
  database: LearningDatabase;
  userId: string;
  courseVersionId: string;
  modules: readonly ModuleDraft[];
}): Promise<CourseProgress> {
  const { database, userId, courseVersionId, modules } = options;

  const completed = await database
    .select({ lessonId: lessonCompletions.lessonId })
    .from(lessonCompletions)
    .where(
      and(
        eq(lessonCompletions.userId, userId),
        eq(lessonCompletions.courseVersionId, courseVersionId),
      ),
    );

  const completedLessonIds = completed.map((row) => row.lessonId);
  const completedSet = new Set(completedLessonIds);
  const lessons = modules.flatMap((courseModule) => courseModule.lessons);
  const nextLesson = lessons.find((lesson) => !completedSet.has(lesson.id));
  const totalLessons = lessons.length;
  const completedLessons = lessons.filter((lesson) => completedSet.has(lesson.id)).length;

  return {
    completedLessonIds,
    totalLessons,
    completedLessons,
    percent: totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0,
    nextLessonId: nextLesson?.id ?? null,
  };
}

export async function getUserXpTotal(options: {
  database: LearningDatabase;
  userId: string;
}): Promise<number> {
  const rows = await options.database
    .select({
      total: sql<number>`coalesce(sum(${exerciseAttempts.xpAwarded}), 0)::int`,
    })
    .from(exerciseAttempts)
    .where(eq(exerciseAttempts.userId, options.userId));

  return Number(rows[0]?.total ?? 0);
}
