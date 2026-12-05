import { createHash } from "node:crypto";

/**
 * Namespace UUID fixe pour les identités de contenu.
 * Changer cette valeur invaliderait tous les identifiants seedés.
 */
const CONTENT_NAMESPACE = "6f1e6f3c-4f4e-4f3a-9f5e-2f8b1c7d9a01";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function namespaceBytes(namespace: string): Buffer {
  if (!UUID_PATTERN.test(namespace)) {
    throw new Error(`Namespace UUID invalide : ${namespace}`);
  }

  return Buffer.from(namespace.replaceAll("-", ""), "hex");
}

/**
 * Génère un UUID v5 déterministe (RFC 4122) à partir d'un namespace et d'une clé.
 * Le résultat est stable entre processus, machines et redéploiements.
 */
export function stableUuid(namespace: string, key: string): string {
  if (key.length === 0) {
    throw new Error("La clé d'identifiant stable ne peut pas être vide.");
  }

  const hash = createHash("sha1").update(namespaceBytes(namespace)).update(key, "utf8").digest();

  hash[6] = (hash[6]! & 0x0f) | 0x50;
  hash[8] = (hash[8]! & 0x3f) | 0x80;

  const hex = hash.subarray(0, 16).toString("hex");

  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20, 32),
  ].join("-");
}

const CONTENT_ID_PREFIXES = {
  course: "course",
  courseVersion: "course-version",
  module: "module",
  lesson: "lesson",
  exercise: "exercise",
  exerciseVersion: "exercise-version",
  media: "media",
} as const;

export type ContentIdKind = keyof typeof CONTENT_ID_PREFIXES;

/**
 * Identifiant stable d'une entité de contenu.
 *
 * `key` doit être unique pour le type d'entité : slug de cours, slug
 * d'exercice, identifiant de module ou de leçon.
 */
export function contentId(kind: ContentIdKind, key: string): string {
  return stableUuid(CONTENT_NAMESPACE, `${CONTENT_ID_PREFIXES[kind]}:${key}`);
}

export { CONTENT_NAMESPACE, UUID_PATTERN };
