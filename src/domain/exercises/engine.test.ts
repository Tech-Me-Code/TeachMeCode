import { describe, expect, it } from "vitest";
import { evaluateExercise, EXERCISE_EVALUATORS, exerciseTypes } from "./engine";
import type { ExerciseDefinition } from "./schema";

const base = {
  schemaVersion: 1 as const,
  key: "exercice-test",
  languageId: "java" as const,
  title: "Exercice de test",
  prompt: "Réponds.",
  difficulty: 2,
  tags: ["bases"] as string[],
  hints: [{ order: 1, text: "Relis l'énoncé." }],
  feedback: {
    correct: "Bien joué.",
    incorrect: "Ce n'est pas la bonne réponse.",
    byOption: {
      b: "L'option B est fausse.",
    },
  },
  xp: 10,
  license: "CC-BY-SA-4.0" as const,
  attribution: { authorName: "Tech-Me-Code" },
};

const options = [
  { id: "a", text: "3" },
  { id: "b", text: "3.5" },
  { id: "c", text: "4" },
];

const quiz: ExerciseDefinition = {
  ...base,
  type: "quiz",
  payload: { options, multiple: false },
  solution: { correctOptionIds: ["a"] },
};

const multipleQuiz: ExerciseDefinition = {
  ...base,
  type: "quiz",
  payload: {
    options: [
      { id: "a", text: "int" },
      { id: "b", text: "double" },
      { id: "c", text: "String" },
    ],
    multiple: true,
  },
  solution: { correctOptionIds: ["a", "b"] },
};

const predict: ExerciseDefinition = {
  ...base,
  type: "predict",
  payload: { code: "System.out.println(7 / 2);", options },
  solution: { correctOptionId: "a", explanation: "La division entière tronque." },
};

const parsons: ExerciseDefinition = {
  ...base,
  type: "parsons",
  feedback: {
    ...base.feedback,
    byOption: { d1: "Ce distracteur inverse l'opération." },
  },
  payload: {
    lines: [
      { id: "l1", text: "int total = 0;" },
      { id: "l2", text: "System.out.println(total);" },
    ],
    distractors: [{ id: "d1", text: "total -= 1;" }],
  },
  solution: { order: ["l1", "l2"] },
};

const fill: ExerciseDefinition = {
  ...base,
  type: "fill",
  payload: {
    template: "int age = {{age}};",
    blanks: [{ id: "age", caseSensitive: false, trim: true }],
  },
  solution: { answers: { age: ["21", "vingt et un"] } },
};

const debug: ExerciseDefinition = {
  ...base,
  type: "debug",
  payload: {
    code: "int[] notes = {1};",
    question: "Où est l'erreur ?",
    options,
  },
  solution: { correctOptionId: "a", explanation: "La ligne 1 est correcte." },
};

describe("exercise evaluator registry", () => {
  it("registers all five exercise types", () => {
    expect(exerciseTypes().sort()).toEqual(["debug", "fill", "parsons", "predict", "quiz"]);
    expect(Object.keys(EXERCISE_EVALUATORS).sort()).toEqual([
      "debug",
      "fill",
      "parsons",
      "predict",
      "quiz",
    ]);
  });
});

describe("quiz evaluation", () => {
  it("accepts the correct single option", () => {
    const result = evaluateExercise(quiz, { type: "quiz", selectedOptionIds: ["a"] });

    expect(result.status).toBe("correct");
    expect(result.correct).toBe(true);
    expect(result.feedback).toBe("Bien joué.");
  });

  it("uses option feedback for a wrong answer", () => {
    const result = evaluateExercise(quiz, { type: "quiz", selectedOptionIds: ["b"] });

    expect(result.status).toBe("incorrect");
    expect(result.feedback).toBe("L'option B est fausse.");
  });

  it("handles multiple selection exactly", () => {
    expect(
      evaluateExercise(multipleQuiz, { type: "quiz", selectedOptionIds: ["a", "b"] }).status,
    ).toBe("correct");
    expect(evaluateExercise(multipleQuiz, { type: "quiz", selectedOptionIds: ["a"] }).status).toBe(
      "incorrect",
    );
    expect(
      evaluateExercise(multipleQuiz, { type: "quiz", selectedOptionIds: ["a", "b", "c"] }).status,
    ).toBe("incorrect");
  });

  it("rejects empty and unknown selections without throwing", () => {
    const empty = evaluateExercise(quiz, { type: "quiz", selectedOptionIds: [] });
    const unknown = evaluateExercise(quiz, { type: "quiz", selectedOptionIds: ["z"] });

    expect(empty.status).toBe("invalid_answer");
    if (empty.status === "invalid_answer") {
      expect(empty.reason).toBe("empty");
    }
    expect(unknown.status).toBe("invalid_answer");
    if (unknown.status === "invalid_answer") {
      expect(unknown.reason).toBe("unknown_option");
    }
  });
});

describe("predict evaluation", () => {
  it("compares the selected prediction", () => {
    expect(evaluateExercise(predict, { type: "predict", selectedOptionId: "a" }).status).toBe(
      "correct",
    );
    expect(evaluateExercise(predict, { type: "predict", selectedOptionId: "c" }).status).toBe(
      "incorrect",
    );
  });

  it("returns the explanation", () => {
    const result = evaluateExercise(predict, { type: "predict", selectedOptionId: "a" });

    expect(result.status).toBe("correct");
    if (result.status === "correct" || result.status === "incorrect") {
      expect(result.explanation).toBe("La division entière tronque.");
    }
  });

  it("rejects an empty prediction", () => {
    expect(evaluateExercise(predict, { type: "predict", selectedOptionId: "" }).status).toBe(
      "invalid_answer",
    );
  });
});

describe("parsons evaluation", () => {
  it("accepts the exact order", () => {
    expect(
      evaluateExercise(parsons, { type: "parsons", orderedLineIds: ["l1", "l2"] }).status,
    ).toBe("correct");
  });

  it("rejects a distractor with its feedback", () => {
    const result = evaluateExercise(parsons, {
      type: "parsons",
      orderedLineIds: ["l1", "d1"],
    });

    expect(result.status).toBe("incorrect");
    expect(result.feedback).toBe("Ce distracteur inverse l'opération.");
  });

  it("rejects a missing line and an empty order", () => {
    expect(evaluateExercise(parsons, { type: "parsons", orderedLineIds: ["l1"] }).status).toBe(
      "incorrect",
    );
    expect(evaluateExercise(parsons, { type: "parsons", orderedLineIds: [] }).status).toBe(
      "invalid_answer",
    );
  });
});

describe("fill evaluation", () => {
  it("normalizes case and whitespace", () => {
    const result = evaluateExercise(fill, { type: "fill", answers: { age: "  21  " } });

    expect(result.status).toBe("correct");
  });

  it("accepts alternate answers", () => {
    expect(evaluateExercise(fill, { type: "fill", answers: { age: "VINGT ET UN" } }).status).toBe(
      "correct",
    );
  });

  it("reports incorrect blanks", () => {
    const result = evaluateExercise(fill, { type: "fill", answers: { age: "22" } });

    expect(result.status).toBe("incorrect");
    if (result.status === "incorrect" || result.status === "correct") {
      expect(result.details).toEqual([{ blankId: "age", correct: false }]);
    }
  });

  it("treats an empty answer as incorrect, not invalid", () => {
    const result = evaluateExercise(fill, { type: "fill", answers: {} });

    expect(result.status).toBe("incorrect");
    expect(result.correct).toBe(false);
  });
});

describe("debug evaluation", () => {
  it("compares the selected line", () => {
    expect(evaluateExercise(debug, { type: "debug", selectedOptionId: "a" }).status).toBe(
      "correct",
    );
    expect(evaluateExercise(debug, { type: "debug", selectedOptionId: "b" }).status).toBe(
      "incorrect",
    );
  });
});

describe("invalid inputs", () => {
  it("rejects an invalid definition", () => {
    const result = evaluateExercise(
      { ...quiz, xp: 0 },
      {
        type: "quiz",
        selectedOptionIds: ["a"],
      },
    );

    expect(result.status).toBe("invalid_definition");
  });

  it("rejects a malformed answer without throwing", () => {
    const result = evaluateExercise(quiz, "pas une réponse");

    expect(result.status).toBe("invalid_answer");
    expect(result.correct).toBe(false);
  });

  it("rejects a mismatched answer type", () => {
    const result = evaluateExercise(quiz, { type: "predict", selectedOptionId: "a" });

    expect(result.status).toBe("invalid_answer");
    if (result.status === "invalid_answer") {
      expect(result.reason).toBe("type_mismatch");
    }
  });

  it("never throws for any empty answer shape", () => {
    const answers = [
      { type: "quiz", selectedOptionIds: [] },
      { type: "predict", selectedOptionId: "" },
      { type: "parsons", orderedLineIds: [] },
      { type: "fill", answers: {} },
      { type: "debug", selectedOptionId: "" },
    ];

    for (const answer of answers) {
      expect(() => evaluateExercise(quiz, answer)).not.toThrow();
      expect(evaluateExercise(quiz, answer).correct).toBe(false);
    }
  });
});
