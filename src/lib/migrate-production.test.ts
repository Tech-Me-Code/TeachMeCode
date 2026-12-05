import { spawnSync } from "node:child_process";
import path from "node:path";
import { describe, expect, it } from "vitest";

const script = path.resolve(process.cwd(), "scripts/db/migrate-production.mjs");

function run(env: NodeJS.ProcessEnv) {
  return spawnSync(process.execPath, [script], {
    cwd: process.cwd(),
    encoding: "utf8",
    env,
  });
}

function withoutDatabaseEnv(): NodeJS.ProcessEnv {
  const env = { ...process.env };
  delete env.DATABASE_URL;
  delete env.DATABASE_URL_UNPOOLED;
  delete env.DIRECT_URL;
  delete env.VERCEL;
  delete env.VERCEL_ENV;
  return env;
}

describe("production migration script", () => {
  it("skips migrations outside a production Vercel build", () => {
    const result = run(withoutDatabaseEnv());

    expect(result.status).toBe(0);
    expect(result.stdout).toContain("Migration automatique ignorée");
  });

  it("refuses to run in production without a database URL", () => {
    const result = run({
      ...withoutDatabaseEnv(),
      VERCEL: "1",
      VERCEL_ENV: "production",
    });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("DIRECT_URL");
  });
});
