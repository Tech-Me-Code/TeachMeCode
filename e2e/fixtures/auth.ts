import { createHmac, randomUUID } from "node:crypto";
import { Client } from "pg";

export type TestSession = {
  userId: string;
  cookie: {
    name: string;
    value: string;
    domain: string;
    path: string;
    httpOnly: boolean;
    secure: boolean;
    sameSite: "Lax";
  };
};

const COOKIE_NAME = "better-auth.session_token";

export function canCreateTestSession(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.BETTER_AUTH_SECRET);
}

export async function createTestSession(
  options: { verified?: boolean } = {},
): Promise<TestSession> {
  const databaseUrl = process.env.DATABASE_URL;
  const secret = process.env.BETTER_AUTH_SECRET;

  if (!databaseUrl || !secret) {
    throw new Error("DATABASE_URL et BETTER_AUTH_SECRET sont requis pour les tests authentifiés.");
  }

  const userId = randomUUID();
  const sessionId = randomUUID();
  const token = `${randomUUID()}${randomUUID()}`.replaceAll("-", "");
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const client = new Client({ connectionString: databaseUrl });

  await client.connect();

  try {
    await client.query(
      'insert into "user" (id, name, email, creator_verified_at) values ($1, $2, $3, $4)',
      [userId, "E2E Learner", `e2e-${userId}@example.org`, options.verified ? new Date() : null],
    );
    await client.query(
      "insert into session (id, expires_at, token, user_id) values ($1, $2, $3, $4)",
      [sessionId, expiresAt, token, userId],
    );
  } finally {
    await client.end();
  }

  const signature = createHmac("sha256", secret).update(token).digest("base64");
  const value = encodeURIComponent(`${token}.${signature}`);

  return {
    userId,
    cookie: {
      name: COOKIE_NAME,
      value,
      domain: "127.0.0.1",
      path: "/",
      httpOnly: true,
      secure: false,
      sameSite: "Lax",
    },
  };
}

export async function deleteTestUser(userId: string): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    return;
  }

  const client = new Client({ connectionString: databaseUrl });
  await client.connect();

  try {
    await client.query(
      "delete from enrollments where course_id in (select id from courses where author_id = $1)",
      [userId],
    );
    await client.query("delete from exercise_attempts where user_id = $1", [userId]);
    await client.query("begin");
    await client.query(
      "alter table course_versions disable trigger course_versions_no_update_delete",
    );
    await client.query(
      "alter table exercise_versions disable trigger exercise_versions_no_update_delete",
    );
    await client.query(
      "delete from course_versions where course_id in (select id from courses where author_id = $1)",
      [userId],
    );
    await client.query(
      "delete from exercise_versions where exercise_id in (select id from exercises where author_id = $1)",
      [userId],
    );
    await client.query(
      "alter table course_versions enable trigger course_versions_no_update_delete",
    );
    await client.query(
      "alter table exercise_versions enable trigger exercise_versions_no_update_delete",
    );
    await client.query("commit");
    await client.query("delete from courses where author_id = $1", [userId]);
    await client.query("delete from exercises where author_id = $1", [userId]);
    await client.query("delete from media where owner_id = $1", [userId]);
    await client.query('delete from "user" where id = $1', [userId]);
  } catch (error) {
    await client.query("rollback").catch(() => undefined);
    throw error;
  } finally {
    await client.end();
  }
}
