import { randomUUID } from "node:crypto";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as schema from "@/db/schema";
import {
  completeLesson,
  getCourseProgress,
  getLessonAttemptState,
  getUserXpTotal,
  recordExerciseAttempt,
  type LearningDatabase,
} from "./attempts";

const connectionString = process.env.TEST_DATABASE_URL;
const describeDb = connectionString ? describe : describe.skip;

type Fixture = {
  userId: string;
  courseId: string;
  courseVersionId: string;
  exerciseId: string;
  exerciseVersionId: string;
  lessonId: string;
  courseSlug: string;
};

async function insertFixture(pool: Pool): Promise<Fixture> {
  const userId = randomUUID();
  const courseId = randomUUID();
  const courseVersionId = randomUUID();
  const exerciseId = randomUUID();
  const exerciseVersionId = randomUUID();
  const courseSlug = `cours-${courseId}`;
  const exerciseKey = `exercice-${exerciseId}`;

  await pool.query('insert into "user" (id, name, email) values ($1, $2, $3)', [
    userId,
    "Test Learner",
    `learner-${userId}@example.org`,
  ]);

  await pool.query(
    `insert into exercises (id, key, author_name, status, current_published_version_id)
     values ($1, $2, 'Tech-Me-Code', 'published', null)`,
    [exerciseId, exerciseKey],
  );

  await pool.query(
    `insert into exercise_versions
       (id, exercise_id, version, type, language_id, title, prompt, difficulty,
        tags, payload, solution, hints, feedback, xp, license, attribution, content_hash)
     values ($1, $2, 1, 'quiz', 'java', $3, $4, 2,
        $5, $6, $7, $8, $9, 15, 'CC-BY-SA-4.0', $10, $11)`,
    [
      exerciseVersionId,
      exerciseId,
      "Quiz de persistance",
      "Quelle réponse ?",
      ["bases"],
      JSON.stringify({
        options: [
          { id: "a", text: "Bonne réponse" },
          { id: "b", text: "Mauvaise réponse" },
        ],
        multiple: false,
      }),
      JSON.stringify({ correctOptionIds: ["a"] }),
      JSON.stringify([
        { order: 1, text: "Premier indice." },
        { order: 2, text: "Second indice." },
      ]),
      JSON.stringify({
        correct: "Bien joué.",
        incorrect: "Ce n'est pas la bonne réponse.",
        byOption: { b: "L'option B est fausse." },
      }),
      JSON.stringify({ authorName: "Tech-Me-Code" }),
      `hash-${exerciseVersionId}`,
    ],
  );

  await pool.query("update exercises set current_published_version_id = $1 where id = $2", [
    exerciseVersionId,
    exerciseId,
  ]);

  const modules = [
    {
      id: "module-0",
      title: "Module",
      lessons: [
        {
          id: "lecon-1",
          title: "Leçon avec exercice",
          objectives: [],
          blocks: [
            {
              id: "b1",
              type: "exerciseRef",
              props: {
                exerciseVersionId,
                required: true,
                showHints: true,
              },
            },
          ],
        },
        {
          id: "lecon-2",
          title: "Leçon sans exercice",
          objectives: [],
          blocks: [
            {
              id: "b2",
              type: "paragraph",
              content: [{ type: "text", text: "Lecture seule." }],
            },
          ],
        },
      ],
    },
  ];

  await pool.query(
    `insert into courses (id, slug, author_name, status, current_published_version_id)
     values ($1, $2, 'Tech-Me-Code', 'published', null)`,
    [courseId, courseSlug],
  );

  await pool.query(
    `insert into course_versions
       (id, course_id, version, title, slug, description, language_id, level,
        category_ids, technology_ids, objectives, prerequisites, estimated_minutes,
        license, attribution, modules, content_hash)
     values ($1, $2, 1, $3, $4, $5, 'java', 'debutant',
        $6, $7, $8, $9, 60, 'CC-BY-SA-4.0', $10, $11, $12)`,
    [
      courseVersionId,
      courseId,
      "Cours de persistance",
      courseSlug,
      "Cours de test pour la persistance.",
      ["bases"],
      ["java"],
      ["Objectif"],
      [],
      JSON.stringify({ authorName: "Tech-Me-Code" }),
      JSON.stringify(modules),
      `hash-${courseVersionId}`,
    ],
  );

  await pool.query("update courses set current_published_version_id = $1 where id = $2", [
    courseVersionId,
    courseId,
  ]);

  return {
    userId,
    courseId,
    courseVersionId,
    exerciseId,
    exerciseVersionId,
    lessonId: "lecon-1",
    courseSlug,
  };
}

describeDb("learning persistence", () => {
  let pool: Pool;
  let database: LearningDatabase;

  beforeAll(() => {
    pool = new Pool({ connectionString });
    database = drizzle(pool, { schema }) as LearningDatabase;
  });

  afterAll(async () => {
    await pool.end();
  });

  it("applies a new published version to stale submissions", async () => {
    const fixture = await insertFixture(pool);
    const nextVersionId = randomUUID();
    const versionRow = await pool.query<{ modules: unknown }>(
      "select modules from course_versions where id = $1",
      [fixture.courseVersionId],
    );

    await pool.query(
      `insert into course_versions
         (id, course_id, version, title, slug, description, language_id, level,
          category_ids, technology_ids, objectives, prerequisites, estimated_minutes,
          license, attribution, modules, content_hash)
       values ($1, $2, 2, $3, $4, $5, 'java', 'debutant',
          $6, $7, $8, $9, 60, 'CC-BY-SA-4.0', $10, $11, $12)`,
      [
        nextVersionId,
        fixture.courseId,
        "Cours de persistance v2",
        fixture.courseSlug,
        "Nouvelle version du cours de test.",
        ["bases"],
        ["java"],
        ["Objectif"],
        [],
        JSON.stringify({ authorName: "Tech-Me-Code" }),
        JSON.stringify(versionRow.rows[0]!.modules),
        `hash-${nextVersionId}`,
      ],
    );

    await pool.query("update courses set current_published_version_id = $1 where id = $2", [
      nextVersionId,
      fixture.courseId,
    ]);

    const result = await recordExerciseAttempt({
      database,
      userId: fixture.userId,
      input: {
        exerciseVersionId: fixture.exerciseVersionId,
        courseVersionId: fixture.courseVersionId,
        lessonId: fixture.lessonId,
        answer: { type: "quiz", selectedOptionIds: ["a"] },
      },
    });

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("attempt failed");

    expect(result.feedback.correct).toBe(true);
    const attempt = await pool.query<{ course_version_id: string }>(
      "select course_version_id from exercise_attempts where user_id = $1",
      [fixture.userId],
    );
    expect(attempt.rows[0]?.course_version_id).toBe(nextVersionId);
  });

  it("records a first correct attempt, awards xp, stores hints and completes the lesson", async () => {
    const fixture = await insertFixture(pool);

    const result = await recordExerciseAttempt({
      database,
      userId: fixture.userId,
      input: {
        exerciseVersionId: fixture.exerciseVersionId,
        courseVersionId: fixture.courseVersionId,
        lessonId: fixture.lessonId,
        answer: { type: "quiz", selectedOptionIds: ["a"] },
        hintsUsed: [2, 1, 99],
        solutionViewed: true,
      },
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.feedback.status).toBe("correct");
    expect(result.feedback.solution).toBeDefined();
    expect(result.xpAwarded).toBe(15);
    expect(result.firstSuccess).toBe(true);
    expect(result.lessonCompleted).toBe(true);
    expect(result.attemptsCount).toBe(1);

    const attempts = await pool.query(
      "select hints_used, solution_viewed, lesson_id, xp_awarded from exercise_attempts where user_id = $1",
      [fixture.userId],
    );
    expect(attempts.rows[0]).toMatchObject({
      hints_used: [1, 2],
      solution_viewed: true,
      lesson_id: "lecon-1",
      xp_awarded: 15,
    });

    const enrollment = await pool.query(
      "select course_version_id from enrollments where user_id = $1 and course_id = $2",
      [fixture.userId, fixture.courseId],
    );
    expect(enrollment.rows[0]?.course_version_id).toBe(fixture.courseVersionId);

    const completion = await pool.query(
      "select lesson_id from lesson_completions where user_id = $1 and course_version_id = $2",
      [fixture.userId, fixture.courseVersionId],
    );
    expect(completion.rows.map((row) => row.lesson_id)).toContain("lecon-1");
  });

  it("does not award xp twice and keeps feedback on repetition", async () => {
    const fixture = await insertFixture(pool);

    const wrong = await recordExerciseAttempt({
      database,
      userId: fixture.userId,
      input: {
        exerciseVersionId: fixture.exerciseVersionId,
        courseVersionId: fixture.courseVersionId,
        lessonId: fixture.lessonId,
        answer: { type: "quiz", selectedOptionIds: ["b"] },
      },
    });

    expect(wrong.ok).toBe(true);
    if (wrong.ok) {
      expect(wrong.feedback.status).toBe("incorrect");
      expect(wrong.feedback.feedback).toContain("option B");
      expect(wrong.xpAwarded).toBe(0);
    }

    const firstCorrect = await recordExerciseAttempt({
      database,
      userId: fixture.userId,
      input: {
        exerciseVersionId: fixture.exerciseVersionId,
        courseVersionId: fixture.courseVersionId,
        lessonId: fixture.lessonId,
        answer: { type: "quiz", selectedOptionIds: ["a"] },
      },
    });

    expect(firstCorrect.ok).toBe(true);
    if (firstCorrect.ok) {
      expect(firstCorrect.xpAwarded).toBe(15);
      expect(firstCorrect.firstSuccess).toBe(true);
    }

    const repeated = await recordExerciseAttempt({
      database,
      userId: fixture.userId,
      input: {
        exerciseVersionId: fixture.exerciseVersionId,
        courseVersionId: fixture.courseVersionId,
        lessonId: fixture.lessonId,
        answer: { type: "quiz", selectedOptionIds: ["a"] },
      },
    });

    expect(repeated.ok).toBe(true);
    if (repeated.ok) {
      expect(repeated.xpAwarded).toBe(0);
      expect(repeated.firstSuccess).toBe(false);
      expect(repeated.alreadySolved).toBe(true);
      expect(repeated.attemptsCount).toBe(3);
    }

    expect(await getUserXpTotal({ database, userId: fixture.userId })).toBe(15);
  });

  it("returns feedback for an invalid answer without recording a scored attempt", async () => {
    const fixture = await insertFixture(pool);

    const result = await recordExerciseAttempt({
      database,
      userId: fixture.userId,
      input: {
        exerciseVersionId: fixture.exerciseVersionId,
        courseVersionId: fixture.courseVersionId,
        lessonId: fixture.lessonId,
        answer: { type: "quiz", selectedOptionIds: [] },
      },
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.recorded).toBe(false);
      expect(result.feedback.status).toBe("invalid_answer");
      expect(result.xpAwarded).toBe(0);
    }

    const attempts = await pool.query(
      "select count(*)::int as total from exercise_attempts where user_id = $1",
      [fixture.userId],
    );
    expect(attempts.rows[0]?.total).toBe(0);
  });

  it("rejects an exercise that does not belong to the lesson", async () => {
    const fixture = await insertFixture(pool);
    const other = await insertFixture(pool);

    const result = await recordExerciseAttempt({
      database,
      userId: fixture.userId,
      input: {
        exerciseVersionId: other.exerciseVersionId,
        courseVersionId: fixture.courseVersionId,
        lessonId: fixture.lessonId,
        answer: { type: "quiz", selectedOptionIds: ["a"] },
      },
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBe("exercise_not_in_lesson");
    }
  });

  it("completes a lesson without exercises and rejects manual completion when required exercises exist", async () => {
    const fixture = await insertFixture(pool);

    const manual = await completeLesson({
      database,
      userId: fixture.userId,
      courseVersionId: fixture.courseVersionId,
      lessonId: "lecon-2",
    });
    expect(manual.ok).toBe(true);

    const refused = await completeLesson({
      database,
      userId: fixture.userId,
      courseVersionId: fixture.courseVersionId,
      lessonId: fixture.lessonId,
    });
    expect(refused.ok).toBe(false);
    if (!refused.ok) {
      expect(refused.error).toBe("lesson_requires_exercises");
    }
  });

  it("reports course progress, next lesson and per-exercise state", async () => {
    const fixture = await insertFixture(pool);

    await recordExerciseAttempt({
      database,
      userId: fixture.userId,
      input: {
        exerciseVersionId: fixture.exerciseVersionId,
        courseVersionId: fixture.courseVersionId,
        lessonId: fixture.lessonId,
        answer: { type: "quiz", selectedOptionIds: ["a"] },
      },
    });

    const state = await getLessonAttemptState({
      database,
      userId: fixture.userId,
      lessonId: fixture.lessonId,
      exerciseVersionIds: [fixture.exerciseVersionId],
    });
    expect(state.get(fixture.exerciseVersionId)).toMatchObject({
      attemptsCount: 1,
      solved: true,
      xpEarned: 15,
    });

    const progress = await getCourseProgress({
      database,
      userId: fixture.userId,
      courseVersionId: fixture.courseVersionId,
      modules: [
        {
          id: "module-0",
          title: "Module",
          lessons: [
            { id: "lecon-1", title: "Leçon 1", objectives: [], blocks: [] },
            { id: "lecon-2", title: "Leçon 2", objectives: [], blocks: [] },
          ],
        },
      ],
    });

    expect(progress.totalLessons).toBe(2);
    expect(progress.completedLessons).toBe(1);
    expect(progress.nextLessonId).toBe("lecon-2");
    expect(progress.percent).toBe(50);
  });
});
