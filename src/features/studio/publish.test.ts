import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as schema from "@/db/schema";
import { courseVersions, courses, enrollments, lessonCompletions } from "@/db/schema";
import { createCourseDraft, getOwnedDraft, saveCourseDraft, type StudioDatabase } from "./drafts";
import type { CourseMetadata } from "./metadata";
import { getCoursePublicationState, publishCourseDraft } from "./publish";

const connectionString = process.env.TEST_DATABASE_URL;
const describeDb = connectionString ? describe : describe.skip;

const metadata: CourseMetadata = {
  title: "Cours publié",
  slug: "cours-publie",
  description: "Un cours publié depuis le studio.",
  level: "debutant",
  categoryIds: ["bases"],
  objectives: ["Objectif de test."],
  prerequisites: [],
  estimatedMinutes: 45,
};

async function insertUser(pool: Pool): Promise<string> {
  const userId = randomUUID();
  await pool.query('insert into "user" (id, name, email) values ($1, $2, $3)', [
    userId,
    "Studio Author",
    `studio-${userId}@example.org`,
  ]);
  return userId;
}

async function cleanupCourse(pool: Pool, courseId: string) {
  await pool.query("delete from enrollments where course_id = $1", [courseId]);

  const client = await pool.connect();
  try {
    await client.query("begin");
    await client.query(
      "alter table course_versions disable trigger course_versions_no_update_delete",
    );
    await client.query("delete from course_versions where course_id = $1", [courseId]);
    await client.query(
      "alter table course_versions enable trigger course_versions_no_update_delete",
    );
    await client.query("commit");
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }

  await pool.query("delete from courses where id = $1", [courseId]);
}

function uniqueMetadata(slug: string): CourseMetadata {
  return { ...metadata, slug };
}

describeDb("studio publication", () => {
  let pool: Pool;
  let database: StudioDatabase;

  beforeAll(() => {
    pool = new Pool({ connectionString });
    database = drizzle(pool, { schema }) as StudioDatabase;
  });

  afterAll(async () => {
    await pool.end();
  });

  it("publishes an immutable version and keeps learner progress", async () => {
    const userId = await insertUser(pool);
    const learnerId = await insertUser(pool);
    const slug = `cours-publie-${randomUUID().slice(0, 8)}`;
    const courseId = await createCourseDraft(database, {
      userId,
      authorName: "Studio Author",
      metadata: uniqueMetadata(slug),
    });

    try {
      const first = await publishCourseDraft(database, {
        userId,
        courseId,
        expectedRevision: 0,
        canPublish: true,
      });

      expect(first).toMatchObject({ ok: true, version: 1, revision: 1 });
      if (!first.ok) throw new Error("publish failed");

      const owned = await getOwnedDraft(database, userId, courseId);
      expect(owned?.course.status).toBe("published");
      expect(owned?.course.slug).toBe(slug);
      expect(owned?.draft.basedOnVersionId).toBe(first.versionId);
      expect(owned?.draft.revision).toBe(1);

      const lessonId = owned!.draft.document.modules[0]!.lessons[0]!.id;

      await pool.query(
        "insert into enrollments (user_id, course_id, course_version_id) values ($1, $2, $3)",
        [learnerId, courseId, first.versionId],
      );
      await pool.query(
        "insert into lesson_completions (user_id, course_version_id, lesson_id) values ($1, $2, $3)",
        [learnerId, first.versionId, lessonId],
      );

      const noChanges = await publishCourseDraft(database, {
        userId,
        courseId,
        expectedRevision: 1,
        canPublish: true,
      });
      expect(noChanges).toMatchObject({ ok: false, error: "no_changes" });

      const saved = await saveCourseDraft(database, {
        userId,
        courseId,
        document: {
          ...owned!.draft.document,
          title: "Cours publié, deuxième version",
        },
        expectedRevision: 1,
      });
      expect(saved).toMatchObject({ ok: true, revision: 2 });

      const second = await publishCourseDraft(database, {
        userId,
        courseId,
        expectedRevision: 2,
        canPublish: true,
      });
      expect(second).toMatchObject({ ok: true, version: 2, revision: 3 });
      if (!second.ok) throw new Error("second publish failed");

      const versions = await database
        .select({ id: courseVersions.id, title: courseVersions.title })
        .from(courseVersions)
        .where(eq(courseVersions.courseId, courseId));

      expect(versions.find((version) => version.id === first.versionId)?.title).toBe(
        metadata.title,
      );
      expect(versions.find((version) => version.id === second.versionId)?.title).toBe(
        "Cours publié, deuxième version",
      );

      const enrollment = await database
        .select({ courseVersionId: enrollments.courseVersionId })
        .from(enrollments)
        .where(eq(enrollments.userId, learnerId));
      expect(enrollment[0]?.courseVersionId).toBe(second.versionId);

      const completions = await database
        .select({ courseVersionId: lessonCompletions.courseVersionId })
        .from(lessonCompletions)
        .where(eq(lessonCompletions.userId, learnerId));
      expect(completions.map((completion) => completion.courseVersionId)).toEqual(
        expect.arrayContaining([first.versionId, second.versionId]),
      );

      const state = await getCoursePublicationState(database, courseId);
      expect(state?.version).toBe(2);
    } finally {
      await cleanupCourse(pool, courseId);
    }
  });

  it("rejects a slug used by another course", async () => {
    const userId = await insertUser(pool);
    const slug = `cours-conflit-${randomUUID().slice(0, 8)}`;
    const firstCourseId = await createCourseDraft(database, {
      userId,
      authorName: "Studio Author",
      metadata: uniqueMetadata(slug),
    });
    const secondCourseId = await createCourseDraft(database, {
      userId,
      authorName: "Studio Author",
      metadata: { ...uniqueMetadata(slug), title: "Autre cours" },
    });

    try {
      const first = await publishCourseDraft(database, {
        userId,
        courseId: firstCourseId,
        expectedRevision: 0,
        canPublish: true,
      });
      expect(first.ok).toBe(true);

      const second = await publishCourseDraft(database, {
        userId,
        courseId: secondCourseId,
        expectedRevision: 0,
        canPublish: true,
      });
      expect(second).toMatchObject({ ok: false, error: "slug_taken" });
    } finally {
      await cleanupCourse(pool, firstCourseId);
      await cleanupCourse(pool, secondCourseId);
    }
  });

  it("forbids publishing without the creator capability", async () => {
    const userId = await insertUser(pool);
    const courseId = await createCourseDraft(database, {
      userId,
      authorName: "Studio Author",
      metadata: uniqueMetadata(`cours-non-verifie-${randomUUID().slice(0, 8)}`),
    });

    try {
      const result = await publishCourseDraft(database, {
        userId,
        courseId,
        expectedRevision: 0,
        canPublish: false,
      });
      expect(result).toMatchObject({ ok: false, error: "forbidden" });

      const course = await database
        .select({ status: courses.status })
        .from(courses)
        .where(eq(courses.id, courseId));
      expect(course[0]?.status).toBe("draft");
    } finally {
      await cleanupCourse(pool, courseId);
    }
  });
});
