import path from "node:path";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";

const MIGRATIONS_LOCK = "teachmecode:schema-migrations";

function resolveDatabaseUrl() {
  return (
    process.env.DIRECT_URL ??
    process.env.DATABASE_URL_UNPOOLED ??
    process.env.DATABASE_URL ??
    ""
  ).trim();
}

function isProductionVercelBuild() {
  return process.env.VERCEL === "1" && process.env.VERCEL_ENV === "production";
}

async function main() {
  if (!isProductionVercelBuild()) {
    console.log("Migration automatique ignorée : ce n’est pas un build de production Vercel.");
    return;
  }

  const connectionString = resolveDatabaseUrl();

  if (!connectionString) {
    console.error(
      "Migration impossible : DIRECT_URL, DATABASE_URL_UNPOOLED et DATABASE_URL sont absents.",
    );
    process.exitCode = 1;
    return;
  }

  let url;
  try {
    url = new URL(connectionString);
  } catch {
    console.error("Migration impossible : l’URL de base de données est invalide.");
    process.exitCode = 1;
    return;
  }

  if (url.protocol !== "postgres:" && url.protocol !== "postgresql:") {
    console.error("Migration impossible : l’URL de base de données n’est pas PostgreSQL.");
    process.exitCode = 1;
    return;
  }

  const pool = new Pool({
    connectionString,
    max: 1,
    connectionTimeoutMillis: 15_000,
  });

  try {
    const client = await pool.connect();

    try {
      await client.query("select pg_advisory_lock(hashtext($1)::bigint)", [MIGRATIONS_LOCK]);
      const database = drizzle(client);

      await migrate(database, {
        migrationsFolder: path.resolve(process.cwd(), "drizzle"),
        migrationsTable: "__drizzle_migrations",
        migrationsSchema: "drizzle",
      });

      console.log("Migrations Drizzle appliquées.");
    } finally {
      await client
        .query("select pg_advisory_unlock(hashtext($1)::bigint)", [MIGRATIONS_LOCK])
        .catch(() => undefined);
      client.release();
    }
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : "erreur inconnue";
  console.error(`Migration automatique échouée : ${message}`);
  process.exitCode = 1;
});
