import { config } from "dotenv";

config({ path: [".env.local", ".env"] });

async function main(): Promise<void> {
  const { db, pool } = await import("../../src/db/client");
  const { appMeta } = await import("../../src/db/schema");
  const { eq } = await import("drizzle-orm");

  try {
    const existing = await db
      .select()
      .from(appMeta)
      .where(eq(appMeta.key, "schema_version"))
      .limit(1);

    if (existing.length === 0) {
      await db.insert(appMeta).values({ key: "schema_version", value: "1" });
      console.log("Seed: app_meta.schema_version créé.");
    } else {
      console.log("Seed: déjà à jour.");
    }
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
