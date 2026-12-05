import { config } from "dotenv";

config({ path: [".env.local", ".env"] });

async function main(): Promise<void> {
  const { db, pool } = await import("../../src/db/client");
  const { appMeta } = await import("../../src/db/schema");
  const { eq } = await import("drizzle-orm");
  const { seedContent } = await import("../../src/features/content/seed");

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
      console.log("Seed: app_meta déjà à jour.");
    }

    const result = await seedContent({ database: db });
    console.log(
      `Seed: cours ${result.courseId} v${result.courseVersion}, ${result.exercises} exercices, ${result.exerciseVersionsCreated} nouvelle(s) version(s) d'exercice.`,
    );
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
