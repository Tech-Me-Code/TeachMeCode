import { randomUUID } from "node:crypto";
import { z } from "zod";
import { categoryIdSchema, courseLevelSchema, type Attribution } from "@/domain/content/common";
import type { CourseDraft } from "@/domain/content/course";

export const courseMetadataSchema = z.strictObject({
  title: z.string().trim().min(1).max(160),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Le slug doit être en minuscules, chiffres et tirets."),
  description: z.string().trim().min(1).max(4000),
  level: courseLevelSchema,
  categoryIds: z.array(categoryIdSchema).max(10).default([]),
  objectives: z
    .array(z.string().trim().min(1).max(300))
    .min(1, "Ajoute au moins un objectif.")
    .max(20),
  prerequisites: z.array(z.string().trim().min(1).max(300)).max(20).default([]),
  estimatedMinutes: z.coerce.number().int().min(5).max(6000),
});

export type CourseMetadata = z.infer<typeof courseMetadataSchema>;

export function canPublishCourse(user: {
  role?: string | null;
  creatorVerifiedAt?: Date | null;
}): boolean {
  return user.role === "admin" || user.role === "moderator" || Boolean(user.creatorVerifiedAt);
}

export function temporaryCourseSlug(): string {
  return `brouillon-${randomUUID().slice(0, 8)}`;
}

export function buildStarterCourse(metadata: CourseMetadata, authorName: string): CourseDraft {
  const attribution: Attribution = { authorName };
  const moduleId = `module-${randomUUID()}`;
  const lessonId = `lecon-${randomUUID()}`;

  return {
    schemaVersion: 1,
    title: metadata.title,
    slug: metadata.slug,
    description: metadata.description,
    languageId: "java",
    level: metadata.level,
    categoryIds: metadata.categoryIds,
    technologyIds: ["java"],
    objectives: metadata.objectives,
    prerequisites: metadata.prerequisites,
    estimatedMinutes: metadata.estimatedMinutes,
    license: "CC-BY-SA-4.0",
    attribution,
    modules: [
      {
        id: moduleId,
        title: "Module 1",
        description: "Premier module du cours.",
        lessons: [
          {
            id: lessonId,
            title: "Première leçon",
            objectives: ["Décrire l’objectif de cette leçon."],
            blocks: [
              {
                id: `bloc-${randomUUID()}`,
                type: "paragraph",
                content: [
                  {
                    type: "text",
                    text: "Commence à écrire cette leçon dans l’éditeur.",
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  };
}

export function parseLineList(value: FormDataEntryValue | null): string[] {
  if (typeof value !== "string") {
    return [];
  }

  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function metadataFromFormData(formData: FormData): unknown {
  const categoryIds = formData
    .getAll("categoryIds")
    .filter((value): value is string => typeof value === "string");

  return {
    title: formData.get("title"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    level: formData.get("level"),
    categoryIds,
    objectives: parseLineList(formData.get("objectives")),
    prerequisites: parseLineList(formData.get("prerequisites")),
    estimatedMinutes: formData.get("estimatedMinutes"),
  };
}
