import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { courseDraftSchema, type CourseDraft } from "@/domain/content/course";
import { collectExerciseKeys } from "@/domain/content/snapshot";
import { exerciseDefinitionSchema, type ExerciseDefinition } from "@/domain/exercises/schema";

export const DEFAULT_CONTENT_DIR = path.resolve(process.cwd(), "content", "java");

export type LoadedContent = {
  course: CourseDraft;
  exercises: ExerciseDefinition[];
};

async function readJson(file: string): Promise<unknown> {
  return JSON.parse(await readFile(file, "utf8")) as unknown;
}

/**
 * Charge et valide le cours et les exercices seedés.
 * Les références d'exercices du cours doivent toutes exister.
 */
export async function loadContent(contentDir = DEFAULT_CONTENT_DIR): Promise<LoadedContent> {
  const course = courseDraftSchema.parse(await readJson(path.join(contentDir, "course.json")));

  const exerciseDirectory = path.join(contentDir, "exercises");
  const files = (await readdir(exerciseDirectory)).filter((file) => file.endsWith(".json")).sort();

  const exercises: ExerciseDefinition[] = [];
  const keys = new Set<string>();

  for (const file of files) {
    const exercise = exerciseDefinitionSchema.parse(
      await readJson(path.join(exerciseDirectory, file)),
    );

    if (keys.has(exercise.key)) {
      throw new Error(`Clé d'exercice dupliquée : ${exercise.key}`);
    }

    keys.add(exercise.key);
    exercises.push(exercise);
  }

  if (exercises.length === 0) {
    throw new Error("Aucun exercice trouvé dans le contenu seedé.");
  }

  for (const key of collectExerciseKeys(course)) {
    if (!keys.has(key)) {
      throw new Error(`Le cours référence un exercice inexistant : ${key}`);
    }
  }

  return { course, exercises };
}
