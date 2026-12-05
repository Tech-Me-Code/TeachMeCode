import { exerciseDefinitionSchema } from "./schema";
import type {
  DebugExercise,
  ExerciseDefinition,
  ExerciseType,
  FillExercise,
  ParsonsExercise,
  PredictExercise,
  QuizExercise,
} from "./schema";
import {
  exerciseAnswerSchema,
  type DebugAnswer,
  type FillAnswer,
  type ParsonsAnswer,
  type PredictAnswer,
  type QuizAnswer,
} from "./answers";

export type QuizSolution = {
  type: "quiz";
  correctOptionIds: string[];
};

export type PredictSolution = {
  type: "predict";
  correctOptionId: string;
  explanation: string;
};

export type ParsonsSolution = {
  type: "parsons";
  order: string[];
};

export type FillSolution = {
  type: "fill";
  answers: Record<string, string[]>;
};

export type DebugSolution = {
  type: "debug";
  correctOptionId: string;
  explanation: string;
};

export type ExerciseSolution =
  QuizSolution | PredictSolution | ParsonsSolution | FillSolution | DebugSolution;

export type FillBlankResult = {
  blankId: string;
  correct: boolean;
};

export type ExerciseEvaluation =
  | {
      status: "correct";
      correct: true;
      feedback: string;
      explanation?: string;
      solution: ExerciseSolution;
      details?: FillBlankResult[];
    }
  | {
      status: "incorrect";
      correct: false;
      feedback: string;
      explanation?: string;
      solution: ExerciseSolution;
      details?: FillBlankResult[];
    }
  | {
      status: "invalid_answer";
      correct: false;
      reason: "empty" | "unknown_option" | "type_mismatch" | "invalid_answer";
      feedback: string;
    }
  | {
      status: "invalid_definition";
      correct: false;
      reason: "invalid_definition";
      feedback: string;
      issues: string[];
    };

const INVALID_ANSWER_FEEDBACK = "Réponse invalide. Vérifie ta saisie avant de valider.";
const INVALID_DEFINITION_FEEDBACK = "La définition de cet exercice est invalide.";

function invalidAnswer(
  reason: Extract<ExerciseEvaluation, { status: "invalid_answer" }>["reason"],
) {
  return {
    status: "invalid_answer",
    correct: false,
    reason,
    feedback: INVALID_ANSWER_FEEDBACK,
  } as const;
}

function feedbackFor(
  feedback: ExerciseDefinition["feedback"],
  optionId: string | undefined,
  fallback: string,
): string {
  if (!optionId) {
    return fallback;
  }

  return feedback.byOption?.[optionId] ?? fallback;
}

function evaluateQuiz(definition: QuizExercise, answer: QuizAnswer): ExerciseEvaluation {
  const selected = [...new Set(answer.selectedOptionIds)];

  if (selected.length === 0) {
    return invalidAnswer("empty");
  }

  const optionIds = new Set(definition.payload.options.map((option) => option.id));
  if (selected.some((id) => !optionIds.has(id))) {
    return invalidAnswer("unknown_option");
  }

  const correctIds = new Set(definition.solution.correctOptionIds);
  const correct = selected.length === correctIds.size && selected.every((id) => correctIds.has(id));
  const firstWrong = selected.find((id) => !correctIds.has(id));
  const solution: QuizSolution = {
    type: "quiz",
    correctOptionIds: definition.solution.correctOptionIds,
  };

  if (correct) {
    return {
      status: "correct",
      correct: true,
      feedback: definition.feedback.correct,
      solution,
    };
  }

  return {
    status: "incorrect",
    correct: false,
    feedback: feedbackFor(definition.feedback, firstWrong, definition.feedback.incorrect),
    solution,
  };
}

function evaluatePredict(definition: PredictExercise, answer: PredictAnswer): ExerciseEvaluation {
  const selected = answer.selectedOptionId;

  if (!selected) {
    return invalidAnswer("empty");
  }

  const optionIds = new Set(definition.payload.options.map((option) => option.id));
  if (!optionIds.has(selected)) {
    return invalidAnswer("unknown_option");
  }

  const correct = selected === definition.solution.correctOptionId;
  const solution: PredictSolution = {
    type: "predict",
    correctOptionId: definition.solution.correctOptionId,
    explanation: definition.solution.explanation,
  };

  if (correct) {
    return {
      status: "correct",
      correct: true,
      feedback: definition.feedback.correct,
      explanation: definition.solution.explanation,
      solution,
    };
  }

  return {
    status: "incorrect",
    correct: false,
    feedback: feedbackFor(definition.feedback, selected, definition.feedback.incorrect),
    explanation: definition.solution.explanation,
    solution,
  };
}

function evaluateParsons(definition: ParsonsExercise, answer: ParsonsAnswer): ExerciseEvaluation {
  const order = answer.orderedLineIds;

  if (order.length === 0) {
    return invalidAnswer("empty");
  }

  const knownIds = new Set([
    ...definition.payload.lines.map((line) => line.id),
    ...definition.payload.distractors.map((line) => line.id),
  ]);

  if (order.some((id) => !knownIds.has(id))) {
    return invalidAnswer("unknown_option");
  }

  const correct =
    order.length === definition.solution.order.length &&
    order.every((id, index) => id === definition.solution.order[index]);

  const distractorIds = new Set(definition.payload.distractors.map((line) => line.id));
  const usedDistractor = order.find((id) => distractorIds.has(id));
  const solution: ParsonsSolution = {
    type: "parsons",
    order: definition.solution.order,
  };

  if (correct) {
    return {
      status: "correct",
      correct: true,
      feedback: definition.feedback.correct,
      solution,
    };
  }

  return {
    status: "incorrect",
    correct: false,
    feedback: feedbackFor(definition.feedback, usedDistractor, definition.feedback.incorrect),
    solution,
  };
}

function normalizeFillValue(
  value: string,
  blank: FillExercise["payload"]["blanks"][number],
): string {
  const trimmed = blank.trim ? value.trim() : value;
  return blank.caseSensitive ? trimmed : trimmed.toLowerCase();
}

function evaluateFill(definition: FillExercise, answer: FillAnswer): ExerciseEvaluation {
  const details: FillBlankResult[] = definition.payload.blanks.map((blank) => {
    const raw = answer.answers[blank.id] ?? "";
    const accepted = definition.solution.answers[blank.id] ?? [];
    const normalized = normalizeFillValue(raw, blank);
    const correct = accepted.some(
      (candidate) => normalizeFillValue(candidate, blank) === normalized,
    );

    return { blankId: blank.id, correct };
  });

  const correct = details.every((detail) => detail.correct);
  const solution: FillSolution = {
    type: "fill",
    answers: definition.solution.answers,
  };

  if (correct) {
    return {
      status: "correct",
      correct: true,
      feedback: definition.feedback.correct,
      solution,
      details,
    };
  }

  return {
    status: "incorrect",
    correct: false,
    feedback: definition.feedback.incorrect,
    solution,
    details,
  };
}

function evaluateDebug(definition: DebugExercise, answer: DebugAnswer): ExerciseEvaluation {
  const selected = answer.selectedOptionId;

  if (!selected) {
    return invalidAnswer("empty");
  }

  const optionIds = new Set(definition.payload.options.map((option) => option.id));
  if (!optionIds.has(selected)) {
    return invalidAnswer("unknown_option");
  }

  const correct = selected === definition.solution.correctOptionId;
  const solution: DebugSolution = {
    type: "debug",
    correctOptionId: definition.solution.correctOptionId,
    explanation: definition.solution.explanation,
  };

  if (correct) {
    return {
      status: "correct",
      correct: true,
      feedback: definition.feedback.correct,
      explanation: definition.solution.explanation,
      solution,
    };
  }

  return {
    status: "incorrect",
    correct: false,
    feedback: feedbackFor(definition.feedback, selected, definition.feedback.incorrect),
    explanation: definition.solution.explanation,
    solution,
  };
}

type EvaluatorMap = {
  quiz: (definition: QuizExercise, answer: QuizAnswer) => ExerciseEvaluation;
  predict: (definition: PredictExercise, answer: PredictAnswer) => ExerciseEvaluation;
  parsons: (definition: ParsonsExercise, answer: ParsonsAnswer) => ExerciseEvaluation;
  fill: (definition: FillExercise, answer: FillAnswer) => ExerciseEvaluation;
  debug: (definition: DebugExercise, answer: DebugAnswer) => ExerciseEvaluation;
};

/**
 * Registre des évaluateurs. Ajouter un type d'exercice consiste à ajouter son
 * schéma, son évaluateur ici, son composant et ses tests.
 */
export const EXERCISE_EVALUATORS: EvaluatorMap = {
  quiz: evaluateQuiz,
  predict: evaluatePredict,
  parsons: evaluateParsons,
  fill: evaluateFill,
  debug: evaluateDebug,
};

/**
 * Évalue une réponse à partir d'une définition inconnue.
 *
 * - Une définition invalide est rejetée avec un résultat explicite.
 * - Une réponse invalide produit un feedback, jamais une exception.
 * - La fonction est pure et déterministe : aucun accès UI, DB ou réseau.
 */
export function evaluateExercise(definition: unknown, answer: unknown): ExerciseEvaluation {
  const parsedDefinition = exerciseDefinitionSchema.safeParse(definition);

  if (!parsedDefinition.success) {
    return {
      status: "invalid_definition",
      correct: false,
      reason: "invalid_definition",
      feedback: INVALID_DEFINITION_FEEDBACK,
      issues: parsedDefinition.error.issues.map((issue) => issue.message),
    };
  }

  const parsedAnswer = exerciseAnswerSchema.safeParse(answer);

  if (!parsedAnswer.success) {
    return invalidAnswer("invalid_answer");
  }

  const exercise = parsedDefinition.data;
  const response = parsedAnswer.data;

  switch (exercise.type) {
    case "quiz":
      if (response.type !== "quiz") return invalidAnswer("type_mismatch");
      return evaluateQuiz(exercise, response);
    case "predict":
      if (response.type !== "predict") return invalidAnswer("type_mismatch");
      return evaluatePredict(exercise, response);
    case "parsons":
      if (response.type !== "parsons") return invalidAnswer("type_mismatch");
      return evaluateParsons(exercise, response);
    case "fill":
      if (response.type !== "fill") return invalidAnswer("type_mismatch");
      return evaluateFill(exercise, response);
    case "debug":
      if (response.type !== "debug") return invalidAnswer("type_mismatch");
      return evaluateDebug(exercise, response);
  }
}

export function exerciseTypes(): ExerciseType[] {
  return Object.keys(EXERCISE_EVALUATORS) as ExerciseType[];
}
