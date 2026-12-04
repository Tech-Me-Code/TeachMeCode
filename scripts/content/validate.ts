import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

const CONTENT_DIR = path.resolve(process.cwd(), "content");

type JsonRecord = Record<string, unknown>;

async function walk(directory: string): Promise<string[]> {
  let entries: string[];

  try {
    entries = await readdir(directory);
  } catch {
    return [];
  }

  const files: string[] = [];

  for (const entry of entries) {
    const absolute = path.join(directory, entry);
    const info = await stat(absolute);

    if (info.isDirectory()) {
      files.push(...(await walk(absolute)));
    } else if (info.isFile() && entry.endsWith(".json") && !entry.endsWith(".manifest.json")) {
      files.push(absolute);
    }
  }

  return files;
}

function assertRecord(value: unknown, file: string): asserts value is JsonRecord {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error(`${file}: le document doit être un objet JSON`);
  }
}

async function validateFile(file: string): Promise<void> {
  const raw = await readFile(file, "utf8");
  let document: unknown;

  try {
    document = JSON.parse(raw);
  } catch (error) {
    throw new Error(`${file}: JSON invalide (${(error as Error).message})`);
  }

  assertRecord(document, file);

  if (document.schemaVersion !== 1) {
    throw new Error(`${file}: schemaVersion doit valoir 1`);
  }

  if (typeof document.type === "string") {
    const allowed = new Set(["quiz", "predict", "parsons", "fill", "debug"]);
    if (!allowed.has(document.type)) {
      throw new Error(`${file}: type d'exercice inconnu "${document.type}"`);
    }
  }

  if (typeof document.title !== "string" || document.title.trim().length === 0) {
    throw new Error(`${file}: title est obligatoire`);
  }
}

async function main(): Promise<void> {
  const files = await walk(CONTENT_DIR);

  if (files.length === 0) {
    console.log("Aucun contenu JSON à valider.");
    return;
  }

  for (const file of files) {
    await validateFile(file);
    console.log(`✓ ${path.relative(process.cwd(), file)}`);
  }

  console.log(`${files.length} contenu(s) validé(s).`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
