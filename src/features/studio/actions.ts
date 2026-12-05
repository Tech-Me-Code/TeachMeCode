"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db/client";
import { requireUser } from "@/lib/session";
import { createCourseDraft, saveCourseDraft } from "./drafts";
import { canPublishCourse, courseMetadataSchema, metadataFromFormData } from "./metadata";
import { publishCourseDraft } from "./publish";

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

const publishCourseSchema = z.strictObject({
  courseId: z.uuid(),
  expectedRevision: z.number().int().min(0),
});

export async function publishCourseAction(input: unknown) {
  const session = await requireUser();
  const parsed = publishCourseSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false as const,
      error: "invalid_input" as const,
      message: "La demande de publication est invalide.",
    };
  }

  const result = await publishCourseDraft(db, {
    userId: session.user.id,
    courseId: parsed.data.courseId,
    expectedRevision: parsed.data.expectedRevision,
    canPublish: canPublishCourse({
      role: session.user.role,
      creatorVerifiedAt: session.user.creatorVerifiedAt,
    }),
  });

  if (result.ok) {
    revalidatePath("/studio");
    revalidatePath(`/studio/cours/${parsed.data.courseId}`);
    revalidatePath(`/studio/cours/${parsed.data.courseId}/apercu`);
    revalidatePath("/cours");
    revalidatePath("/cours/[slug]", "layout");
  }

  return result;
}
