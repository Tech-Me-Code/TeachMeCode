import { randomUUID } from "node:crypto";
import { Pool, type PoolClient } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const connectionString = process.env.TEST_DATABASE_URL;

const describeDb = connectionString ? describe : describe.skip;

type Fixture = {
  courseId: string;
  courseVersionId: string;
  userId: string;
  exerciseId: string;
  exerciseVersionId: string;
};

async function withRollback(
  pool: Pool,
  callback: (client: PoolClient) => Promise<void>,
): Promise<void> {
  const client = await pool.connect();

  try {
    await client.query("begin");
    await callback(client);
  } finally {
    await client.query("rollback");
    client.release();
  }
}

/**
 * Exécute une requête destinée à échouer sans invalider la transaction du test.
 * Un savepoint permet de continuer après l'erreur PostgreSQL.
 */
async function expectQueryFailure(
  client: PoolClient,
  query: string,
  params: unknown[],
  pattern: RegExp,
): Promise<void> {
  const savepoint = `sp_${randomUUID().replaceAll("-", "")}`;
  await client.query(`savepoint ${savepoint}`);

  await expect(client.query(query, params)).rejects.toThrow(pattern);

  await client.query(`rollback to savepoint ${savepoint}`);
}

async function insertUser(client: PoolClient): Promise<string> {
  const userId = randomUUID();
  await client.query('insert into "user" (id, name, email) values ($1, $2, $3)', [
    userId,
    "Test User",
    `test-${userId}@example.org`,
  ]);
  return userId;
}

async function insertCourse(client: PoolClient): Promise<{ courseId: string; versionId: string }> {
  const courseId = randomUUID();
  const versionId = randomUUID();

  await client.query(
    `insert into courses (id, slug, author_name, status, current_published_version_id)
     values ($1, $2, $3, 'published', null)`,
    [courseId, `cours-${courseId}`, "Tech-Me-Code"],
  );

  await client.query(
    `insert into course_versions
       (id, course_id, version, title, slug, description, language_id, level,
        category_ids, technology_ids, objectives, prerequisites, estimated_minutes,
        license, attribution, modules, content_hash)
     values ($1, $2, 1, $3, $4, $5, 'java', 'debutant',
        $6, $7, $8, $9, 60, 'CC-BY-SA-4.0', $10, $11, $12)`,
    [
      versionId,
      courseId,
      "Boucles et conditions",
      `cours-${courseId}`,
      "Apprendre les boucles et les conditions en Java.",
      ["bases"],
      ["java"],
      ["Écrire une boucle."],
      [],
      JSON.stringify({ authorName: "Tech-Me-Code" }),
      JSON.stringify([]),
      `hash-${versionId}`,
    ],
  );

  await client.query("update courses set current_published_version_id = $1 where id = $2", [
    versionId,
    courseId,
  ]);

  return { courseId, versionId };
}

async function insertExercise(
  client: PoolClient,
): Promise<{ exerciseId: string; versionId: string }> {
  const exerciseId = randomUUID();
  const versionId = randomUUID();

  await client.query(
    `insert into exercises (id, key, author_name, status, current_published_version_id)
     values ($1, $2, $3, 'published', null)`,
    [exerciseId, `exercice-${exerciseId}`, "Tech-Me-Code"],
  );

  await client.query(
    `insert into exercise_versions
       (id, exercise_id, version, type, language_id, title, prompt, difficulty,
        tags, payload, solution, hints, feedback, xp, license, attribution, content_hash)
     values ($1, $2, 1, 'quiz', 'java', $3, $4, 2,
        $5, $6, $7, $8, $9, 10, 'CC-BY-SA-4.0', $10, $11)`,
    [
      versionId,
      exerciseId,
      "Quiz de test",
      "Quelle est la bonne réponse ?",
      ["bases"],
      JSON.stringify({
        options: [
          { id: "a", text: "3" },
          { id: "b", text: "3.5" },
        ],
        multiple: false,
      }),
      JSON.stringify({ correctOptionIds: ["a"] }),
      JSON.stringify([{ order: 1, text: "Relis l'énoncé." }]),
      JSON.stringify({ correct: "Bien joué.", incorrect: "Réessaie." }),
      JSON.stringify({ authorName: "Tech-Me-Code" }),
      `hash-${versionId}`,
    ],
  );

  await client.query("update exercises set current_published_version_id = $1 where id = $2", [
    versionId,
    exerciseId,
  ]);

  return { exerciseId, versionId };
}

async function insertFixture(client: PoolClient): Promise<Fixture> {
  const userId = await insertUser(client);
  const course = await insertCourse(client);
  const exercise = await insertExercise(client);

  return {
    userId,
    courseId: course.courseId,
    courseVersionId: course.versionId,
    exerciseId: exercise.exerciseId,
    exerciseVersionId: exercise.versionId,
  };
}

describeDb("content database schema", () => {
  let pool: Pool;

  beforeAll(() => {
    pool = new Pool({ connectionString });
  });

  afterAll(async () => {
    await pool.end();
  });

  it("indexes published courses with French full-text search", async () => {
    await withRollback(pool, async (client) => {
      await insertCourse(client);

      const match = await client.query(
        "select id from course_versions where search_vector @@ plainto_tsquery('french', $1)",
        ["boucles"],
      );
      const miss = await client.query(
        "select id from course_versions where search_vector @@ plainto_tsquery('french', $1)",
        ["kubernetes"],
      );

      expect(match.rowCount).toBe(1);
      expect(miss.rowCount).toBe(0);
    });
  });

  it("prevents updates and deletes on published course versions", async () => {
    await withRollback(pool, async (client) => {
      const { versionId } = await insertCourse(client);

      await expectQueryFailure(
        client,
        "update course_versions set title = 'Modifié' where id = $1",
        [versionId],
        /immuables/,
      );

      await expectQueryFailure(
        client,
        "delete from course_versions where id = $1",
        [versionId],
        /immuables/,
      );
    });
  });

  it("prevents updates and deletes on published exercise versions", async () => {
    await withRollback(pool, async (client) => {
      const { versionId } = await insertExercise(client);

      await expectQueryFailure(
        client,
        "update exercise_versions set title = 'Modifié' where id = $1",
        [versionId],
        /immuables/,
      );

      await expectQueryFailure(
        client,
        "delete from exercise_versions where id = $1",
        [versionId],
        /immuables/,
      );
    });
  });

  it("pins enrollments to a published course version", async () => {
    await withRollback(pool, async (client) => {
      const fixture = await insertFixture(client);

      await client.query(
        "insert into enrollments (user_id, course_id, course_version_id) values ($1, $2, $3)",
        [fixture.userId, fixture.courseId, fixture.courseVersionId],
      );

      await expectQueryFailure(
        client,
        "insert into enrollments (user_id, course_id, course_version_id) values ($1, $2, $3)",
        [fixture.userId, fixture.courseId, fixture.courseVersionId],
        /duplicate key/,
      );

      const otherUser = await insertUser(client);

      await expectQueryFailure(
        client,
        "insert into enrollments (user_id, course_id, course_version_id) values ($1, $2, $3)",
        [otherUser, fixture.courseId, randomUUID()],
        /foreign key/,
      );
    });
  });

  it("pins attempts to an exercise version", async () => {
    await withRollback(pool, async (client) => {
      const fixture = await insertFixture(client);

      await client.query(
        `insert into exercise_attempts
           (user_id, exercise_version_id, course_version_id, answer, is_correct, xp_awarded)
         values ($1, $2, $3, $4, true, 10)`,
        [
          fixture.userId,
          fixture.exerciseVersionId,
          fixture.courseVersionId,
          JSON.stringify({ a: true }),
        ],
      );

      await expectQueryFailure(
        client,
        `insert into exercise_attempts
           (user_id, exercise_version_id, course_version_id, answer, is_correct, xp_awarded)
         values ($1, $2, $3, $4, true, 10)`,
        [fixture.userId, randomUUID(), fixture.courseVersionId, JSON.stringify({ a: true })],
        /foreign key/,
      );
    });
  });

  it("requires the current published version to exist", async () => {
    await withRollback(pool, async (client) => {
      const { courseId } = await insertCourse(client);

      await expectQueryFailure(
        client,
        "update courses set current_published_version_id = $1 where id = $2",
        [randomUUID(), courseId],
        /foreign key/,
      );
    });
  });
});
