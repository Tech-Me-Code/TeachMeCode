import { eq, inArray } from "drizzle-orm";
import { exerciseVersions, exercises } from "@/db/schema";
import {
  exerciseDefinitionSchema,
  type DebugExercise,
  type ExerciseDefinition,
  type ExerciseType,
  type FillExercise,
  type ParsonsExercise,
  type PredictExercise,
  type QuizExercise,
} from "@/domain/exercises/schema";
import type { LearningDatabase } from "./attempts";

type PlayerBase = {
  id: string;
  title: string;
  prompt: string;
  difficulty: number;
  xp: number;
  hints: QuizExercise["hints"];
};

export type PlayerExercise =
  | (PlayerBase & { type: "quiz"; payload: QuizExercise["payload"] })
  | (PlayerBase & { type: "predict"; payload: PredictExercise["payload"] })
  | (PlayerBase & { type: "parsons"; payload: ParsonsExercise["payload"] })
  | (PlayerBase & { type: "fill"; payload: FillExercise["payload"] })
  | (PlayerBase & { type: "debug"; payload: DebugExercise["payload"] });

export function playerExerciseType(type: string): ExerciseType | null {
  return ["quiz", "predict", "parsons", "fill", "debug"].includes(type)
    ? (type as ExerciseType)
    : null;
}

/**
 * Projette une définition complète vers les données nécessaires au joueur.
 * Utilisé par l’aperçu du studio, sans exposer la solution dans le DOM.
 */
export function playerExerciseFromDefinition(definition: ExerciseDefinition): PlayerExercise {
  const base: PlayerBase = {
    id: definition.key,
    title: definition.title,
    prompt: definition.prompt,
    difficulty: definition.difficulty,
    xp: definition.xp,
    hints: definition.hints,
  };

  switch (definition.type) {
    case "quiz":
      return { ...base, type: "quiz", payload: definition.payload };
    case "predict":
      return { ...base, type: "predict", payload: definition.payload };
    case "parsons":
      return { ...base, type: "parsons", payload: definition.payload };
    case "fill":
      return { ...base, type: "fill", payload: definition.payload };
    case "debug":
      return { ...base, type: "debug", payload: definition.payload };
  }
}

/**
 * Charge uniquement les données nécessaires au rendu côté client.
 * La solution, le feedback et la réévaluation restent sur le serveur.
 */
export async function getExercisePlayerDataByIds(
  database: LearningDatabase,
  ids: readonly string[],
): Promise<Map<string, PlayerExercise>> {
  const result = new Map<string, PlayerExercise>();

  if (ids.length === 0) {
    return result;
  }

  const rows = await database
    .select({
      id: exerciseVersions.id,
      type: exerciseVersions.type,
      languageId: exerciseVersions.languageId,
      title: exerciseVersions.title,
      prompt: exerciseVersions.prompt,
      difficulty: exerciseVersions.difficulty,
      tags: exerciseVersions.tags,
      payload: exerciseVersions.payload,
      solution: exerciseVersions.solution,
      hints: exerciseVersions.hints,
      feedback: exerciseVersions.feedback,
      xp: exerciseVersions.xp,
      license: exerciseVersions.license,
      attribution: exerciseVersions.attribution,
      key: exercises.key,
    })
    .from(exerciseVersions)
    .innerJoin(exercises, eq(exerciseVersions.exerciseId, exercises.id))
    .where(inArray(exerciseVersions.id, [...ids]));

  for (const row of rows) {
    const parsed = exerciseDefinitionSchema.safeParse({
      schemaVersion: 1,
      key: row.key,
      type: row.type,
      languageId: row.languageId,
      title: row.title,
      prompt: row.prompt,
      difficulty: row.difficulty,
      tags: row.tags,
      payload: row.payload,
      solution: row.solution,
      hints: row.hints,
      feedback: row.feedback,
      xp: row.xp,
      license: row.license,
      attribution: row.attribution,
    });

    if (!parsed.success) {
      continue;
    }

    const base: PlayerBase = {
      id: row.id,
      title: row.title,
      prompt: row.prompt,
      difficulty: row.difficulty,
      xp: row.xp,
      hints: row.hints,
    };

    switch (parsed.data.type) {
      case "quiz":
        result.set(row.id, { ...base, type: "quiz", payload: parsed.data.payload });
        break;
      case "predict":
        result.set(row.id, { ...base, type: "predict", payload: parsed.data.payload });
        break;
      case "parsons":
        result.set(row.id, { ...base, type: "parsons", payload: parsed.data.payload });
        break;
      case "fill":
        result.set(row.id, { ...base, type: "fill", payload: parsed.data.payload });
        break;
      case "debug":
        result.set(row.id, { ...base, type: "debug", payload: parsed.data.payload });
        break;
    }
  }

  return result;
}
