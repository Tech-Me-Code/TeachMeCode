import { randomUUID } from "node:crypto";
import { and, eq, inArray, max, ne, sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schema from "@/db/schema";
import {
  courseDrafts,
  courses,
  courseVersions,
  enrollments,
  exerciseVersions,
  exercises,
  lessonCompletions,
  media,
} from "@/db/schema";
import { courseDraftSchema, courseLessonIds, type CourseDraft } from "@/domain/content/course";
import {
  collectCourseExerciseReferences,
  collectCourseMediaIds,
  courseContentHash,
  validateCourseForPublish,
} from "./publication";

export type PublishDatabase = NodePgDatabase<typeof schema>;

export type CoursePublicationState = {
  versionId: string;
  version: number;
  publishedAt: Date;
  contentHash: string;
} | null;

export type PublishCourseResult =
  | {
      ok: true;
      versionId: string;
      version: number;
      revision: number;
    }
  | {
      ok: false;
      error:
        | "not_found"
        | "conflict"
        | "invalid_document"
        | "no_changes"
        | "slug_taken"
        | "exercise_unavailable"
        | "forbidden";
      message: string;
      issues?: string[];
    };

export async function getCoursePublicationState(
  database: PublishDatabase,
  courseId: string,
): Promise<CoursePublicationState> {
  const rows = await database
    .select({
      versionId: courseVersions.id,
      version: courseVersions.version,
      publishedAt: courseVersions.publishedAt,
      contentHash: courseVersions.contentHash,
    })
    .from(courseVersions)
    .innerJoin(courses, eq(courses.currentPublishedVersionId, courseVersions.id))
    .where(eq(courses.id, courseId))
    .limit(1);

  return rows[0] ?? null;
}

async function validateExerciseReferences(
  database: PublishDatabase,
  course: CourseDraft,
): Promise<string[]> {
  const references = collectCourseExerciseReferences(course);
  const versionIds = [
    ...new Set(
      references
        .map((reference) => reference.exerciseVersionId)
        .filter((id): id is string => Boolean(id)),
    ),
  ];

  if (versionIds.length === 0) {
    return [];
  }

  const rows = await database
    .select({ id: exerciseVersions.id, status: exercises.status })
    .from(exerciseVersions)
    .innerJoin(exercises, eq(exerciseVersions.exerciseId, exercises.id))
    .where(inArray(exerciseVersions.id, versionIds));

  const published = new Set(rows.filter((row) => row.status === "published").map((row) => row.id));
  const issues: string[] = [];

  for (const reference of references) {
    if (reference.exerciseVersionId && !published.has(reference.exerciseVersionId)) {
      issues.push(
        `L’exercice de la leçon ${reference.lessonId} n’est plus disponible à la publication.`,
      );
    }
  }

  return issues;
}

async function validateMediaReferences(
  database: PublishDatabase,
  course: CourseDraft,
  userId: string,
): Promise<{ issues: string[]; publishableIds: string[] }> {
  const ids = collectCourseMediaIds(course);

  if (ids.length === 0) {
    return { issues: [], publishableIds: [] };
  }

  const rows = await database
    .select({ id: media.id, ownerId: media.ownerId, status: media.status })
    .from(media)
    .where(inArray(media.id, ids));

  const byId = new Map(rows.map((row) => [row.id, row]));
  const issues: string[] = [];
  const publishableIds: string[] = [];

  for (const id of ids) {
    const item = byId.get(id);

    if (!item || item.status === "hidden") {
      issues.push("Une image référencée n’est plus disponible.");
      continue;
    }

    if (item.status === "pending" && item.ownerId !== userId) {
      issues.push("Une image en attente appartient à un autre compte.");
      continue;
    }

    if (item.status === "pending") {
      publishableIds.push(id);
    }
  }

  return { issues, publishableIds };
}

/**
 * Publie le brouillon courant comme nouvelle version immuable.
 *
 * - Le verrou de ligne évite deux publications concurrentes.
 * - Une version identique (même hash) n'est pas dupliquée.
 * - Les inscriptions basculent sur la nouvelle version.
 * - Les leçons déjà terminées restent terminées pour les leçons conservées.
 */
export async function publishCourseDraft(
  database: PublishDatabase,
  options: {
    userId: string;
    courseId: string;
    expectedRevision: number;
    canPublish: boolean;
  },
): Promise<PublishCourseResult> {
  if (!options.canPublish) {
    return {
      ok: false,
      error: "forbidden",
      message: "Ton compte doit être vérifié pour publier un cours.",
    };
  }

  return database.transaction(async (tx) => {
    const courseRows = await tx
      .select({
        id: courses.id,
        slug: courses.slug,
        currentPublishedVersionId: courses.currentPublishedVersionId,
      })
      .from(courses)
      .where(and(eq(courses.id, options.courseId), eq(courses.authorId, options.userId)))
      .for("update")
      .limit(1);

    const courseRow = courseRows[0];
    if (!courseRow) {
      return {
        ok: false as const,
        error: "not_found" as const,
        message: "Cours introuvable.",
      };
    }

    const draftRows = await tx
      .select({ document: courseDrafts.document, revision: courseDrafts.revision })
      .from(courseDrafts)
      .where(eq(courseDrafts.courseId, options.courseId))
      .for("update")
      .limit(1);

    const draftRow = draftRows[0];
    if (!draftRow) {
      return {
        ok: false as const,
        error: "not_found" as const,
        message: "Brouillon introuvable.",
      };
    }

    if (draftRow.revision !== options.expectedRevision) {
      return {
        ok: false as const,
        error: "conflict" as const,
        message: "Le brouillon a été modifié dans un autre onglet. Recharge la page.",
      };
    }

    const parsed = courseDraftSchema.safeParse(draftRow.document);
    if (!parsed.success) {
      return {
        ok: false as const,
        error: "invalid_document" as const,
        message: "Le brouillon contient des erreurs.",
        issues: parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`),
      };
    }

    const course = parsed.data;
    const mediaValidation = await validateMediaReferences(
      tx as PublishDatabase,
      course,
      options.userId,
    );
    const issues = [
      ...validateCourseForPublish(course),
      ...(await validateExerciseReferences(tx as PublishDatabase, course)),
      ...mediaValidation.issues,
    ];

    if (issues.length > 0) {
      return {
        ok: false as const,
        error: "exercise_unavailable" as const,
        message: "Le cours ne peut pas encore être publié.",
        issues,
      };
    }

    const conflictingSlug = await tx
      .select({ id: courses.id })
      .from(courses)
      .where(and(eq(courses.slug, course.slug), ne(courses.id, options.courseId)))
      .limit(1);

    if (conflictingSlug.length > 0) {
      return {
        ok: false as const,
        error: "slug_taken" as const,
        message: "Ce slug est déjà utilisé par un autre cours.",
      };
    }

    const hash = courseContentHash(course);

    if (courseRow.currentPublishedVersionId) {
      const currentVersion = await tx
        .select({ contentHash: courseVersions.contentHash, version: courseVersions.version })
        .from(courseVersions)
        .where(eq(courseVersions.id, courseRow.currentPublishedVersionId))
        .limit(1);

      if (currentVersion[0]?.contentHash === hash) {
        return {
          ok: false as const,
          error: "no_changes" as const,
          message: "Aucune modification à publier.",
        };
      }
    }

    const maxRow = await tx
      .select({ value: max(courseVersions.version) })
      .from(courseVersions)
      .where(eq(courseVersions.courseId, options.courseId));

    const version = Number(maxRow[0]?.value ?? 0) + 1;
    const versionId = randomUUID();

    await tx.insert(courseVersions).values({
      id: versionId,
      courseId: options.courseId,
      version,
      title: course.title,
      slug: course.slug,
      description: course.description,
      languageId: course.languageId,
      level: course.level,
      categoryIds: course.categoryIds,
      technologyIds: course.technologyIds,
      objectives: course.objectives,
      prerequisites: course.prerequisites,
      estimatedMinutes: course.estimatedMinutes,
      license: course.license,
      attribution: course.attribution,
      modules: course.modules,
      contentHash: hash,
      createdBy: options.userId,
    });

    if (courseRow.currentPublishedVersionId) {
      const lessonIds = courseLessonIds(course);

      if (lessonIds.length > 0) {
        await tx.execute(sql`
          insert into ${lessonCompletions} (
            user_id,
            course_version_id,
            lesson_id,
            completed_at
          )
          select
            user_id,
            ${versionId}::uuid,
            lesson_id,
            completed_at
          from ${lessonCompletions}
          where course_version_id = ${courseRow.currentPublishedVersionId}::uuid
            and lesson_id in (${sql.join(
              lessonIds.map((lessonId) => sql`${lessonId}`),
              sql`, `,
            )})
          on conflict do nothing
        `);
      }
    }

    if (mediaValidation.publishableIds.length > 0) {
      await tx
        .update(media)
        .set({ status: "published", publishedAt: new Date() })
        .where(
          and(inArray(media.id, mediaValidation.publishableIds), eq(media.ownerId, options.userId)),
        );
    }

    await tx
      .update(enrollments)
      .set({ courseVersionId: versionId })
      .where(eq(enrollments.courseId, options.courseId));

    await tx
      .update(courses)
      .set({
        slug: course.slug,
        status: "published",
        currentPublishedVersionId: versionId,
        updatedAt: new Date(),
      })
      .where(eq(courses.id, options.courseId));

    const updated = await tx
      .update(courseDrafts)
      .set({
        basedOnVersionId: versionId,
        revision: options.expectedRevision + 1,
        updatedBy: options.userId,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(courseDrafts.courseId, options.courseId),
          eq(courseDrafts.revision, options.expectedRevision),
        ),
      )
      .returning({ revision: courseDrafts.revision });

    const revision = updated[0]?.revision;
    if (revision === undefined) {
      return {
        ok: false as const,
        error: "conflict" as const,
        message: "Le brouillon a été modifié entre-temps. Recharge la page.",
      };
    }

    return {
      ok: true as const,
      versionId,
      version,
      revision,
    };
  });
}
