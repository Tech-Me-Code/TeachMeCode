import { and, eq, isNotNull } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schema from "@/db/schema";
import { exerciseVersions, exercises } from "@/db/schema";
import type { ExerciseType } from "@/domain/exercises/schema";

export type StudioExercise = {
  id: string;
  title: string;
  type: ExerciseType;
  difficulty: number;
  xp: number;
  authorName: string;
};

export async function listPublishedExercisesForStudio(
  database: NodePgDatabase<typeof schema>,
): Promise<StudioExercise[]> {
  const rows = await database
    .select({
      id: exerciseVersions.id,
      title: exerciseVersions.title,
      type: exerciseVersions.type,
      difficulty: exerciseVersions.difficulty,
      xp: exerciseVersions.xp,
      attribution: exerciseVersions.attribution,
    })
    .from(exercises)
    .innerJoin(exerciseVersions, eq(exercises.currentPublishedVersionId, exerciseVersions.id))
    .where(and(eq(exercises.status, "published"), isNotNull(exercises.currentPublishedVersionId)))
    .orderBy(exerciseVersions.title)
    .limit(200);

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    type: row.type,
    difficulty: row.difficulty,
    xp: row.xp,
    authorName: row.attribution.authorName,
  }));
}
