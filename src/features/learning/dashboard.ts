import { and, desc, eq, inArray, max } from "drizzle-orm";
import {
  courseVersions,
  enrollments,
  exerciseAttempts,
  exerciseVersions,
  lessonCompletions,
} from "@/db/schema";
import { moduleDraftSchema } from "@/domain/content/course";
import type { ExerciseType } from "@/domain/exercises/schema";
import { xpProgressInLevel } from "@/domain/xp/level";
import { getUserXpTotal, type LearningDatabase } from "./attempts";
import { flattenCourseLessons } from "./progress";

export type LearnerCourseCard = {
  courseId: string;
  courseVersionId: string;
  slug: string;
  title: string;
  completedLessons: number;
  totalLessons: number;
  percent: number;
  nextLessonId: string | null;
  lastActivityAt: Date;
};

export type LearnerAttempt = {
  id: string;
  attemptedAt: Date;
  isCorrect: boolean;
  xpAwarded: number;
  exerciseTitle: string;
  exerciseType: ExerciseType;
  courseSlug: string;
  courseTitle: string;
  lessonId: string | null;
};

export type LearnerOverview = {
  xp: number;
  level: number;
  levelProgress: ReturnType<typeof xpProgressInLevel>;
  courses: LearnerCourseCard[];
  recentAttempts: LearnerAttempt[];
};

function groupByVersion<T>(
  rows: readonly T[],
  getVersionId: (row: T) => string | null,
  getValue: (row: T) => string,
): Map<string, Set<string>> {
  const groups = new Map<string, Set<string>>();

  for (const row of rows) {
    const versionId = getVersionId(row);
    if (!versionId) continue;

    const set = groups.get(versionId) ?? new Set<string>();
    set.add(getValue(row));
    groups.set(versionId, set);
  }

  return groups;
}

/**
 * Charge les données du tableau de bord en un nombre borné de requêtes.
 */
export async function getLearnerOverview(
  database: LearningDatabase,
  userId: string,
): Promise<LearnerOverview> {
  const [xp, enrollmentRows] = await Promise.all([
    getUserXpTotal({ database, userId }),
    database
      .select({
        courseId: enrollments.courseId,
        courseVersionId: enrollments.courseVersionId,
        slug: courseVersions.slug,
        title: courseVersions.title,
        modules: courseVersions.modules,
        startedAt: enrollments.startedAt,
      })
      .from(enrollments)
      .innerJoin(courseVersions, eq(enrollments.courseVersionId, courseVersions.id))
      .where(eq(enrollments.userId, userId))
      .orderBy(desc(enrollments.startedAt)),
  ]);

  const versionIds = [...new Set(enrollmentRows.map((row) => row.courseVersionId))];

  const [completedRows, activityRows, recentRows] = await Promise.all([
    versionIds.length > 0
      ? database
          .select({
            courseVersionId: lessonCompletions.courseVersionId,
            lessonId: lessonCompletions.lessonId,
          })
          .from(lessonCompletions)
          .where(
            and(
              eq(lessonCompletions.userId, userId),
              inArray(lessonCompletions.courseVersionId, versionIds),
            ),
          )
      : Promise.resolve([]),
    versionIds.length > 0
      ? database
          .select({
            courseVersionId: exerciseAttempts.courseVersionId,
            lastActivityAt: max(exerciseAttempts.attemptedAt),
          })
          .from(exerciseAttempts)
          .where(
            and(
              eq(exerciseAttempts.userId, userId),
              inArray(exerciseAttempts.courseVersionId, versionIds),
            ),
          )
          .groupBy(exerciseAttempts.courseVersionId)
      : Promise.resolve([]),
    database
      .select({
        id: exerciseAttempts.id,
        attemptedAt: exerciseAttempts.attemptedAt,
        isCorrect: exerciseAttempts.isCorrect,
        xpAwarded: exerciseAttempts.xpAwarded,
        exerciseTitle: exerciseVersions.title,
        exerciseType: exerciseVersions.type,
        courseSlug: courseVersions.slug,
        courseTitle: courseVersions.title,
        lessonId: exerciseAttempts.lessonId,
      })
      .from(exerciseAttempts)
      .innerJoin(exerciseVersions, eq(exerciseAttempts.exerciseVersionId, exerciseVersions.id))
      .innerJoin(courseVersions, eq(exerciseAttempts.courseVersionId, courseVersions.id))
      .where(eq(exerciseAttempts.userId, userId))
      .orderBy(desc(exerciseAttempts.attemptedAt))
      .limit(5),
  ]);

  const completedByVersion = groupByVersion(
    completedRows,
    (row) => row.courseVersionId,
    (row) => row.lessonId,
  );
  const activityByVersion = new Map(
    activityRows.map((row) => [row.courseVersionId, row.lastActivityAt]),
  );

  const courses: LearnerCourseCard[] = [];

  for (const row of enrollmentRows) {
    const parsedModules = moduleDraftSchema.array().safeParse(row.modules);
    if (!parsedModules.success) continue;

    const lessons = flattenCourseLessons(parsedModules.data);
    const completed = completedByVersion.get(row.courseVersionId) ?? new Set<string>();
    const completedLessons = lessons.filter((entry) => completed.has(entry.lesson.id)).length;
    const nextLesson = lessons.find((entry) => !completed.has(entry.lesson.id));
    const lastActivityAt =
      activityByVersion.get(row.courseVersionId) ?? row.startedAt ?? new Date(0);

    courses.push({
      courseId: row.courseId,
      courseVersionId: row.courseVersionId,
      slug: row.slug,
      title: row.title,
      completedLessons,
      totalLessons: lessons.length,
      percent: lessons.length > 0 ? Math.round((completedLessons / lessons.length) * 100) : 0,
      nextLessonId: nextLesson?.lesson.id ?? null,
      lastActivityAt,
    });
  }

  const levelProgress = xpProgressInLevel(xp);

  return {
    xp,
    level: levelProgress.level,
    levelProgress,
    courses,
    recentAttempts: recentRows.map((row) => ({
      ...row,
      exerciseType: row.exerciseType as ExerciseType,
    })),
  };
}
