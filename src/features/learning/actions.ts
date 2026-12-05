"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db/client";
import { contentKeySchema } from "@/domain/content/common";
import { exerciseAnswerSchema } from "@/domain/exercises/answers";
import { getSession } from "@/lib/session";
import { recordExerciseAttempt } from "./attempts";

const submitAttemptSchema = z.strictObject({
  exerciseVersionId: z.uuid(),
  courseVersionId: z.uuid(),
  lessonId: contentKeySchema,
  answer: exerciseAnswerSchema,
  hintsUsed: z.array(z.number().int().min(1).max(8)).max(8).default([]),
  solutionViewed: z.boolean().default(false),
});

/**
 * Server Action de soumission d'une tentative.
 * Aucun booléen de réussite n'est accepté depuis le client.
 */
export async function submitAttemptAction(input: unknown) {
  const session = await getSession();

  if (!session) {
    redirect("/connexion");
  }

  const parsed = submitAttemptSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false as const,
      error: "invalid_input" as const,
      message: "La réponse envoyée est invalide.",
    };
  }

  const result = await recordExerciseAttempt({
    database: db,
    userId: session.user.id,
    input: parsed.data,
  });

  if (result.ok && result.recorded) {
    revalidatePath("/tableau-de-bord");
  }

  return result;
}
