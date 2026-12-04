import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

/**
 * En développement, Next.js recharge les modules à chaud. On conserve le pool
 * sur globalThis pour éviter d'ouvrir une nouvelle connexion à chaque reload.
 * En production, `DATABASE_URL` doit être l'URL pooled de Neon.
 */
const globalForDb = globalThis as typeof globalThis & {
  teachmecodePool?: Pool;
};

export const pool =
  globalForDb.teachmecodePool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.teachmecodePool = pool;
}

export const db = drizzle(pool, { schema });
