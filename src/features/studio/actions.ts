"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db/client";
import { requireUser } from "@/lib/session";
import { createCourseDraft, saveCourseDraft, updateCourseMetadata } from "./drafts";
import { courseMetadataSchema, metadataFromFormData } from "./metadata";

export type MetadataFormState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Record<string, string[]>;
  revision?: number;
};

export async function createCourseAction(
  _previousState: MetadataFormState,
  formData: FormData,
): Promise<MetadataFormState> {
  const session = await requireUser();
  const parsed = courseMetadataSchema.safeParse(metadataFromFormData(formData));

  if (!parsed.success) {
    return {
      status: "error",
      message: "Corrige les champs signalés.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const courseId = await createCourseDraft(db, {
    userId: session.user.id,
    authorName: session.user.name ?? "Auteur",
    metadata: parsed.data,
  });

  revalidatePath("/studio");
  redirect(`/studio/cours/${courseId}`);
}

const saveMetadataSchema = z.strictObject({
  courseId: z.uuid(),
  revision: z.coerce.number().int().min(0),
});

export async function saveMetadataAction(
  _previousState: MetadataFormState,
  formData: FormData,
): Promise<MetadataFormState> {
  const session = await requireUser();
  const parsedIdentity = saveMetadataSchema.safeParse({
    courseId: formData.get("courseId"),
    revision: formData.get("revision"),
  });

  if (!parsedIdentity.success) {
    return { status: "error", message: "Requête invalide." };
  }

  const parsedMetadata = courseMetadataSchema.safeParse(metadataFromFormData(formData));

  if (!parsedMetadata.success) {
    return {
      status: "error",
      message: "Corrige les champs signalés.",
      fieldErrors: parsedMetadata.error.flatten().fieldErrors,
    };
  }

  const result = await updateCourseMetadata(db, {
    userId: session.user.id,
    courseId: parsedIdentity.data.courseId,
    metadata: parsedMetadata.data,
    expectedRevision: parsedIdentity.data.revision,
  });

  if (!result.ok) {
    return { status: "error", message: result.message };
  }

  revalidatePath("/studio");
  revalidatePath(`/studio/cours/${parsedIdentity.data.courseId}`);

  return {
    status: "success",
    message: "Métadonnées enregistrées.",
    revision: result.revision,
  };
}

const saveDraftSchema = z.strictObject({
  courseId: z.uuid(),
  expectedRevision: z.number().int().min(0),
  document: z.unknown(),
});

export async function saveDraftDocumentAction(input: unknown) {
  const session = await requireUser();
  const parsed = saveDraftSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false as const,
      error: "invalid_input" as const,
      message: "Le brouillon envoyé est invalide.",
    };
  }

  const result = await saveCourseDraft(db, {
    userId: session.user.id,
    courseId: parsed.data.courseId,
    document: parsed.data.document,
    expectedRevision: parsed.data.expectedRevision,
  });

  if (result.ok) {
    revalidatePath(`/studio/cours/${parsed.data.courseId}`);
  }

  return result;
}
