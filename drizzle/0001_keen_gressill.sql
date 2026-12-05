CREATE TABLE "course_drafts" (
	"course_id" uuid PRIMARY KEY NOT NULL,
	"document" jsonb NOT NULL,
	"based_on_version_id" uuid,
	"updated_by" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "course_versions" (
	"id" uuid PRIMARY KEY NOT NULL,
	"course_id" uuid NOT NULL,
	"version" integer NOT NULL,
	"title" text NOT NULL,
	"slug" text NOT NULL,
	"description" text NOT NULL,
	"language_id" text NOT NULL,
	"level" text NOT NULL,
	"category_ids" text[] DEFAULT '{}'::text[] NOT NULL,
	"technology_ids" text[] DEFAULT '{}'::text[] NOT NULL,
	"objectives" text[] DEFAULT '{}'::text[] NOT NULL,
	"prerequisites" text[] DEFAULT '{}'::text[] NOT NULL,
	"estimated_minutes" integer NOT NULL,
	"license" text NOT NULL,
	"attribution" jsonb NOT NULL,
	"modules" jsonb NOT NULL,
	"content_hash" text NOT NULL,
	"search_vector" "tsvector" GENERATED ALWAYS AS (to_tsvector('french'::regconfig, coalesce(title, '') || ' ' || coalesce(description, ''))) STORED,
	"published_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" text,
	CONSTRAINT "course_versions_version_check" CHECK ("course_versions"."version" >= 1),
	CONSTRAINT "course_versions_level_check" CHECK ("course_versions"."level" in ('debutant','intermediaire','avance')),
	CONSTRAINT "course_versions_minutes_check" CHECK ("course_versions"."estimated_minutes" > 0)
);
--> statement-breakpoint
CREATE TABLE "courses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"author_id" text,
	"author_name" text NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"current_published_version_id" uuid,
	"hidden_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "courses_status_check" CHECK ("courses"."status" in ('draft','published','hidden','archived'))
);
--> statement-breakpoint
CREATE TABLE "enrollments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"course_id" uuid NOT NULL,
	"course_version_id" uuid NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "exercise_attempts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"exercise_version_id" uuid NOT NULL,
	"course_version_id" uuid,
	"answer" jsonb NOT NULL,
	"is_correct" boolean NOT NULL,
	"xp_awarded" integer DEFAULT 0 NOT NULL,
	"attempted_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "exercise_attempts_xp_check" CHECK ("exercise_attempts"."xp_awarded" >= 0)
);
--> statement-breakpoint
CREATE TABLE "exercise_drafts" (
	"exercise_id" uuid PRIMARY KEY NOT NULL,
	"document" jsonb NOT NULL,
	"based_on_version_id" uuid,
	"updated_by" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "exercise_versions" (
	"id" uuid PRIMARY KEY NOT NULL,
	"exercise_id" uuid NOT NULL,
	"version" integer NOT NULL,
	"type" text NOT NULL,
	"language_id" text NOT NULL,
	"title" text NOT NULL,
	"prompt" text NOT NULL,
	"difficulty" integer NOT NULL,
	"tags" text[] DEFAULT '{}'::text[] NOT NULL,
	"payload" jsonb NOT NULL,
	"solution" jsonb NOT NULL,
	"hints" jsonb NOT NULL,
	"feedback" jsonb NOT NULL,
	"xp" integer NOT NULL,
	"license" text NOT NULL,
	"attribution" jsonb NOT NULL,
	"content_hash" text NOT NULL,
	"published_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" text,
	CONSTRAINT "exercise_versions_version_check" CHECK ("exercise_versions"."version" >= 1),
	CONSTRAINT "exercise_versions_type_check" CHECK ("exercise_versions"."type" in ('quiz','predict','parsons','fill','debug')),
	CONSTRAINT "exercise_versions_difficulty_check" CHECK ("exercise_versions"."difficulty" between 1 and 5),
	CONSTRAINT "exercise_versions_xp_check" CHECK ("exercise_versions"."xp" between 1 and 1000)
);
--> statement-breakpoint
CREATE TABLE "exercises" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"key" text NOT NULL,
	"author_id" text,
	"author_name" text NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"current_published_version_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "exercises_status_check" CHECK ("exercises"."status" in ('draft','published','hidden','archived'))
);
--> statement-breakpoint
CREATE TABLE "lesson_completions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"course_version_id" uuid NOT NULL,
	"lesson_id" text NOT NULL,
	"completed_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "media" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" text,
	"storage_key" text NOT NULL,
	"content_type" text NOT NULL,
	"byte_size" integer NOT NULL,
	"width" integer,
	"height" integer,
	"alt" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"published_at" timestamp with time zone,
	CONSTRAINT "media_status_check" CHECK ("media"."status" in ('pending','published','hidden')),
	CONSTRAINT "media_byte_size_check" CHECK ("media"."byte_size" > 0),
	CONSTRAINT "media_content_type_check" CHECK ("media"."content_type" in ('image/jpeg','image/png','image/webp'))
);
--> statement-breakpoint
ALTER TABLE "course_drafts" ADD CONSTRAINT "course_drafts_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_drafts" ADD CONSTRAINT "course_drafts_based_on_version_id_course_versions_id_fk" FOREIGN KEY ("based_on_version_id") REFERENCES "public"."course_versions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_drafts" ADD CONSTRAINT "course_drafts_updated_by_user_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_versions" ADD CONSTRAINT "course_versions_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_versions" ADD CONSTRAINT "course_versions_created_by_user_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "courses" ADD CONSTRAINT "courses_author_id_user_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_course_version_id_course_versions_id_fk" FOREIGN KEY ("course_version_id") REFERENCES "public"."course_versions"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercise_attempts" ADD CONSTRAINT "exercise_attempts_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercise_attempts" ADD CONSTRAINT "exercise_attempts_exercise_version_id_exercise_versions_id_fk" FOREIGN KEY ("exercise_version_id") REFERENCES "public"."exercise_versions"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercise_attempts" ADD CONSTRAINT "exercise_attempts_course_version_id_course_versions_id_fk" FOREIGN KEY ("course_version_id") REFERENCES "public"."course_versions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercise_drafts" ADD CONSTRAINT "exercise_drafts_exercise_id_exercises_id_fk" FOREIGN KEY ("exercise_id") REFERENCES "public"."exercises"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercise_drafts" ADD CONSTRAINT "exercise_drafts_based_on_version_id_exercise_versions_id_fk" FOREIGN KEY ("based_on_version_id") REFERENCES "public"."exercise_versions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercise_drafts" ADD CONSTRAINT "exercise_drafts_updated_by_user_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercise_versions" ADD CONSTRAINT "exercise_versions_exercise_id_exercises_id_fk" FOREIGN KEY ("exercise_id") REFERENCES "public"."exercises"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercise_versions" ADD CONSTRAINT "exercise_versions_created_by_user_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercises" ADD CONSTRAINT "exercises_author_id_user_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_completions" ADD CONSTRAINT "lesson_completions_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_completions" ADD CONSTRAINT "lesson_completions_course_version_id_course_versions_id_fk" FOREIGN KEY ("course_version_id") REFERENCES "public"."course_versions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "media" ADD CONSTRAINT "media_owner_id_user_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "course_drafts_updated_at_idx" ON "course_drafts" USING btree ("updated_at");--> statement-breakpoint
CREATE UNIQUE INDEX "course_versions_course_version_unique" ON "course_versions" USING btree ("course_id","version");--> statement-breakpoint
CREATE UNIQUE INDEX "course_versions_course_hash_unique" ON "course_versions" USING btree ("course_id","content_hash");--> statement-breakpoint
CREATE INDEX "course_versions_search_idx" ON "course_versions" USING gin ("search_vector");--> statement-breakpoint
CREATE INDEX "course_versions_language_level_idx" ON "course_versions" USING btree ("language_id","level");--> statement-breakpoint
CREATE UNIQUE INDEX "courses_slug_unique" ON "courses" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "courses_status_idx" ON "courses" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "enrollments_user_course_unique" ON "enrollments" USING btree ("user_id","course_id");--> statement-breakpoint
CREATE INDEX "enrollments_course_version_idx" ON "enrollments" USING btree ("course_version_id");--> statement-breakpoint
CREATE INDEX "exercise_attempts_user_version_idx" ON "exercise_attempts" USING btree ("user_id","exercise_version_id");--> statement-breakpoint
CREATE INDEX "exercise_attempts_user_date_idx" ON "exercise_attempts" USING btree ("user_id","attempted_at");--> statement-breakpoint
CREATE INDEX "exercise_drafts_updated_at_idx" ON "exercise_drafts" USING btree ("updated_at");--> statement-breakpoint
CREATE UNIQUE INDEX "exercise_versions_exercise_version_unique" ON "exercise_versions" USING btree ("exercise_id","version");--> statement-breakpoint
CREATE UNIQUE INDEX "exercise_versions_exercise_hash_unique" ON "exercise_versions" USING btree ("exercise_id","content_hash");--> statement-breakpoint
CREATE INDEX "exercise_versions_type_idx" ON "exercise_versions" USING btree ("type");--> statement-breakpoint
CREATE UNIQUE INDEX "exercises_key_unique" ON "exercises" USING btree ("key");--> statement-breakpoint
CREATE INDEX "exercises_status_idx" ON "exercises" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "lesson_completions_user_version_lesson_unique" ON "lesson_completions" USING btree ("user_id","course_version_id","lesson_id");--> statement-breakpoint
CREATE INDEX "lesson_completions_user_idx" ON "lesson_completions" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "media_storage_key_unique" ON "media" USING btree ("storage_key");--> statement-breakpoint
CREATE INDEX "media_owner_idx" ON "media" USING btree ("owner_id");--> statement-breakpoint
CREATE INDEX "media_status_idx" ON "media" USING btree ("status");
--> statement-breakpoint
ALTER TABLE "courses" ADD CONSTRAINT "courses_current_published_version_id_course_versions_id_fk" FOREIGN KEY ("current_published_version_id") REFERENCES "public"."course_versions"("id") ON DELETE SET NULL ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercises" ADD CONSTRAINT "exercises_current_published_version_id_exercise_versions_id_fk" FOREIGN KEY ("current_published_version_id") REFERENCES "public"."exercise_versions"("id") ON DELETE SET NULL ON UPDATE no action;--> statement-breakpoint
CREATE OR REPLACE FUNCTION prevent_version_mutation() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Les versions publiees sont immuables (table %, operation %)', TG_TABLE_NAME, TG_OP;
END;
$$;--> statement-breakpoint
CREATE TRIGGER course_versions_no_update_delete
BEFORE UPDATE OR DELETE ON "course_versions"
FOR EACH ROW EXECUTE FUNCTION prevent_version_mutation();--> statement-breakpoint
CREATE TRIGGER course_versions_no_truncate
BEFORE TRUNCATE ON "course_versions"
FOR EACH STATEMENT EXECUTE FUNCTION prevent_version_mutation();--> statement-breakpoint
CREATE TRIGGER exercise_versions_no_update_delete
BEFORE UPDATE OR DELETE ON "exercise_versions"
FOR EACH ROW EXECUTE FUNCTION prevent_version_mutation();--> statement-breakpoint
CREATE TRIGGER exercise_versions_no_truncate
BEFORE TRUNCATE ON "exercise_versions"
FOR EACH STATEMENT EXECUTE FUNCTION prevent_version_mutation();