import { COURSE_CATEGORIES, type CourseLevel } from "@/domain/content/common";
import type { CourseDraft } from "@/domain/content/course";

export type MetadataFormValues = {
  title: string;
  slug: string;
  description: string;
  level: CourseLevel;
  categoryIds: string[];
  objectivesText: string;
  prerequisitesText: string;
  estimatedMinutes: string;
};

export const emptyMetadataValues: MetadataFormValues = {
  title: "",
  slug: "",
  description: "",
  level: "debutant",
  categoryIds: [],
  objectivesText: "",
  prerequisitesText: "",
  estimatedMinutes: "60",
};

export function splitLines(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function metadataValuesFromDocument(document: CourseDraft): MetadataFormValues {
  return {
    title: document.title,
    slug: document.slug,
    description: document.description,
    level: document.level,
    categoryIds: document.categoryIds,
    objectivesText: document.objectives.join("\n"),
    prerequisitesText: document.prerequisites.join("\n"),
    estimatedMinutes: String(document.estimatedMinutes),
  };
}

export function applyMetadataValues(
  document: CourseDraft,
  values: MetadataFormValues,
): CourseDraft {
  return {
    ...document,
    title: values.title,
    slug: values.slug,
    description: values.description,
    level: values.level,
    categoryIds: values.categoryIds.filter((id) =>
      (COURSE_CATEGORIES as readonly string[]).includes(id),
    ) as CourseDraft["categoryIds"],
    objectives: splitLines(values.objectivesText),
    prerequisites: splitLines(values.prerequisitesText),
    estimatedMinutes: Number(values.estimatedMinutes) || 0,
  };
}
