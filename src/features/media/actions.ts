"use server";

import { z } from "zod";
import { db } from "@/db/client";
import { canPublishCourse } from "@/features/studio/metadata";
import { requireUser } from "@/lib/session";
import { uploadMedia } from "./upload";

const altSchema = z.string().trim().min(1).max(300);

export async function uploadMediaAction(formData: FormData) {
  const session = await requireUser();

  if (
    !canPublishCourse({
      role: session.user.role,
      creatorVerifiedAt: session.user.creatorVerifiedAt,
    })
  ) {
    return {
      ok: false as const,
      error: "forbidden" as const,
      message: "Ton compte doit être vérifié pour importer une image.",
    };
  }

  const file = formData.get("file");
  const parsedAlt = altSchema.safeParse(formData.get("alt"));

  if (!(file instanceof File)) {
    return {
      ok: false as const,
      error: "invalid_file" as const,
      message: "Aucun fichier reçu.",
    };
  }

  if (!parsedAlt.success) {
    return {
      ok: false as const,
      error: "invalid_alt" as const,
      message: "Ajoute un texte alternatif avant d’importer l’image.",
    };
  }

  return uploadMedia(db, {
    userId: session.user.id,
    file,
    alt: parsedAlt.data,
  });
}
