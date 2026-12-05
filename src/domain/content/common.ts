import { z } from "zod";
import { CONTENT_LIMITS } from "./limits";

/**
 * Identifiant stable d'un module, d'une leçon ou d'une clé de contenu.
 * Le format slug garantit des URLs lisibles et des références stables.
 */
export const contentKeySchema = z
  .string()
  .min(1)
  .max(CONTENT_LIMITS.slugMaxLength)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "L'identifiant doit être un slug en minuscules, chiffres et tirets.",
  );

export const slugSchema = contentKeySchema;

export const optionIdSchema = z
  .string()
  .min(1)
  .max(CONTENT_LIMITS.optionIdMaxLength)
  .regex(/^[a-z0-9][a-z0-9-]*$/, "L'identifiant d'option doit être un slug.");

export const licenseSchema = z.literal("CC-BY-SA-4.0");

export function isSafeHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export const attributionSchema = z.strictObject({
  authorName: z.string().min(1).max(120),
  authorUrl: z
    .string()
    .max(CONTENT_LIMITS.linkMaxLength)
    .refine(isSafeHttpUrl, "L'URL d'attribution doit être en http ou https.")
    .optional(),
  sourceUrl: z
    .string()
    .max(CONTENT_LIMITS.linkMaxLength)
    .refine(isSafeHttpUrl, "L'URL de source doit être en http ou https.")
    .optional(),
  note: z.string().max(500).optional(),
});

export type Attribution = z.infer<typeof attributionSchema>;

export const courseLevelSchema = z.enum(["debutant", "intermediaire", "avance"]);

export type CourseLevel = z.infer<typeof courseLevelSchema>;

export const COURSE_LEVELS = ["debutant", "intermediaire", "avance"] as const;

export const COURSE_CATEGORIES = [
  "bases",
  "conditions",
  "boucles",
  "tableaux",
  "methodes",
  "algorithmes",
] as const;

export const categoryIdSchema = z.enum(COURSE_CATEGORIES);

export type CourseCategory = z.infer<typeof categoryIdSchema>;

export const TECHNOLOGY_IDS = ["java"] as const;

export const technologyIdSchema = z.enum(TECHNOLOGY_IDS);

export type TechnologyId = z.infer<typeof technologyIdSchema>;
