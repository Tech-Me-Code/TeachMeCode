import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { courseDraftSchema, type CourseDraft } from "../../src/domain/content/course";
import { collectExerciseKeys } from "../../src/domain/content/snapshot";
import type { LessonBlock } from "../../src/domain/content/blocks";
import {
  exerciseDefinitionSchema,
  type ExerciseDefinition,
} from "../../src/domain/exercises/schema";

const CONTENT_DIR = path.resolve(process.cwd(), "content", "java");

const manifestSchema = z.strictObject({
  schemaVersion: z.literal(1),
  snippets: z
    .array(
      z.strictObject({
        id: z
          .string()
          .min(1)
          .max(40)
          .regex(/^[a-z0-9][a-z0-9-]*$/),
        file: z.string().regex(/^[A-Za-z0-9_.-]+\.java$/),
        className: z.string().regex(/^[A-Za-z_$][A-Za-z0-9_$]*$/),
        expectedStdout: z.string(),
        timeoutMs: z.number().int().min(1).max(60_000).optional(),
      }),
    )
    .min(1),
});

type Manifest = z.infer<typeof manifestSchema>;

async function readJson(file: string): Promise<unknown> {
  let raw: string;

  try {
    raw = await readFile(file, "utf8");
  } catch {
    throw new Error(`${file}: fichier introuvable`);
  }

  try {
    return JSON.parse(raw) as unknown;
  } catch (error) {
    throw new Error(`${file}: JSON invalide (${(error as Error).message})`);
  }
}

function walkBlocks(blocks: readonly LessonBlock[], visitor: (block: LessonBlock) => void): void {
  for (const block of blocks) {
    visitor(block);

    if ("children" in block && block.children) {
      walkBlocks(block.children, visitor);
    }
  }
}

function runnableSnippetIds(course: CourseDraft): string[] {
  const ids: string[] = [];

  for (const courseModule of course.modules) {
    for (const lesson of courseModule.lessons) {
      walkBlocks(lesson.blocks, (block) => {
        if (block.type === "codeBlock" && block.props.runnable === true) {
          if (block.props.snippetId) {
            ids.push(block.props.snippetId);
          }
        }
      });
    }
  }

  return ids;
}

async function loadExercises(): Promise<ExerciseDefinition[]> {
  const directory = path.join(CONTENT_DIR, "exercises");
  let files: string[];

  try {
    files = (await readdir(directory)).filter((file) => file.endsWith(".json")).sort();
  } catch {
    throw new Error(`${directory}: dossier d'exercices introuvable`);
  }

  if (files.length === 0) {
    throw new Error(`${directory}: aucun exercice`);
  }

  const exercises: ExerciseDefinition[] = [];
  const keys = new Set<string>();
  const counts = new Map<string, number>();

  for (const file of files) {
    const absolute = path.join(directory, file);
    const exercise = exerciseDefinitionSchema.parse(await readJson(absolute));

    if (keys.has(exercise.key)) {
      throw new Error(`${absolute}: clé d'exercice dupliquée "${exercise.key}"`);
    }

    keys.add(exercise.key);
    exercises.push(exercise);
    counts.set(exercise.type, (counts.get(exercise.type) ?? 0) + 1);
    console.log(`✓ ${path.relative(process.cwd(), absolute)}`);
  }

  console.log(
    `  ${exercises.length} exercices : ${["quiz", "predict", "parsons", "fill", "debug"]
      .map((type) => `${counts.get(type) ?? 0} ${type}`)
      .join(", ")}`,
  );

  return exercises;
}

async function loadCourse(exerciseByKey: ReadonlySet<string>): Promise<CourseDraft> {
  const file = path.join(CONTENT_DIR, "course.json");
  const course = courseDraftSchema.parse(await readJson(file));

  for (const key of collectExerciseKeys(course)) {
    if (!exerciseByKey.has(key)) {
      throw new Error(`${file}: exercice référencé introuvable "${key}"`);
    }
  }

  console.log(`✓ ${path.relative(process.cwd(), file)}`);
  return course;
}

async function loadManifest(course: CourseDraft): Promise<Manifest> {
  const directory = path.join(CONTENT_DIR, "snippets");
  const file = path.join(directory, "snippets.manifest.json");
  const manifest = manifestSchema.parse(await readJson(file));
  const ids = new Set<string>();

  for (const snippet of manifest.snippets) {
    if (ids.has(snippet.id)) {
      throw new Error(`${file}: snippet dupliqué "${snippet.id}"`);
    }
    ids.add(snippet.id);

    const source = path.join(directory, snippet.file);
    try {
      const info = await stat(source);
      if (!info.isFile()) {
        throw new Error("n'est pas un fichier");
      }
    } catch {
      throw new Error(`${file}: fichier source introuvable "${snippet.file}"`);
    }
  }

  const referenced = runnableSnippetIds(course);

  for (const id of referenced) {
    if (!ids.has(id)) {
      throw new Error(`${file}: snippet référencé mais absent du manifeste "${id}"`);
    }
  }

  for (const snippet of manifest.snippets) {
    if (!referenced.includes(snippet.id)) {
      throw new Error(`${file}: snippet non référencé par une leçon "${snippet.id}"`);
    }
  }

  console.log(`✓ ${path.relative(process.cwd(), file)} (${manifest.snippets.length} extraits)`);
  return manifest;
}

async function main(): Promise<void> {
  const exercises = await loadExercises();
  const exerciseByKey = new Set(exercises.map((exercise) => exercise.key));
  const course = await loadCourse(exerciseByKey);
  await loadManifest(course);

  const lessons = course.modules.reduce(
    (total, courseModule) => total + courseModule.lessons.length,
    0,
  );

  console.log(
    `Contenu valide : ${course.modules.length} modules, ${lessons} leçons, ${exercises.length} exercices.`,
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
