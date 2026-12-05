import { z } from "zod";
import { languageIdSchema } from "@/domain/languages/registry";
import {
  attributionSchema,
  categoryIdSchema,
  contentKeySchema,
  courseLevelSchema,
  licenseSchema,
  slugSchema,
  technologyIdSchema,
} from "./common";
import { blockSchema, blocksByteSize, type LessonBlock } from "./blocks";
import { CONTENT_LIMITS } from "./limits";

function collectBlockIds(blocks: readonly LessonBlock[], ids: string[] = []): string[] {
  for (const block of blocks) {
    ids.push(block.id);

    if ("children" in block && block.children) {
      collectBlockIds(block.children, ids);
    }
  }

  return ids;
}

function duplicateValues(values: readonly string[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();

  for (const value of values) {
    if (seen.has(value)) {
      duplicates.add(value);
    }
    seen.add(value);
  }

  return [...duplicates];
}

export const lessonDraftSchema = z
  .strictObject({
    id: contentKeySchema,
    title: z.string().min(1).max(CONTENT_LIMITS.titleMaxLength),
    objectives: z
      .array(z.string().min(1).max(CONTENT_LIMITS.objectiveMaxLength))
      .max(10)
      .default([]),
    blocks: z.array(blockSchema).min(1).max(CONTENT_LIMITS.blocksPerLessonMax),
  })
  .superRefine((lesson, ctx) => {
    const duplicates = duplicateValues(collectBlockIds(lesson.blocks));

    for (const duplicate of duplicates) {
      ctx.addIssue({
        code: "custom",
        message: `Identifiant de bloc dupliqué dans la leçon : ${duplicate}`,
        path: ["blocks"],
      });
    }

    if (blocksByteSize(lesson.blocks) > CONTENT_LIMITS.lessonDocumentBytesMax) {
      ctx.addIssue({
        code: "custom",
        message: `Le document de la leçon dépasse ${CONTENT_LIMITS.lessonDocumentBytesMax} octets.`,
        path: ["blocks"],
      });
    }
  });

export type LessonDraft = z.infer<typeof lessonDraftSchema>;

export const moduleDraftSchema = z.strictObject({
  id: contentKeySchema,
  title: z.string().min(1).max(CONTENT_LIMITS.titleMaxLength),
  description: z.string().max(CONTENT_LIMITS.descriptionMaxLength).optional(),
  lessons: z.array(lessonDraftSchema).min(1).max(CONTENT_LIMITS.lessonsPerModuleMax),
});

export type ModuleDraft = z.infer<typeof moduleDraftSchema>;

export const courseDraftSchema = z
  .strictObject({
    schemaVersion: z.literal(1),
    title: z.string().min(1).max(CONTENT_LIMITS.titleMaxLength),
    slug: slugSchema,
    description: z.string().min(1).max(CONTENT_LIMITS.descriptionMaxLength),
    languageId: languageIdSchema,
    level: courseLevelSchema,
    categoryIds: z.array(categoryIdSchema).max(10).default([]),
    technologyIds: z.array(technologyIdSchema).max(10).default([]),
    objectives: z
      .array(z.string().min(1).max(CONTENT_LIMITS.objectiveMaxLength))
      .min(1)
      .max(CONTENT_LIMITS.objectivesMax),
    prerequisites: z
      .array(z.string().min(1).max(CONTENT_LIMITS.objectiveMaxLength))
      .max(CONTENT_LIMITS.prerequisitesMax)
      .default([]),
    estimatedMinutes: z
      .number()
      .int()
      .min(CONTENT_LIMITS.estimatedMinutesMin)
      .max(CONTENT_LIMITS.estimatedMinutesMax),
    license: licenseSchema,
    attribution: attributionSchema,
    modules: z.array(moduleDraftSchema).min(1).max(CONTENT_LIMITS.modulesMax),
  })
  .superRefine((course, ctx) => {
    const moduleDuplicates = duplicateValues(course.modules.map((module) => module.id));

    for (const duplicate of moduleDuplicates) {
      ctx.addIssue({
        code: "custom",
        message: `Identifiant de module dupliqué : ${duplicate}`,
        path: ["modules"],
      });
    }

    const lessonIds = course.modules.flatMap((module) => module.lessons.map((lesson) => lesson.id));
    const lessonDuplicates = duplicateValues(lessonIds);

    for (const duplicate of lessonDuplicates) {
      ctx.addIssue({
        code: "custom",
        message: `Identifiant de leçon dupliqué entre modules : ${duplicate}`,
        path: ["modules"],
      });
    }

    if (course.technologyIds.includes("java") && course.languageId !== "java") {
      ctx.addIssue({
        code: "custom",
        message: "La technologie java doit correspondre au langage java.",
        path: ["technologyIds"],
      });
    }
  });

export type CourseDraft = z.infer<typeof courseDraftSchema>;

/**
 * Valide un document de cours et retourne un résultat discriminé.
 * Les erreurs restent lisibles pour le studio et les scripts de contenu.
 */
export function parseCourseDraft(input: unknown) {
  return courseDraftSchema.safeParse(input);
}

/**
 * Extrait tous les identifiants de leçons d'un cours, dans l'ordre.
 */
export function courseLessonIds(course: CourseDraft): string[] {
  return course.modules.flatMap((module) => module.lessons.map((lesson) => lesson.id));
}
