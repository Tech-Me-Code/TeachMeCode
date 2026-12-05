import { z } from "zod";
import {
  COURSE_CATEGORIES,
  COURSE_LEVELS,
  type CourseCategory,
  type CourseLevel,
} from "@/domain/content/common";
import { LANGUAGES } from "@/domain/languages/registry";
import type { CatalogDuration, CatalogFilters } from "./queries";

const languageIds = LANGUAGES.map((language) => language.id) as [string, ...string[]];

const searchParamsSchema = z.object({
  q: z.string().max(100).optional().catch(undefined),
  langage: z.enum(languageIds).optional().catch(undefined),
  niveau: z.enum(COURSE_LEVELS).optional().catch(undefined),
  categorie: z.enum(COURSE_CATEGORIES).optional().catch(undefined),
  duree: z.enum(["court", "moyen", "long"]).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(1000).optional().catch(undefined),
});

export type CatalogSearchParams = {
  q?: string;
  langage?: string;
  niveau?: CourseLevel;
  categorie?: CourseCategory;
  duree?: CatalogDuration;
  page?: number;
};

export function parseCatalogSearchParams(
  input: Record<string, string | string[] | undefined>,
): CatalogSearchParams {
  const normalized: Record<string, string | undefined> = {};

  for (const key of ["q", "langage", "niveau", "categorie", "duree", "page"]) {
    const value = input[key];
    normalized[key] = Array.isArray(value) ? value[0] : value;
  }

  const parsed = searchParamsSchema.safeParse(normalized);
  if (!parsed.success) {
    return {};
  }

  return {
    q: parsed.data.q?.trim() || undefined,
    langage: parsed.data.langage,
    niveau: parsed.data.niveau,
    categorie: parsed.data.categorie,
    duree: parsed.data.duree,
    page: parsed.data.page,
  };
}

export function toCatalogFilters(params: CatalogSearchParams): CatalogFilters {
  return {
    q: params.q,
    language: params.langage,
    level: params.niveau,
    category: params.categorie,
    duration: params.duree,
    page: params.page,
  };
}

export function hasActiveCatalogFilters(params: CatalogSearchParams): boolean {
  return Boolean(params.q || params.langage || params.niveau || params.categorie || params.duree);
}

type CatalogHrefOverrides = Partial<CatalogSearchParams>;

/**
 * Construit une URL de catalogue en conservant les filtres actifs.
 */
export function buildCatalogHref(
  params: CatalogSearchParams,
  overrides: CatalogHrefOverrides = {},
): string {
  const next = { ...params, ...overrides };
  const search = new URLSearchParams();

  if (next.q) search.set("q", next.q);
  if (next.langage) search.set("langage", next.langage);
  if (next.niveau) search.set("niveau", next.niveau);
  if (next.categorie) search.set("categorie", next.categorie);
  if (next.duree) search.set("duree", next.duree);
  if (next.page && next.page > 1) search.set("page", String(next.page));

  const query = search.toString();
  return query ? `/cours?${query}` : "/cours";
}
