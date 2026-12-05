import { randomUUID } from "node:crypto";
import { and, eq } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schema from "@/db/schema";
import { exerciseDrafts, exercises, exerciseVersions } from "@/db/schema";
import {
  createEmptyExerciseDraft,
  exerciseDraftSchema,
  type ExerciseDraft,
} from "@/domain/exercises/draft";
import type { ExerciseType } from "@/domain/exercises/schema";

export type ExerciseStudioDatabase = NodePgDatabase<typeof schema>;

export type StudioExerciseSummary = {
  id: string;
  key: string;
  title: string | null;
  type: string;
  status: string;
  revision: number | null;
  updatedAt: Date;
  hasDraft: boolean;
  publishedVersion: number | null;
};

export type OwnedExerciseDraft = {
  exercise: {
    id: string;
    key: string;
    authorName: string;
    status: string;
    currentPublishedVersionId: string | null;
    publishedVersion: number | null;
    updatedAt: Date;
  };
  draft: {
    document: ExerciseDraft;
    revision: number;
    basedOnVersionId: string | null;
    updatedAt: Date;
  };
};

export async function listOwnedExercises(
  database: ExerciseStudioDatabase,
  userId: string,
): Promise<StudioExerciseSummary[]> {
  const rows = await database
    .select({
      id: exercises.id,
      key: exercises.key,
      status: exercises.status,
      updatedAt: exercises.updatedAt,
      currentPublishedVersionId: exercises.currentPublishedVersionId,
      draftDocument: exerciseDrafts.document,
      draftRevision: exerciseDrafts.revision,
      draftUpdatedAt: exerciseDrafts.updatedAt,
      publishedTitle: exerciseVersions.title,
      publishedType: exerciseVersions.type,
      publishedVersion: exerciseVersions.version,
    })
    .from(exercises)
    .leftJoin(exerciseDrafts, eq(exerciseDrafts.exerciseId, exercises.id))
    .leftJoin(exerciseVersions, eq(exercises.currentPublishedVersionId, exerciseVersions.id))
    .where(eq(exercises.authorId, userId));

  return rows
    .map((row) => {
      const parsed = exerciseDraftSchema.safeParse(row.draftDocument);

      return {
        id: row.id,
        key: row.key,
        title: parsed.success ? parsed.data.title : (row.publishedTitle ?? null),
        type: parsed.success ? parsed.data.type : (row.publishedType ?? "quiz"),
        status: row.status,
        revision: row.draftRevision ?? null,
        updatedAt: row.draftUpdatedAt ?? row.updatedAt,
        hasDraft: Boolean(row.draftDocument),
        publishedVersion: row.publishedVersion ?? null,
      };
    })
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
}

export async function getOwnedExerciseDraft(
  database: ExerciseStudioDatabase,
  userId: string,
  exerciseId: string,
): Promise<OwnedExerciseDraft | null> {
  const rows = await database
    .select({
      exercise: {
        id: exercises.id,
        key: exercises.key,
        authorName: exercises.authorName,
        status: exercises.status,
        currentPublishedVersionId: exercises.currentPublishedVersionId,
        publishedVersion: exerciseVersions.version,
        updatedAt: exercises.updatedAt,
      },
      draft: {
        document: exerciseDrafts.document,
        revision: exerciseDrafts.revision,
        basedOnVersionId: exerciseDrafts.basedOnVersionId,
        updatedAt: exerciseDrafts.updatedAt,
      },
    })
    .from(exercises)
    .innerJoin(exerciseDrafts, eq(exerciseDrafts.exerciseId, exercises.id))
    .leftJoin(exerciseVersions, eq(exercises.currentPublishedVersionId, exerciseVersions.id))
    .where(and(eq(exercises.id, exerciseId), eq(exercises.authorId, userId)))
    .limit(1);

  const row = rows[0];
  if (!row) {
    return null;
  }

  const parsed = exerciseDraftSchema.safeParse(row.draft.document);
  if (!parsed.success) {
    return null;
  }

  return {
    exercise: row.exercise,
    draft: {
      ...row.draft,
      document: parsed.data,
    },
  };
}

export async function createExerciseDraft(
  database: ExerciseStudioDatabase,
  options: {
    userId: string;
    authorName: string;
    type: ExerciseType;
  },
): Promise<string> {
  const exerciseId = randomUUID();
  const key = `exo-${randomUUID()}`;
  const document = createEmptyExerciseDraft(options.type);

  return database.transaction(async (tx) => {
    await tx.insert(exercises).values({
      id: exerciseId,
      key,
      authorId: options.userId,
      authorName: options.authorName,
      status: "draft",
    });

    await tx.insert(exerciseDrafts).values({
      exerciseId,
      document,
      revision: 0,
      updatedBy: options.userId,
    });

    return exerciseId;
  });
}

export type SaveExerciseDraftResult =
  | { ok: true; revision: number }
  | {
      ok: false;
      error: "not_found" | "conflict" | "invalid_document" | "type_locked";
      message: string;
      issues?: string[];
    };

export async function saveExerciseDraft(
  database: ExerciseStudioDatabase,
  options: {
    userId: string;
    exerciseId: string;
    document: unknown;
    expectedRevision: number;
  },
): Promise<SaveExerciseDraftResult> {
  const parsed = exerciseDraftSchema.safeParse(options.document);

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
        revision: exerciseDrafts.revision,
        currentDocument: exerciseDrafts.document,
      })
      .from(exerciseDrafts)
      .innerJoin(exercises, eq(exerciseDrafts.exerciseId, exercises.id))
      .where(
        and(
          eq(exerciseDrafts.exerciseId, options.exerciseId),
          eq(exercises.authorId, options.userId),
        ),
      )
      .for("update")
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

    const current = exerciseDraftSchema.safeParse(row.currentDocument);
    if (!current.success) {
      return {
        ok: false as const,
        error: "invalid_document" as const,
        message: "Le brouillon stocké est invalide.",
      };
    }

    if (current.data.type !== parsed.data.type) {
      return {
        ok: false as const,
        error: "type_locked" as const,
        message: "Le type d’un exercice ne peut plus changer après sa création.",
      };
    }

    const updated = await tx
      .update(exerciseDrafts)
      .set({
        document: parsed.data,
        revision: options.expectedRevision + 1,
        updatedBy: options.userId,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(exerciseDrafts.exerciseId, options.exerciseId),
          eq(exerciseDrafts.revision, options.expectedRevision),
        ),
      )
      .returning({ revision: exerciseDrafts.revision });

    const revision = updated[0]?.revision;

    if (revision === undefined) {
      return {
        ok: false as const,
        error: "conflict" as const,
        message: "Le brouillon a été modifié entre-temps. Recharge la page.",
      };
    }

    await tx
      .update(exercises)
      .set({ updatedAt: new Date() })
      .where(eq(exercises.id, options.exerciseId));

    return { ok: true as const, revision };
  });
}
