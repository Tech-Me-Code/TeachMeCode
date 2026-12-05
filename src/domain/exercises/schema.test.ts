import { describe, expect, it } from "vitest";
import { exerciseDefinitionSchema } from "./schema";

const base = {
  schemaVersion: 1,
  key: "exercice-test",
  languageId: "java",
  title: "Exercice de test",
  prompt: "Réponds à la question.",
  difficulty: 2,
  tags: ["bases"],
  hints: [{ order: 1, text: "Relis l'énoncé." }],
  feedback: {
    correct: "Bien joué.",
    incorrect: "Ce n'est pas la bonne réponse.",
  },
  xp: 10,
  license: "CC-BY-SA-4.0",
  attribution: { authorName: "Tech-Me-Code" },
} as const;

const options = [
  { id: "a", text: "3" },
  { id: "b", text: "3.5" },
  { id: "c", text: "4" },
];

describe("exerciseDefinitionSchema", () => {
  it("accepts a valid quiz", () => {
    const result = exerciseDefinitionSchema.safeParse({
      ...base,
      type: "quiz",
      payload: { options, multiple: false },
      solution: { correctOptionIds: ["a"] },
    });

    expect(result.success).toBe(true);
  });

  it("accepts a valid predict", () => {
    const result = exerciseDefinitionSchema.safeParse({
      ...base,
      type: "predict",
      payload: { code: "int x = 7 / 2;", options },
      solution: { correctOptionId: "a", explanation: "La division entière tronque." },
    });

    expect(result.success).toBe(true);
  });

  it("accepts a valid parsons", () => {
    const result = exerciseDefinitionSchema.safeParse({
      ...base,
      type: "parsons",
      payload: {
        lines: [
          { id: "l1", text: "int total = 0;" },
          { id: "l2", text: "System.out.println(total);" },
        ],
        distractors: [{ id: "d1", text: "total -= 1;" }],
      },
      solution: { order: ["l1", "l2"] },
    });

    expect(result.success).toBe(true);
  });

  it("accepts a valid fill", () => {
    const result = exerciseDefinitionSchema.safeParse({
      ...base,
      type: "fill",
      payload: {
        template: "int age = {{age}};",
        blanks: [{ id: "age", caseSensitive: false, trim: true }],
      },
      solution: { answers: { age: ["21"] } },
    });

    expect(result.success).toBe(true);
  });

  it("accepts a valid debug", () => {
    const result = exerciseDefinitionSchema.safeParse({
      ...base,
      type: "debug",
      payload: {
        code: "for (int i = 0; i <= 3; i++) {}",
        question: "Quelle est l'erreur ?",
        options,
      },
      solution: { correctOptionId: "a", explanation: "L'indice dépasse la borne." },
    });

    expect(result.success).toBe(true);
  });

  it("rejects an unknown correct option", () => {
    const result = exerciseDefinitionSchema.safeParse({
      ...base,
      type: "quiz",
      payload: { options, multiple: false },
      solution: { correctOptionIds: ["z"] },
    });

    expect(result.success).toBe(false);
  });

  it("rejects a multiple quiz with only one correct answer", () => {
    const result = exerciseDefinitionSchema.safeParse({
      ...base,
      type: "quiz",
      payload: { options, multiple: true },
      solution: { correctOptionIds: ["a"] },
    });

    expect(result.success).toBe(false);
  });

  it("rejects a parsons order with a missing line", () => {
    const result = exerciseDefinitionSchema.safeParse({
      ...base,
      type: "parsons",
      payload: {
        lines: [
          { id: "l1", text: "int total = 0;" },
          { id: "l2", text: "System.out.println(total);" },
        ],
        distractors: [],
      },
      solution: { order: ["l1"] },
    });

    expect(result.success).toBe(false);
  });

  it("rejects a parsons order containing a distractor", () => {
    const result = exerciseDefinitionSchema.safeParse({
      ...base,
      type: "parsons",
      payload: {
        lines: [
          { id: "l1", text: "int total = 0;" },
          { id: "l2", text: "System.out.println(total);" },
        ],
        distractors: [{ id: "d1", text: "total -= 1;" }],
      },
      solution: { order: ["l1", "d1"] },
    });

    expect(result.success).toBe(false);
  });

  it("rejects a fill placeholder without a declared blank", () => {
    const result = exerciseDefinitionSchema.safeParse({
      ...base,
      type: "fill",
      payload: {
        template: "int age = {{age}};",
        blanks: [{ id: "label", caseSensitive: false, trim: true }],
      },
      solution: { answers: { label: ["age"] } },
    });

    expect(result.success).toBe(false);
  });

  it("rejects a fill blank without an accepted answer", () => {
    const result = exerciseDefinitionSchema.safeParse({
      ...base,
      type: "fill",
      payload: {
        template: "int age = {{age}};",
        blanks: [{ id: "age", caseSensitive: false, trim: true }],
      },
      solution: { answers: { other: ["21"] } },
    });

    expect(result.success).toBe(false);
  });

  it("requires at least one hint", () => {
    const result = exerciseDefinitionSchema.safeParse({
      ...base,
      hints: [],
      type: "quiz",
      payload: { options, multiple: false },
      solution: { correctOptionIds: ["a"] },
    });

    expect(result.success).toBe(false);
  });

  it("requires the CC BY-SA license", () => {
    const result = exerciseDefinitionSchema.safeParse({
      ...base,
      license: "MIT",
      type: "quiz",
      payload: { options, multiple: false },
      solution: { correctOptionIds: ["a"] },
    });

    expect(result.success).toBe(false);
  });

  it("rejects feedback for an unknown option", () => {
    const result = exerciseDefinitionSchema.safeParse({
      ...base,
      feedback: { ...base.feedback, byOption: { z: "Impossible." } },
      type: "quiz",
      payload: { options, multiple: false },
      solution: { correctOptionIds: ["a"] },
    });

    expect(result.success).toBe(false);
  });
});
