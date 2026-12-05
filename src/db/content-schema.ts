import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  customType,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { Attribution, CourseLevel } from "@/domain/content/common";
import type { CourseDraft, ModuleDraft } from "@/domain/content/course";
import type { ExerciseType, Hint, ExerciseFeedback } from "@/domain/exercises/schema";
import { user } from "./auth-schema";

const tsvector = customType<{ data: string; driverData: string }>({
  dataType() {
    return "tsvector";
  },
});

const textArray = (name: string) =>
  text(name)
    .array()
    .notNull()
    .default(sql`'{}'::text[]`);

/**
 * Identités stables du contenu.
 *
 * Les versions publiées vivent dans des tables séparées et sont immuables.
 * Les pointeurs `current_published_version_id` sont ajoutés avec une
 * contrainte FK dans la migration SQL, car les deux tables se référencent.
 */
export const courses = pgTable(
  "courses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    authorId: text("author_id").references(() => user.id, { onDelete: "set null" }),
    authorName: text("author_name").notNull(),
    status: text("status").notNull().default("draft"),
    currentPublishedVersionId: uuid("current_published_version_id"),
    hiddenAt: timestamp("hidden_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("courses_slug_unique").on(table.slug),
    index("courses_status_idx").on(table.status),
    check(
      "courses_status_check",
      sql`${table.status} in ('draft','published','hidden','archived')`,
    ),
  ],
);

export const courseVersions = pgTable(
  "course_versions",
  {
    id: uuid("id").primaryKey(),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "restrict" }),
    version: integer("version").notNull(),
    title: text("title").notNull(),
    slug: text("slug").notNull(),
    description: text("description").notNull(),
    languageId: text("language_id").notNull(),
    level: text("level").$type<CourseLevel>().notNull(),
    categoryIds: textArray("category_ids"),
    technologyIds: textArray("technology_ids"),
    objectives: textArray("objectives"),
    prerequisites: textArray("prerequisites"),
    estimatedMinutes: integer("estimated_minutes").notNull(),
    license: text("license").notNull(),
    attribution: jsonb("attribution").$type<Attribution>().notNull(),
    modules: jsonb("modules").$type<ModuleDraft[]>().notNull(),
    contentHash: text("content_hash").notNull(),
    searchVector: tsvector("search_vector").generatedAlwaysAs(
      sql`to_tsvector('french'::regconfig, coalesce(title, '') || ' ' || coalesce(description, ''))`,
    ),
    publishedAt: timestamp("published_at", { withTimezone: true }).notNull().defaultNow(),
    createdBy: text("created_by").references(() => user.id, { onDelete: "set null" }),
  },
  (table) => [
    uniqueIndex("course_versions_course_version_unique").on(table.courseId, table.version),
    uniqueIndex("course_versions_course_hash_unique").on(table.courseId, table.contentHash),
    index("course_versions_search_idx").using("gin", table.searchVector),
    index("course_versions_language_level_idx").on(table.languageId, table.level),
    check("course_versions_version_check", sql`${table.version} >= 1`),
    check(
      "course_versions_level_check",
      sql`${table.level} in ('debutant','intermediaire','avance')`,
    ),
    check("course_versions_minutes_check", sql`${table.estimatedMinutes} > 0`),
  ],
);

export const exercises = pgTable(
  "exercises",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    key: text("key").notNull(),
    authorId: text("author_id").references(() => user.id, { onDelete: "set null" }),
    authorName: text("author_name").notNull(),
    status: text("status").notNull().default("draft"),
    currentPublishedVersionId: uuid("current_published_version_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("exercises_key_unique").on(table.key),
    index("exercises_status_idx").on(table.status),
    check(
      "exercises_status_check",
      sql`${table.status} in ('draft','published','hidden','archived')`,
    ),
  ],
);

export const exerciseVersions = pgTable(
  "exercise_versions",
  {
    id: uuid("id").primaryKey(),
    exerciseId: uuid("exercise_id")
      .notNull()
      .references(() => exercises.id, { onDelete: "restrict" }),
    version: integer("version").notNull(),
    type: text("type").$type<ExerciseType>().notNull(),
    languageId: text("language_id").notNull(),
    title: text("title").notNull(),
    prompt: text("prompt").notNull(),
    difficulty: integer("difficulty").notNull(),
    tags: textArray("tags"),
    payload: jsonb("payload").$type<unknown>().notNull(),
    solution: jsonb("solution").$type<unknown>().notNull(),
    hints: jsonb("hints").$type<Hint[]>().notNull(),
    feedback: jsonb("feedback").$type<ExerciseFeedback>().notNull(),
    xp: integer("xp").notNull(),
    license: text("license").notNull(),
    attribution: jsonb("attribution").$type<Attribution>().notNull(),
    contentHash: text("content_hash").notNull(),
    publishedAt: timestamp("published_at", { withTimezone: true }).notNull().defaultNow(),
    createdBy: text("created_by").references(() => user.id, { onDelete: "set null" }),
  },
  (table) => [
    uniqueIndex("exercise_versions_exercise_version_unique").on(table.exerciseId, table.version),
    uniqueIndex("exercise_versions_exercise_hash_unique").on(table.exerciseId, table.contentHash),
    index("exercise_versions_type_idx").on(table.type),
    check("exercise_versions_version_check", sql`${table.version} >= 1`),
    check(
      "exercise_versions_type_check",
      sql`${table.type} in ('quiz','predict','parsons','fill','debug')`,
    ),
    check("exercise_versions_difficulty_check", sql`${table.difficulty} between 1 and 5`),
    check("exercise_versions_xp_check", sql`${table.xp} between 1 and 1000`),
  ],
);

export const courseDrafts = pgTable(
  "course_drafts",
  {
    courseId: uuid("course_id")
      .primaryKey()
      .references(() => courses.id, { onDelete: "cascade" }),
    document: jsonb("document").$type<CourseDraft>().notNull(),
    revision: integer("revision").notNull().default(0),
    basedOnVersionId: uuid("based_on_version_id").references(() => courseVersions.id, {
      onDelete: "set null",
    }),
    updatedBy: text("updated_by").references(() => user.id, { onDelete: "set null" }),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("course_drafts_updated_at_idx").on(table.updatedAt)],
);

export const exerciseDrafts = pgTable(
  "exercise_drafts",
  {
    exerciseId: uuid("exercise_id")
      .primaryKey()
      .references(() => exercises.id, { onDelete: "cascade" }),
    document: jsonb("document").$type<unknown>().notNull(),
    revision: integer("revision").notNull().default(0),
    basedOnVersionId: uuid("based_on_version_id").references(() => exerciseVersions.id, {
      onDelete: "set null",
    }),
    updatedBy: text("updated_by").references(() => user.id, { onDelete: "set null" }),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("exercise_drafts_updated_at_idx").on(table.updatedAt)],
);

export const enrollments = pgTable(
  "enrollments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    courseVersionId: uuid("course_version_id")
      .notNull()
      .references(() => courseVersions.id, { onDelete: "restrict" }),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("enrollments_user_course_unique").on(table.userId, table.courseId),
    index("enrollments_course_version_idx").on(table.courseVersionId),
  ],
);

export const lessonCompletions = pgTable(
  "lesson_completions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    courseVersionId: uuid("course_version_id")
      .notNull()
      .references(() => courseVersions.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id").notNull(),
    completedAt: timestamp("completed_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("lesson_completions_user_version_lesson_unique").on(
      table.userId,
      table.courseVersionId,
      table.lessonId,
    ),
    index("lesson_completions_user_idx").on(table.userId),
  ],
);

export const exerciseAttempts = pgTable(
  "exercise_attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    exerciseVersionId: uuid("exercise_version_id")
      .notNull()
      .references(() => exerciseVersions.id, { onDelete: "restrict" }),
    courseVersionId: uuid("course_version_id").references(() => courseVersions.id, {
      onDelete: "set null",
    }),
    lessonId: text("lesson_id"),
    answer: jsonb("answer").$type<unknown>().notNull(),
    isCorrect: boolean("is_correct").notNull(),
    xpAwarded: integer("xp_awarded").notNull().default(0),
    hintsUsed: integer("hints_used")
      .array()
      .notNull()
      .default(sql`'{}'::integer[]`),
    solutionViewed: boolean("solution_viewed").notNull().default(false),
    attemptedAt: timestamp("attempted_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("exercise_attempts_user_version_idx").on(table.userId, table.exerciseVersionId),
    index("exercise_attempts_user_date_idx").on(table.userId, table.attemptedAt),
    index("exercise_attempts_user_course_lesson_idx").on(
      table.userId,
      table.courseVersionId,
      table.lessonId,
    ),
    uniqueIndex("exercise_attempts_first_success_unique")
      .on(table.userId, table.exerciseVersionId)
      .where(sql`${table.xpAwarded} > 0`),
    check("exercise_attempts_xp_check", sql`${table.xpAwarded} >= 0`),
  ],
);

export const media = pgTable(
  "media",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerId: text("owner_id").references(() => user.id, { onDelete: "set null" }),
    storageKey: text("storage_key").notNull(),
    contentType: text("content_type").notNull(),
    byteSize: integer("byte_size").notNull(),
    width: integer("width"),
    height: integer("height"),
    alt: text("alt").notNull(),
    status: text("status").notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    publishedAt: timestamp("published_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("media_storage_key_unique").on(table.storageKey),
    index("media_owner_idx").on(table.ownerId),
    index("media_status_idx").on(table.status),
    check("media_status_check", sql`${table.status} in ('pending','published','hidden')`),
    check("media_byte_size_check", sql`${table.byteSize} > 0`),
    check(
      "media_content_type_check",
      sql`${table.contentType} in ('image/jpeg','image/png','image/webp')`,
    ),
  ],
);
