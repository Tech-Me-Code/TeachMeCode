#!/usr/bin/env node

import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const CONTENT_DIR = path.resolve(process.cwd(), process.argv[2] ?? path.join("content", "java"));

function walk(directory) {
  let entries;

  try {
    entries = readdirSync(directory);
  } catch {
    return [];
  }

  const results = [];

  for (const entry of entries) {
    const absolute = path.join(directory, entry);
    const info = statSync(absolute);

    if (info.isDirectory()) {
      results.push(...walk(absolute));
    } else if (info.isFile() && entry.endsWith(".manifest.json")) {
      results.push(absolute);
    }
  }

  return results;
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function checkJava() {
  try {
    execFileSync("javac", ["-version"], { stdio: "ignore" });
    execFileSync("java", ["-version"], { stdio: "ignore" });
  } catch {
    throw new Error("Java 21 est introuvable. Installez un JDK 21 ou lancez ce script dans la CI.");
  }
}

function verifySnippet(manifestPath, snippet) {
  const directory = path.dirname(manifestPath);
  const sourcePath = path.join(directory, snippet.file);

  assert(snippet.className, `${manifestPath}: className est obligatoire pour ${snippet.id}`);
  assert(snippet.expectedStdout !== undefined, `${manifestPath}: expectedStdout manquant`);

  const workDir = mkdtempSync(path.join(tmpdir(), "tmc-java-"));

  try {
    const compile = spawnSync("javac", ["-d", workDir, sourcePath], {
      encoding: "utf8",
      timeout: snippet.timeoutMs ?? 15_000,
    });

    if (compile.status !== 0) {
      throw new Error(
        `${manifestPath} / ${snippet.id}: compilation échouée\n${compile.stderr || compile.stdout}`,
      );
    }

    const run = spawnSync("java", ["-cp", workDir, snippet.className], {
      encoding: "utf8",
      timeout: snippet.timeoutMs ?? 5_000,
    });

    if (run.error) {
      throw new Error(
        `${manifestPath} / ${snippet.id}: exécution impossible (${run.error.message})`,
      );
    }

    if (run.status !== 0) {
      throw new Error(
        `${manifestPath} / ${snippet.id}: code de sortie ${run.status}\n${run.stderr || run.stdout}`,
      );
    }

    const actual = (run.stdout ?? "").replace(/\r\n/g, "\n");
    const expected = snippet.expectedStdout.replace(/\r\n/g, "\n");

    if (actual !== expected) {
      throw new Error(
        `${manifestPath} / ${snippet.id}: sortie différente\n--- attendu ---\n${JSON.stringify(
          expected,
        )}\n--- obtenu ---\n${JSON.stringify(actual)}`,
      );
    }

    console.log(`✓ ${snippet.id}`);
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
}

function main() {
  const manifests = walk(CONTENT_DIR);

  if (manifests.length === 0) {
    console.log("Aucun manifeste Java à vérifier.");
    return;
  }

  checkJava();

  let count = 0;

  for (const manifestPath of manifests) {
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
    assert(manifest.schemaVersion === 1, `${manifestPath}: schemaVersion doit valoir 1`);
    assert(Array.isArray(manifest.snippets), `${manifestPath}: snippets doit être un tableau`);

    for (const snippet of manifest.snippets) {
      verifySnippet(manifestPath, snippet);
      count += 1;
    }
  }

  console.log(`${count} extrait(s) Java vérifié(s).`);
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
