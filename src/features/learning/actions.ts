"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db/client";
import { courseVersions } from "@/db/schema";
import { contentKeySchema } from "@/domain/content/common";
import { moduleDraftSchema } from "@/domain/content/course";
import { exerciseAnswerSchema } from "@/domain/exercises/answers";
import { getSession } from "@/lib/session";
import {
  completeLesson,
  enrollInCourse,
  getCourseProgress,
  recordExerciseAttempt,
} from "./attempts";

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

const startCourseSchema = z.strictObject({
  courseId: z.uuid(),
  slug: contentKeySchema,
});

/**
 * Inscrit l'apprenant au cours courant puis l'envoie sur la première leçon
 * non terminée. Le formulaire n'est affiché qu'aux utilisateurs connectés.
 */
export async function startCourseAction(formData: FormData) {
  const parsed = startCourseSchema.safeParse({
    courseId: formData.get("courseId"),
    slug: formData.get("slug"),
  });

  if (!parsed.success) {
    redirect("/cours");
  }

  const session = await getSession();

  if (!session) {
    redirect(`/connexion?redirect=${encodeURIComponent(`/cours/${parsed.data.slug}`)}`);
  }

  const enrolled = await enrollInCourse({
    database: db,
    userId: session.user.id,
    courseId: parsed.data.courseId,
  });

  if (!enrolled.ok) {
    redirect(`/cours/${parsed.data.slug}`);
  }

  const rows = await db
    .select({ modules: courseVersions.modules })
    .from(courseVersions)
    .where(eq(courseVersions.id, enrolled.courseVersionId))
    .limit(1);

  const parsedModules = rows[0] ? moduleDraftSchema.array().safeParse(rows[0].modules) : null;

  if (!parsedModules?.success) {
    redirect(`/cours/${parsed.data.slug}`);
  }

  const progress = await getCourseProgress({
    database: db,
    userId: session.user.id,
    courseVersionId: enrolled.courseVersionId,
    modules: parsedModules.data,
  });

  const nextLessonId = progress.nextLessonId ?? parsedModules.data[0]?.lessons[0]?.id;

  revalidatePath("/tableau-de-bord");

  if (!nextLessonId) {
    redirect(`/cours/${parsed.data.slug}`);
  }

  redirect(`/cours/${parsed.data.slug}/lecons/${nextLessonId}`);
}

const completeLessonSchema = z.strictObject({
  courseVersionId: z.uuid(),
  lessonId: contentKeySchema,
});

export async function completeLessonAction(input: unknown) {
  const session = await getSession();

  if (!session) {
    redirect("/connexion");
  }

  const parsed = completeLessonSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false as const,
      error: "invalid_input" as const,
      message: "La leçon envoyée est invalide.",
    };
  }

  const result = await completeLesson({
    database: db,
    userId: session.user.id,
    courseVersionId: parsed.data.courseVersionId,
    lessonId: parsed.data.lessonId,
  });

  if (result.ok) {
    revalidatePath("/tableau-de-bord");
  }

  return result;
}
