import { describe, expect, it } from "vitest";
import {
  buildExerciseDefinition,
  createEmptyExerciseDraft,
  exerciseDefinitionToDraft,
  type ExerciseDraft,
} from "./draft";
import { EXERCISE_TYPES, type ExerciseType } from "./schema";

const common = {
  schemaVersion: 1 as const,
  title: "Exercice de test",
  prompt: "Réponds correctement.",
  difficulty: 2,
  tags: ["bases"],
  xp: 10,
  solutionPolicy: "after_attempt" as const,
  hints: [{ order: 1, text: "Relis la consigne." }],
  feedback: {
    correct: "Bien joué.",
    incorrect: "Réessaie.",
  },
};

function option(id: string, text: string) {
  return { id, text };
}

export function validDraft(type: ExerciseType): ExerciseDraft {
  switch (type) {
    case "quiz":
      return {
        ...common,
        type,
        payload: {
          options: [option("a", "Bonne réponse"), option("b", "Mauvaise réponse")],
          multiple: false,
        },
        solution: { correctOptionIds: ["a"] },
      };
    case "predict":
      return {
        ...common,
        type,
        payload: {
          code: "int x = 1;\nSystem.out.println(x + 1);",
          options: [option("a", "1"), option("b", "2")],
        },
        solution: { correctOptionId: "b", explanation: "x + 1 vaut 2." },
      };
    case "parsons":
      return {
        ...common,
        type,
        payload: {
          lines: [option("l1", "int x = 1;"), option("l2", "x++;")],
          distractors: [option("d1", "x--;")],
        },
      };
    case "fill":
      return {
        ...common,
        type,
        payload: {
          template: "int x = {{valeur}};",
          blanks: [{ id: "valeur", caseSensitive: false, trim: true }],
        },
        solution: { answers: { valeur: ["1", "un"] } },
      };
    case "debug":
      return {
        ...common,
        type,
        payload: {
          code: "int x = 1\nSystem.out.println(x);",
          question: "Où est l’erreur ?",
          options: [option("a", "Ligne 1"), option("b", "Ligne 2")],
        },
        solution: {
          correctOptionId: "a",
          explanation: "Il manque le point-virgule.",
        },
      };
  }
}

describe("exercise draft builder", () => {
  it.each(EXERCISE_TYPES)("creates an empty %s draft", (type) => {
    const draft = createEmptyExerciseDraft(type);

    expect(draft.type).toBe(type);
    expect(draft.title).toBe("");
    expect(draft.hints).toHaveLength(1);
    expect(
      buildExerciseDefinition(draft, { key: "exo-test", attribution: { authorName: "Auteur" } }).ok,
    ).toBe(false);
  });

  it.each(EXERCISE_TYPES)("builds a valid %s definition", (type) => {
    const result = buildExerciseDefinition(validDraft(type), {
      key: "exo-test",
      attribution: { authorName: "Auteur" },
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.definition.type).toBe(type);
    expect(result.definition.key).toBe("exo-test");
    expect(result.definition.license).toBe("CC-BY-SA-4.0");
    expect(result.definition.attribution.authorName).toBe("Auteur");
  });

  it("derives the Parsons order from the line order without distractors", () => {
    const result = buildExerciseDefinition(validDraft("parsons"), {
      key: "exo-test",
      attribution: { authorName: "Auteur" },
    });

    expect(result.ok).toBe(true);
    if (!result.ok || result.definition.type !== "parsons") return;
    expect(result.definition.solution.order).toEqual(["l1", "l2"]);
    expect(result.definition.payload.distractors).toHaveLength(1);
  });

  it("rejects an ambiguous quiz", () => {
    const draft = validDraft("quiz");
    if (draft.type !== "quiz") throw new Error("type inattendu");
    draft.solution.correctOptionIds = ["a", "b"];

    const result = buildExerciseDefinition(draft, {
      key: "exo-test",
      attribution: { authorName: "Auteur" },
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.issues.some((issue) => issue.path === "solution.correctOptionIds")).toBe(true);
  });

  it("rejects a fill template without its declared blank", () => {
    const draft = validDraft("fill");
    if (draft.type !== "fill") throw new Error("type inattendu");
    draft.payload.template = "int x = 1;";

    const result = buildExerciseDefinition(draft, {
      key: "exo-test",
      attribution: { authorName: "Auteur" },
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.issues.some((issue) => issue.path === "payload.template")).toBe(true);
  });

  it("rejects a missing title and hint", () => {
    const draft = validDraft("quiz");
    draft.title = "";
    draft.hints = [];

    const result = buildExerciseDefinition(draft, {
      key: "exo-test",
      attribution: { authorName: "Auteur" },
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.issues.some((issue) => issue.path === "title")).toBe(true);
    expect(result.issues.some((issue) => issue.path === "hints")).toBe(true);
  });

  it("round-trips a valid definition through a draft", () => {
    const first = buildExerciseDefinition(validDraft("debug"), {
      key: "exo-test",
      attribution: { authorName: "Auteur" },
    });
    if (!first.ok) throw new Error("exercice invalide");

    const draft = exerciseDefinitionToDraft(first.definition);
    const second = buildExerciseDefinition(draft, {
      key: "exo-test",
      attribution: { authorName: "Auteur" },
    });

    expect(second.ok).toBe(true);
  });
});
