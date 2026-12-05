import { randomUUID } from "node:crypto";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as schema from "@/db/schema";
import {
  createCourseDraft,
  getOwnedDraft,
  listOwnedCourses,
  saveCourseDraft,
  type StudioDatabase,
} from "./drafts";
import type { CourseMetadata } from "./metadata";

const connectionString = process.env.TEST_DATABASE_URL;
const describeDb = connectionString ? describe : describe.skip;

const metadata: CourseMetadata = {
  title: "Cours studio",
  slug: "cours-studio",
  description: "Un cours créé depuis le studio.",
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

describeDb("studio drafts", () => {
  let pool: Pool;
  let database: StudioDatabase;

  beforeAll(() => {
    pool = new Pool({ connectionString });
    database = drizzle(pool, { schema }) as StudioDatabase;
  });

  afterAll(async () => {
    await pool.end();
  });

  it("creates, lists and reads an owned draft", async () => {
    const userId = await insertUser(pool);
    const courseId = await createCourseDraft(database, {
      userId,
      authorName: "Studio Author",
      metadata,
    });

    try {
      const owned = await getOwnedDraft(database, userId, courseId);
      expect(owned?.draft.document.title).toBe(metadata.title);
      expect(owned?.course.status).toBe("draft");
      expect(owned?.draft.revision).toBe(0);

      const list = await listOwnedCourses(database, userId);
      expect(list.some((course) => course.id === courseId)).toBe(true);
    } finally {
      await pool.query("delete from courses where id = $1", [courseId]);
    }
  });

  it("saves a draft with optimistic revision and rejects stale writes", async () => {
    const userId = await insertUser(pool);
    const courseId = await createCourseDraft(database, {
      userId,
      authorName: "Studio Author",
      metadata,
    });

    try {
      const owned = await getOwnedDraft(database, userId, courseId);
      if (!owned) throw new Error("Draft missing");

      const document = {
        ...owned.draft.document,
        title: "Titre modifié",
      };

      const first = await saveCourseDraft(database, {
        userId,
        courseId,
        document,
        expectedRevision: 0,
      });
      expect(first).toEqual({ ok: true, revision: 1 });

      const stale = await saveCourseDraft(database, {
        userId,
        courseId,
        document: { ...document, title: "Autre titre" },
        expectedRevision: 0,
      });
      expect(stale.ok).toBe(false);
      if (!stale.ok) {
        expect(stale.error).toBe("conflict");
      }

      const refreshed = await getOwnedDraft(database, userId, courseId);
      expect(refreshed?.draft.document.title).toBe("Titre modifié");
      expect(refreshed?.draft.revision).toBe(1);
    } finally {
      await pool.query("delete from courses where id = $1", [courseId]);
    }
  });

  it("hides a draft from another user", async () => {
    const ownerId = await insertUser(pool);
    const otherId = await insertUser(pool);
    const courseId = await createCourseDraft(database, {
      userId: ownerId,
      authorName: "Studio Author",
      metadata,
    });

    try {
      expect(await getOwnedDraft(database, otherId, courseId)).toBeNull();
    } finally {
      await pool.query("delete from courses where id = $1", [courseId]);
    }
  });
});
