import { z } from "zod";

/**
 * Capacités réelles d'un langage.
 *
 * Une capacité ne doit être déclarée à `true` que si un adaptateur réel et
 * testé existe. La v1 n'exécute aucun code.
 */
export const languageCapabilitiesSchema = z.strictObject({
  highlight: z.boolean(),
  edit: z.boolean(),
  execute: z.boolean(),
  compile: z.boolean(),
  tests: z.boolean(),
  stdin: z.boolean(),
  multiFile: z.boolean(),
});

export type LanguageCapabilities = z.infer<typeof languageCapabilitiesSchema>;

export const languageDefinitionSchema = z.strictObject({
  id: z
    .string()
    .regex(/^[a-z][a-z0-9-]*$/)
    .max(40),
  label: z.string().min(1).max(80),
  fileExtensions: z.array(z.string().regex(/^\.[a-z0-9]+$/)).min(1),
  capabilities: languageCapabilitiesSchema,
  executionNotice: z.string().min(1).max(200),
  codeMirrorLanguage: z.string().min(1).max(40).optional(),
});

export type LanguageDefinition = z.infer<typeof languageDefinitionSchema>;

export const LANGUAGES = [
  {
    id: "java",
    label: "Java 21",
    fileExtensions: [".java"],
    capabilities: {
      highlight: true,
      edit: true,
      execute: false,
      compile: false,
      tests: false,
      stdin: false,
      multiFile: false,
    },
    executionNotice: "Exercices statiques — exécution non disponible",
    codeMirrorLanguage: "java",
  },
] as const satisfies readonly LanguageDefinition[];

export type LanguageId = (typeof LANGUAGES)[number]["id"];

export const languageIdSchema = z.enum(["java"]);

export function getLanguage(id: string): LanguageDefinition | undefined {
  return LANGUAGES.find((language) => language.id === id);
}

/**
 * Vérifie l'invariant central du registre : aucun langage ne peut promettre
 * une exécution ou une compilation sans adaptateur.
 */
export function assertLanguageRegistryConsistent(
  languages: readonly LanguageDefinition[] = LANGUAGES,
): void {
  const ids = new Set<string>();

  for (const language of languages) {
    if (ids.has(language.id)) {
      throw new Error(`Langage dupliqué dans le registre : ${language.id}`);
    }
    ids.add(language.id);

    if (language.capabilities.execute || language.capabilities.compile) {
      throw new Error(
        `Le langage ${language.id} déclare une exécution non implémentée. Aucun adaptateur n'est disponible en v1.`,
      );
    }

    if (language.capabilities.multiFile && !language.capabilities.execute) {
      throw new Error(
        `Le langage ${language.id} déclare multiFile sans exécution : capacité incohérente.`,
      );
    }
  }
}

assertLanguageRegistryConsistent();
