import { randomUUID } from "node:crypto";
import { and, eq } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schema from "@/db/schema";
import { courseDrafts, courses, courseVersions } from "@/db/schema";
import { courseDraftSchema, type CourseDraft } from "@/domain/content/course";
import { buildStarterCourse, temporaryCourseSlug, type CourseMetadata } from "./metadata";

export type StudioDatabase = NodePgDatabase<typeof schema>;

export type StudioCourseSummary = {
  id: string;
  title: string | null;
  slug: string;
  status: string;
  revision: number | null;
  updatedAt: Date;
  hasDraft: boolean;
  publishedSlug: string | null;
};

export type OwnedDraft = {
  course: {
    id: string;
    slug: string;
    status: string;
    authorName: string;
    currentPublishedVersionId: string | null;
    updatedAt: Date;
  };
  draft: {
    document: CourseDraft;
    revision: number;
    basedOnVersionId: string | null;
    updatedAt: Date;
  };
};

export async function listOwnedCourses(
  database: StudioDatabase,
  userId: string,
): Promise<StudioCourseSummary[]> {
  const rows = await database
    .select({
      id: courses.id,
      slug: courses.slug,
      status: courses.status,
      updatedAt: courses.updatedAt,
      currentPublishedVersionId: courses.currentPublishedVersionId,
      draftDocument: courseDrafts.document,
      draftRevision: courseDrafts.revision,
      draftUpdatedAt: courseDrafts.updatedAt,
      publishedTitle: courseVersions.title,
      publishedSlug: courseVersions.slug,
    })
    .from(courses)
    .leftJoin(courseDrafts, eq(courseDrafts.courseId, courses.id))
    .leftJoin(courseVersions, eq(courses.currentPublishedVersionId, courseVersions.id))
    .where(eq(courses.authorId, userId));

  return rows
    .map((row) => {
      const draft = row.draftDocument;
      return {
        id: row.id,
        title: draft?.title ?? row.publishedTitle ?? null,
        slug: row.publishedSlug ?? row.slug,
        status: row.status,
        revision: row.draftRevision ?? null,
        updatedAt: row.draftUpdatedAt ?? row.updatedAt,
        hasDraft: Boolean(draft),
        publishedSlug: row.publishedSlug ?? null,
      };
    })
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
}

export async function getOwnedDraft(
  database: StudioDatabase,
  userId: string,
  courseId: string,
): Promise<OwnedDraft | null> {
  const rows = await database
    .select({
      course: {
        id: courses.id,
        slug: courses.slug,
        status: courses.status,
        authorName: courses.authorName,
        currentPublishedVersionId: courses.currentPublishedVersionId,
        updatedAt: courses.updatedAt,
      },
      draft: {
        document: courseDrafts.document,
        revision: courseDrafts.revision,
        basedOnVersionId: courseDrafts.basedOnVersionId,
        updatedAt: courseDrafts.updatedAt,
      },
    })
    .from(courses)
    .innerJoin(courseDrafts, eq(courseDrafts.courseId, courses.id))
    .where(and(eq(courses.id, courseId), eq(courses.authorId, userId)))
    .limit(1);

  const row = rows[0];
  if (!row) {
    return null;
  }

  const parsed = courseDraftSchema.safeParse(row.draft.document);
  if (!parsed.success) {
    return null;
  }

  return {
    course: row.course,
    draft: {
      ...row.draft,
      document: parsed.data,
    },
  };
}

export async function createCourseDraft(
  database: StudioDatabase,
  options: {
    userId: string;
    authorName: string;
    metadata: CourseMetadata;
  },
): Promise<string> {
  const courseId = randomUUID();
  const document = buildStarterCourse(options.metadata, options.authorName);

  return database.transaction(async (tx) => {
    await tx.insert(courses).values({
      id: courseId,
      slug: temporaryCourseSlug(),
      authorId: options.userId,
      authorName: options.authorName,
      status: "draft",
    });

    await tx.insert(courseDrafts).values({
      courseId,
      document,
      revision: 0,
      updatedBy: options.userId,
    });

    return courseId;
  });
}

export type SaveDraftResult =
  | { ok: true; revision: number }
  | {
      ok: false;
      error: "not_found" | "conflict" | "invalid_document" | "slug_frozen";
      message: string;
      issues?: string[];
    };

export async function saveCourseDraft(
  database: StudioDatabase,
  options: {
    userId: string;
    courseId: string;
    document: unknown;
    expectedRevision: number;
  },
): Promise<SaveDraftResult> {
  const parsed = courseDraftSchema.safeParse(options.document);

  if (!parsed.success) {
    return {
      ok: false,
      error: "invalid_document",
      message: "Le brouillon contient des erreurs.",
      issues: parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`),
    };
  }

  return database.transaction(async (tx) => {
    const rows = await tx
      .select({
        revision: courseDrafts.revision,
        currentPublishedVersionId: courses.currentPublishedVersionId,
        currentDocument: courseDrafts.document,
      })
      .from(courseDrafts)
      .innerJoin(courses, eq(courseDrafts.courseId, courses.id))
      .where(and(eq(courseDrafts.courseId, options.courseId), eq(courses.authorId, options.userId)))
      .limit(1);

    const row = rows[0];
    if (!row) {
      return {
        ok: false as const,
        error: "not_found" as const,
        message: "Brouillon introuvable.",
      };
    }

    if (row.revision !== options.expectedRevision) {
      return {
        ok: false as const,
        error: "conflict" as const,
        message: "Le brouillon a été modifié dans un autre onglet. Recharge la page.",
      };
    }

    const previousSlug = courseDraftSchema.parse(row.currentDocument).slug;
    if (row.currentPublishedVersionId && parsed.data.slug !== previousSlug) {
      return {
        ok: false as const,
        error: "slug_frozen" as const,
        message: "Le slug ne peut plus être modifié après la première publication.",
      };
    }

    const updated = await tx
      .update(courseDrafts)
      .set({
        document: parsed.data,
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

    await tx.update(courses).set({ updatedAt: new Date() }).where(eq(courses.id, options.courseId));

    return { ok: true as const, revision };
  });
}

export async function updateCourseMetadata(
  database: StudioDatabase,
  options: {
    userId: string;
    courseId: string;
    metadata: CourseMetadata;
    expectedRevision: number;
  },
): Promise<SaveDraftResult> {
  const owned = await getOwnedDraft(database, options.userId, options.courseId);

  if (!owned) {
    return { ok: false, error: "not_found", message: "Brouillon introuvable." };
  }

  const document: CourseDraft = {
    ...owned.draft.document,
    title: options.metadata.title,
    description: options.metadata.description,
    level: options.metadata.level,
    categoryIds: options.metadata.categoryIds,
    objectives: options.metadata.objectives,
    prerequisites: options.metadata.prerequisites,
    estimatedMinutes: options.metadata.estimatedMinutes,
    slug: owned.course.currentPublishedVersionId
      ? owned.draft.document.slug
      : options.metadata.slug,
  };

  return saveCourseDraft(database, {
    userId: options.userId,
    courseId: options.courseId,
    document,
    expectedRevision: options.expectedRevision,
  });
}
