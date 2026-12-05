import { createHash } from "node:crypto";
import { and, eq, max } from "drizzle-orm";
import { db as defaultDb } from "@/db/client";
import { courseVersions, courses, exerciseVersions, exercises } from "@/db/schema";
import { contentId } from "@/domain/content/ids";
import { resolveCourseExerciseRefs, type ExerciseSnapshotRef } from "@/domain/content/snapshot";
import { stableStringify } from "@/lib/stable-json";
import { loadContent } from "./content-files";

export type SeedContentResult = {
  courseId: string;
  courseVersionId: string;
  courseVersion: number;
  courseCreated: boolean;
  exercises: number;
  exerciseVersionsCreated: number;
};

function contentHash(value: unknown): string {
  return createHash("sha256").update(stableStringify(value)).digest("hex");
}

/**
 * Publie les exercices puis le cours.
 *
 * - Les identités et versions sont dérivées de clés stables.
 * - Une version n'est créée que si le hash du contenu change.
 * - Les versions existantes ne sont jamais modifiées (trigger PostgreSQL).
 * - Le seed est transactionnel et idempotent.
 */
export async function seedContent(
  options: {
    database?: typeof defaultDb;
    contentDir?: string;
  } = {},
): Promise<SeedContentResult> {
  const database = options.database ?? defaultDb;
  const content = await loadContent(options.contentDir);

  return database.transaction(async (tx) => {
    const exerciseRefs = new Map<string, ExerciseSnapshotRef>();
    let exerciseVersionsCreated = 0;

    for (const exercise of content.exercises) {
      const exerciseId = contentId("exercise", exercise.key);
      const exerciseHash = contentHash(exercise);

      const existingExercise = await tx
        .select({
          id: exercises.id,
          status: exercises.status,
          authorName: exercises.authorName,
          currentPublishedVersionId: exercises.currentPublishedVersionId,
        })
        .from(exercises)
        .where(eq(exercises.id, exerciseId))
        .limit(1);

      if (existingExercise.length === 0) {
        await tx.insert(exercises).values({
          id: exerciseId,
          key: exercise.key,
          authorName: exercise.attribution.authorName,
          status: "published",
        });
      }

      const existingVersion = await tx
        .select({ id: exerciseVersions.id })
        .from(exerciseVersions)
        .where(
          and(
            eq(exerciseVersions.exerciseId, exerciseId),
            eq(exerciseVersions.contentHash, exerciseHash),
          ),
        )
        .limit(1);

      let versionId = existingVersion[0]?.id;

      if (!versionId) {
        const maxRow = await tx
          .select({ value: max(exerciseVersions.version) })
          .from(exerciseVersions)
          .where(eq(exerciseVersions.exerciseId, exerciseId));
        const version = Number(maxRow[0]?.value ?? 0) + 1;
        versionId = contentId("exerciseVersion", `${exercise.key}:v${version}`);
        exerciseVersionsCreated += 1;

        await tx.insert(exerciseVersions).values({
          id: versionId,
          exerciseId,
          version,
          type: exercise.type,
          languageId: exercise.languageId,
          title: exercise.title,
          prompt: exercise.prompt,
          difficulty: exercise.difficulty,
          tags: exercise.tags,
          payload: exercise.payload,
          solution: exercise.solution,
          hints: exercise.hints,
          feedback: exercise.feedback,
          xp: exercise.xp,
          license: exercise.license,
          attribution: exercise.attribution,
          contentHash: exerciseHash,
        });
      }

      const existing = existingExercise[0];
      if (
        !existing ||
        existing.currentPublishedVersionId !== versionId ||
        existing.status !== "published" ||
        existing.authorName !== exercise.attribution.authorName
      ) {
        await tx
          .update(exercises)
          .set({
            currentPublishedVersionId: versionId,
            status: "published",
            authorName: exercise.attribution.authorName,
            updatedAt: new Date(),
          })
          .where(eq(exercises.id, exerciseId));
      }

      exerciseRefs.set(exercise.key, {
        versionId,
        attribution: exercise.attribution,
      });
    }

    const snapshot = resolveCourseExerciseRefs(content.course, exerciseRefs);
    const courseId = contentId("course", snapshot.slug);
    const courseHash = contentHash(snapshot);

    const existingCourse = await tx
      .select({
        id: courses.id,
        status: courses.status,
        authorName: courses.authorName,
        currentPublishedVersionId: courses.currentPublishedVersionId,
      })
      .from(courses)
      .where(eq(courses.id, courseId))
      .limit(1);

    if (existingCourse.length === 0) {
      await tx.insert(courses).values({
        id: courseId,
        slug: snapshot.slug,
        authorName: snapshot.attribution.authorName,
        status: "published",
      });
    }

    const existingCourseVersion = await tx
      .select({ id: courseVersions.id, version: courseVersions.version })
      .from(courseVersions)
      .where(and(eq(courseVersions.courseId, courseId), eq(courseVersions.contentHash, courseHash)))
      .limit(1);

    let courseVersionId = existingCourseVersion[0]?.id;
    let courseVersion = existingCourseVersion[0]?.version;

    if (!courseVersionId || courseVersion === undefined) {
      const maxRow = await tx
        .select({ value: max(courseVersions.version) })
        .from(courseVersions)
        .where(eq(courseVersions.courseId, courseId));
      courseVersion = Number(maxRow[0]?.value ?? 0) + 1;
      courseVersionId = contentId("courseVersion", `${snapshot.slug}:v${courseVersion}`);

      await tx.insert(courseVersions).values({
        id: courseVersionId,
        courseId,
        version: courseVersion,
        title: snapshot.title,
        slug: snapshot.slug,
        description: snapshot.description,
        languageId: snapshot.languageId,
        level: snapshot.level,
        categoryIds: snapshot.categoryIds,
        technologyIds: snapshot.technologyIds,
        objectives: snapshot.objectives,
        prerequisites: snapshot.prerequisites,
        estimatedMinutes: snapshot.estimatedMinutes,
        license: snapshot.license,
        attribution: snapshot.attribution,
        modules: snapshot.modules,
        contentHash: courseHash,
      });
    }

    const existing = existingCourse[0];
    if (
      !existing ||
      existing.currentPublishedVersionId !== courseVersionId ||
      existing.status !== "published" ||
      existing.authorName !== snapshot.attribution.authorName
    ) {
      await tx
        .update(courses)
        .set({
          currentPublishedVersionId: courseVersionId,
          status: "published",
          authorName: snapshot.attribution.authorName,
          updatedAt: new Date(),
        })
        .where(eq(courses.id, courseId));
    }

    return {
      courseId,
      courseVersionId,
      courseVersion,
      courseCreated: existingCourse.length === 0,
      exercises: content.exercises.length,
      exerciseVersionsCreated,
    };
  });
}
