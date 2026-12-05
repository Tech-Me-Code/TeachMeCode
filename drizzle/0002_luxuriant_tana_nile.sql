ALTER TABLE "exercise_attempts" ADD COLUMN "lesson_id" text;--> statement-breakpoint
ALTER TABLE "exercise_attempts" ADD COLUMN "hints_used" integer[] DEFAULT '{}'::integer[] NOT NULL;--> statement-breakpoint
ALTER TABLE "exercise_attempts" ADD COLUMN "solution_viewed" boolean DEFAULT false NOT NULL;--> statement-breakpoint
CREATE INDEX "exercise_attempts_user_course_lesson_idx" ON "exercise_attempts" USING btree ("user_id","course_version_id","lesson_id");--> statement-breakpoint
CREATE UNIQUE INDEX "exercise_attempts_first_success_unique" ON "exercise_attempts" USING btree ("user_id","exercise_version_id") WHERE "exercise_attempts"."xp_awarded" > 0;