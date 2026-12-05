import { randomUUID } from "node:crypto";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as schema from "@/db/schema";
import type { ExerciseDraft } from "@/domain/exercises/draft";
import {
  createExerciseDraft,
  getOwnedExerciseDraft,
  listOwnedExercises,
  saveExerciseDraft,
  type ExerciseStudioDatabase,
} from "./exercise-drafts";

const connectionString = process.env.TEST_DATABASE_URL;
const describeDb = connectionString ? describe : describe.skip;

async function insertUser(pool: Pool): Promise<string> {
  const userId = randomUUID();
  await pool.query('insert into "user" (id, name, email) values ($1, $2, $3)', [
    userId,
    "Exercise Author",
    `exercise-${userId}@example.org`,
  ]);
  return userId;
}

describeDb("studio exercise drafts", () => {
  let pool: Pool;
  let database: ExerciseStudioDatabase;

  beforeAll(() => {
    pool = new Pool({ connectionString });
    database = drizzle(pool, { schema }) as ExerciseStudioDatabase;
  });

  afterAll(async () => {
    await pool.end();
  });

  it("creates, lists and reads an owned exercise draft", async () => {
    const userId = await insertUser(pool);
    const exerciseId = await createExerciseDraft(database, {
      userId,
      authorName: "Exercise Author",
      type: "quiz",
    });

    try {
      const owned = await getOwnedExerciseDraft(database, userId, exerciseId);
      expect(owned?.draft.document.type).toBe("quiz");
      expect(owned?.draft.revision).toBe(0);
      expect(owned?.exercise.status).toBe("draft");

      const list = await listOwnedExercises(database, userId);
      expect(list.some((exercise) => exercise.id === exerciseId)).toBe(true);
    } finally {
      await pool.query("delete from exercises where id = $1", [exerciseId]);
    }
  });

  it("saves with optimistic revision and rejects stale writes", async () => {
    const userId = await insertUser(pool);
    const exerciseId = await createExerciseDraft(database, {
      userId,
      authorName: "Exercise Author",
      type: "predict",
    });

    try {
      const owned = await getOwnedExerciseDraft(database, userId, exerciseId);
      if (!owned) throw new Error("Draft missing");

      const document = {
        ...owned.draft.document,
        title: "Titre modifié",
      } as ExerciseDraft;

      const first = await saveExerciseDraft(database, {
        userId,
        exerciseId,
        document,
        expectedRevision: 0,
      });
      expect(first).toEqual({ ok: true, revision: 1 });

      const stale = await saveExerciseDraft(database, {
        userId,
        exerciseId,
        document: { ...document, title: "Autre titre" } as ExerciseDraft,
        expectedRevision: 0,
      });
      expect(stale).toMatchObject({ ok: false, error: "conflict" });

      const refreshed = await getOwnedExerciseDraft(database, userId, exerciseId);
      expect(refreshed?.draft.document.title).toBe("Titre modifié");
      expect(refreshed?.draft.revision).toBe(1);
    } finally {
      await pool.query("delete from exercises where id = $1", [exerciseId]);
    }
  });

  it("rejects a type change", async () => {
    const userId = await insertUser(pool);
    const exerciseId = await createExerciseDraft(database, {
      userId,
      authorName: "Exercise Author",
      type: "quiz",
    });

    try {
      const owned = await getOwnedExerciseDraft(database, userId, exerciseId);
      if (!owned || owned.draft.document.type !== "quiz") throw new Error("Draft missing");

      const otherType = {
        ...owned.draft.document,
        type: "predict",
        payload: { code: "", options: [] },
        solution: { correctOptionId: "", explanation: "" },
      } as ExerciseDraft;

      const result = await saveExerciseDraft(database, {
        userId,
        exerciseId,
        document: otherType,
        expectedRevision: 0,
      });

      expect(result).toMatchObject({ ok: false, error: "type_locked" });
    } finally {
      await pool.query("delete from exercises where id = $1", [exerciseId]);
    }
  });

  it("hides a draft from another user", async () => {
    const ownerId = await insertUser(pool);
    const otherId = await insertUser(pool);
    const exerciseId = await createExerciseDraft(database, {
      userId: ownerId,
      authorName: "Exercise Author",
      type: "fill",
    });

    try {
      expect(await getOwnedExerciseDraft(database, otherId, exerciseId)).toBeNull();
    } finally {
      await pool.query("delete from exercises where id = $1", [exerciseId]);
    }
  });
});
