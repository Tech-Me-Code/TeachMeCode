import { and, count, desc, eq, isNotNull, isNull, sql, type SQL } from "drizzle-orm";
import { db } from "@/db/client";
import { courseVersions, courses, exerciseVersions, exercises } from "@/db/schema";
import type { CourseCategory, CourseLevel } from "@/domain/content/common";

export const CATALOG_PAGE_SIZE = 9;
export const CATALOG_QUERY_MAX_LENGTH = 100;

export type CatalogDuration = "court" | "moyen" | "long";

export type CatalogFilters = {
  q?: string;
  language?: string;
  level?: CourseLevel;
  category?: CourseCategory;
  duration?: CatalogDuration;
  page?: number;
  pageSize?: number;
};

export type CatalogItem = {
  id: string;
  slug: string;
  title: string;
  description: string;
  languageId: string;
  level: CourseLevel;
  categoryIds: string[];
  technologyIds: string[];
  objectives: string[];
  estimatedMinutes: number;
  publishedAt: Date;
  authorName: string;
};

export type CatalogPage = {
  items: CatalogItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

function normalizedQuery(value: string | undefined): string | undefined {
  const trimmed = value?.trim();

  if (!trimmed) {
    return undefined;
  }

  return trimmed.slice(0, CATALOG_QUERY_MAX_LENGTH);
}

function durationCondition(duration: CatalogDuration | undefined): SQL | undefined {
  if (duration === "court") {
    return sql`${courseVersions.estimatedMinutes} < 30`;
  }

  if (duration === "moyen") {
    return sql`${courseVersions.estimatedMinutes} between 30 and 90`;
  }

  if (duration === "long") {
    return sql`${courseVersions.estimatedMinutes} > 90`;
  }

  return undefined;
}

function catalogConditions(filters: CatalogFilters): SQL[] {
  const conditions: SQL[] = [
    eq(courses.status, "published"),
    isNull(courses.hiddenAt),
    isNotNull(courses.currentPublishedVersionId),
  ];

  const q = normalizedQuery(filters.q);
  if (q) {
    conditions.push(sql`${courseVersions.searchVector} @@ plainto_tsquery('french', ${q})`);
  }

  if (filters.language) {
    conditions.push(eq(courseVersions.languageId, filters.language));
  }

  if (filters.level) {
    conditions.push(eq(courseVersions.level, filters.level));
  }

  if (filters.category) {
    conditions.push(sql`${courseVersions.categoryIds} @> ARRAY[${filters.category}]::text[]`);
  }

  const duration = durationCondition(filters.duration);
  if (duration) {
    conditions.push(duration);
  }

  return conditions;
}

function catalogOrder(filters: CatalogFilters) {
  const q = normalizedQuery(filters.q);

  if (q) {
    return [
      desc(sql`ts_rank(${courseVersions.searchVector}, plainto_tsquery('french', ${q}))`),
      desc(courseVersions.publishedAt),
    ];
  }

  return [desc(courseVersions.publishedAt)];
}

/**
 * Liste les cours publiés visibles publiquement.
 * La recherche utilise la configuration PostgreSQL `french` et `plainto_tsquery`,
 * qui neutralise les opérateurs tsquery fournis par l'utilisateur.
 */
export async function listPublishedCourses(filters: CatalogFilters = {}): Promise<CatalogPage> {
  const page = Math.max(1, Math.floor(filters.page ?? 1));
  const pageSize = Math.min(50, Math.max(1, Math.floor(filters.pageSize ?? CATALOG_PAGE_SIZE)));
  const conditions = catalogConditions(filters);
  const where = and(...conditions);

  const [rows, totalRows] = await Promise.all([
    db
      .select({
        id: courses.id,
        slug: courses.slug,
        title: courseVersions.title,
        description: courseVersions.description,
        languageId: courseVersions.languageId,
        level: courseVersions.level,
        categoryIds: courseVersions.categoryIds,
        technologyIds: courseVersions.technologyIds,
        objectives: courseVersions.objectives,
        estimatedMinutes: courseVersions.estimatedMinutes,
        publishedAt: courseVersions.publishedAt,
        authorName: courses.authorName,
      })
      .from(courses)
      .innerJoin(courseVersions, eq(courses.currentPublishedVersionId, courseVersions.id))
      .where(where)
      .orderBy(...catalogOrder(filters))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db
      .select({ value: count() })
      .from(courses)
      .innerJoin(courseVersions, eq(courses.currentPublishedVersionId, courseVersions.id))
      .where(where),
  ]);

  const total = totalRows[0]?.value ?? 0;

  return {
    items: rows.map((row) => ({
      ...row,
      categoryIds: row.categoryIds ?? [],
      technologyIds: row.technologyIds ?? [],
      objectives: row.objectives ?? [],
    })),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export type PublishedCourse = {
  course: {
    id: string;
    slug: string;
    authorName: string;
    status: string;
    currentPublishedVersionId: string;
  };
  version: {
    id: string;
    version: number;
    title: string;
    slug: string;
    description: string;
    languageId: string;
    level: CourseLevel;
    categoryIds: string[];
    technologyIds: string[];
    objectives: string[];
    prerequisites: string[];
    estimatedMinutes: number;
    license: string;
    attribution: unknown;
    modules: unknown;
    publishedAt: Date;
  };
};

export async function getPublishedCourseBySlug(slug: string): Promise<PublishedCourse | null> {
  const rows = await db
    .select({
      course: {
        id: courses.id,
        slug: courses.slug,
        authorName: courses.authorName,
        status: courses.status,
        currentPublishedVersionId: courses.currentPublishedVersionId,
      },
      version: {
        id: courseVersions.id,
        version: courseVersions.version,
        title: courseVersions.title,
        slug: courseVersions.slug,
        description: courseVersions.description,
        languageId: courseVersions.languageId,
        level: courseVersions.level,
        categoryIds: courseVersions.categoryIds,
        technologyIds: courseVersions.technologyIds,
        objectives: courseVersions.objectives,
        prerequisites: courseVersions.prerequisites,
        estimatedMinutes: courseVersions.estimatedMinutes,
        license: courseVersions.license,
        attribution: courseVersions.attribution,
        modules: courseVersions.modules,
        publishedAt: courseVersions.publishedAt,
      },
    })
    .from(courses)
    .innerJoin(courseVersions, eq(courses.currentPublishedVersionId, courseVersions.id))
    .where(and(eq(courses.slug, slug), eq(courses.status, "published"), isNull(courses.hiddenAt)))
    .limit(1);

  const row = rows[0];
  if (!row || !row.course.currentPublishedVersionId) {
    return null;
  }

  return {
    course: {
      ...row.course,
      currentPublishedVersionId: row.course.currentPublishedVersionId,
    },
    version: {
      ...row.version,
      categoryIds: row.version.categoryIds ?? [],
      technologyIds: row.version.technologyIds ?? [],
      objectives: row.version.objectives ?? [],
      prerequisites: row.version.prerequisites ?? [],
    },
  };
}

export async function getPublishedCourseSlugs(): Promise<string[]> {
  const rows = await db
    .select({ slug: courses.slug })
    .from(courses)
    .where(and(eq(courses.status, "published"), isNull(courses.hiddenAt)))
    .orderBy(courses.slug);

  return rows.map((row) => row.slug);
}

export type PublishedExerciseVersion = {
  id: string;
  key: string;
  version: number;
  type: string;
  title: string;
  prompt: string;
  difficulty: number;
  tags: string[];
  xp: number;
  license: string;
  attribution: unknown;
  payload: unknown;
  solution: unknown;
  hints: unknown;
  feedback: unknown;
};

export async function getPublishedExerciseVersionByKey(
  key: string,
): Promise<PublishedExerciseVersion | null> {
  const rows = await db
    .select({
      id: exerciseVersions.id,
      key: exercises.key,
      version: exerciseVersions.version,
      type: exerciseVersions.type,
      title: exerciseVersions.title,
      prompt: exerciseVersions.prompt,
      difficulty: exerciseVersions.difficulty,
      tags: exerciseVersions.tags,
      xp: exerciseVersions.xp,
      license: exerciseVersions.license,
      attribution: exerciseVersions.attribution,
      payload: exerciseVersions.payload,
      solution: exerciseVersions.solution,
      hints: exerciseVersions.hints,
      feedback: exerciseVersions.feedback,
    })
    .from(exercises)
    .innerJoin(exerciseVersions, eq(exercises.currentPublishedVersionId, exerciseVersions.id))
    .where(and(eq(exercises.key, key), eq(exercises.status, "published")))
    .limit(1);

  const row = rows[0];
  if (!row) {
    return null;
  }

  return {
    ...row,
    tags: row.tags ?? [],
  };
}
