import { describe, expect, it } from "vitest";
import {
  assertLanguageRegistryConsistent,
  getLanguage,
  LANGUAGES,
  languageDefinitionSchema,
} from "./registry";

describe("language registry", () => {
  it("declares Java as static in v1", () => {
    const java = getLanguage("java");

    expect(java).toBeDefined();
    expect(java?.capabilities).toEqual({
      highlight: true,
      edit: true,
      execute: false,
      compile: false,
      tests: false,
      stdin: false,
      multiFile: false,
    });
    expect(java?.executionNotice).toContain("exécution non disponible");
  });

  it("has a consistent registry", () => {
    expect(() => assertLanguageRegistryConsistent()).not.toThrow();
    expect(() => assertLanguageRegistryConsistent(LANGUAGES)).not.toThrow();
  });

  it("rejects a language that promises execution", () => {
    const fake = languageDefinitionSchema.parse({
      id: "python",
      label: "Python 3",
      fileExtensions: [".py"],
      capabilities: {
        highlight: true,
        edit: true,
        execute: true,
        compile: false,
        tests: false,
        stdin: false,
        multiFile: false,
      },
      executionNotice: "Exécution disponible",
    });

    expect(() => assertLanguageRegistryConsistent([fake])).toThrow(/exécution non implémentée/);
  });
});
