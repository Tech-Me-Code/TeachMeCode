"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db/client";
import { exerciseTypeSchema } from "@/domain/exercises/schema";
import { requireUser } from "@/lib/session";
import { createExerciseDraft, saveExerciseDraft } from "./exercise-drafts";

export type ExerciseFormState = {
  status: "idle" | "error";
  message?: string;
};

export async function createExerciseAction(
  _previousState: ExerciseFormState,
  formData: FormData,
): Promise<ExerciseFormState> {
  const session = await requireUser();
  const parsed = exerciseTypeSchema.safeParse(formData.get("type"));

  if (!parsed.success) {
    return {
      status: "error",
      message: "Choisis un type d’exercice valide.",
    };
  }

  const exerciseId = await createExerciseDraft(db, {
    userId: session.user.id,
    authorName: session.user.name ?? "Auteur",
    type: parsed.data,
  });

  revalidatePath("/studio");
  revalidatePath("/studio/exercices");
  redirect(`/studio/exercices/${exerciseId}`);
}

const saveExerciseSchema = z.strictObject({
  exerciseId: z.uuid(),
  expectedRevision: z.number().int().min(0),
  document: z.unknown(),
});

export async function saveExerciseDraftAction(input: unknown) {
  const session = await requireUser();
  const parsed = saveExerciseSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false as const,
      error: "invalid_input" as const,
      message: "Le brouillon envoyé est invalide.",
    };
  }

  const result = await saveExerciseDraft(db, {
    userId: session.user.id,
    exerciseId: parsed.data.exerciseId,
    document: parsed.data.document,
    expectedRevision: parsed.data.expectedRevision,
  });

  if (result.ok) {
    revalidatePath("/studio");
    revalidatePath("/studio/exercices");
    revalidatePath(`/studio/exercices/${parsed.data.exerciseId}`);
    revalidatePath(`/studio/exercices/${parsed.data.exerciseId}/apercu`);
  }

  return result;
}
