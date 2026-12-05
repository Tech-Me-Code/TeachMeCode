import { z } from "zod";
import type { Attribution } from "@/domain/content/common";
import { optionIdSchema } from "@/domain/content/common";
import { CONTENT_LIMITS } from "@/domain/content/limits";
import {
  exerciseDefinitionSchema,
  exerciseTypeSchema,
  type ExerciseDefinition,
  type ExerciseType,
} from "./schema";

const draftOptionSchema = z.strictObject({
  id: optionIdSchema,
  text: z.string().max(CONTENT_LIMITS.optionTextMaxLength),
});

const draftHintSchema = z.strictObject({
  order: z.number().int().min(1).max(CONTENT_LIMITS.hintsMax),
  text: z.string().max(CONTENT_LIMITS.hintTextMaxLength),
});

const draftFeedbackSchema = z.strictObject({
  correct: z.string().max(CONTENT_LIMITS.feedbackMaxLength),
  incorrect: z.string().max(CONTENT_LIMITS.feedbackMaxLength),
  byOption: z.record(optionIdSchema, z.string().max(CONTENT_LIMITS.feedbackMaxLength)).optional(),
});

const draftBaseShape = {
  schemaVersion: z.literal(1),
  title: z.string().max(CONTENT_LIMITS.titleMaxLength),
  prompt: z.string().max(CONTENT_LIMITS.promptMaxLength),
  difficulty: z.number().int().min(1).max(5),
  tags: z.array(z.string().max(CONTENT_LIMITS.tagMaxLength)).max(CONTENT_LIMITS.tagsMax),
  xp: z.number().int().min(CONTENT_LIMITS.xpMin).max(CONTENT_LIMITS.xpMax),
  solutionPolicy: z.enum(["after_attempt", "after_correct", "always"]),
  hints: z.array(draftHintSchema).max(CONTENT_LIMITS.hintsMax),
  feedback: draftFeedbackSchema,
};

const optionsDraftSchema = z.array(draftOptionSchema).max(CONTENT_LIMITS.optionsMax);

const quizDraftSchema = z.strictObject({
  ...draftBaseShape,
  type: z.literal("quiz"),
  payload: z.strictObject({
    options: optionsDraftSchema,
    multiple: z.boolean(),
  }),
  solution: z.strictObject({
    correctOptionIds: z.array(optionIdSchema).max(CONTENT_LIMITS.optionsMax),
  }),
});

const predictDraftSchema = z.strictObject({
  ...draftBaseShape,
  type: z.literal("predict"),
  payload: z.strictObject({
    code: z.string().max(CONTENT_LIMITS.codeMaxLength),
    options: optionsDraftSchema,
  }),
  solution: z.strictObject({
    correctOptionId: z.string().max(CONTENT_LIMITS.optionIdMaxLength),
    explanation: z.string().max(CONTENT_LIMITS.explanationMaxLength),
  }),
});

const parsonsDraftSchema = z.strictObject({
  ...draftBaseShape,
  type: z.literal("parsons"),
  payload: z.strictObject({
    lines: z.array(draftOptionSchema).max(CONTENT_LIMITS.parsonsLinesMax),
    distractors: z.array(draftOptionSchema).max(CONTENT_LIMITS.parsonsDistractorsMax),
  }),
});

const fillDraftSchema = z.strictObject({
  ...draftBaseShape,
  type: z.literal("fill"),
  payload: z.strictObject({
    template: z.string().max(CONTENT_LIMITS.codeMaxLength),
    blanks: z
      .array(
        z.strictObject({
          id: optionIdSchema,
          caseSensitive: z.boolean(),
          trim: z.boolean(),
        }),
      )
      .max(CONTENT_LIMITS.fillBlanksMax),
  }),
  solution: z.strictObject({
    answers: z.record(
      optionIdSchema,
      z.array(z.string().max(CONTENT_LIMITS.answerMaxLength)).max(CONTENT_LIMITS.fillAnswersMax),
    ),
  }),
});

const debugDraftSchema = z.strictObject({
  ...draftBaseShape,
  type: z.literal("debug"),
  payload: z.strictObject({
    code: z.string().max(CONTENT_LIMITS.codeMaxLength),
    question: z.string().max(CONTENT_LIMITS.questionMaxLength),
    options: optionsDraftSchema,
  }),
  solution: z.strictObject({
    correctOptionId: z.string().max(CONTENT_LIMITS.optionIdMaxLength),
    explanation: z.string().max(CONTENT_LIMITS.explanationMaxLength),
  }),
});

export const exerciseDraftSchema = z.discriminatedUnion("type", [
  quizDraftSchema,
  predictDraftSchema,
  parsonsDraftSchema,
  fillDraftSchema,
  debugDraftSchema,
]);

export type ExerciseDraft = z.infer<typeof exerciseDraftSchema>;
export type ExerciseDraftOption = z.infer<typeof draftOptionSchema>;

export function newOptionId(): string {
  return `opt-${crypto.randomUUID().slice(0, 8)}`;
}

export function newBlankId(): string {
  return `trou-${crypto.randomUUID().slice(0, 8)}`;
}

function emptyOption(): ExerciseDraftOption {
  return { id: newOptionId(), text: "" };
}

export function createEmptyExerciseDraft(type: ExerciseType): ExerciseDraft {
  const base = {
    schemaVersion: 1 as const,
    title: "",
    prompt: "",
    difficulty: 2,
    tags: [],
    xp: 10,
    solutionPolicy: "after_attempt" as const,
    hints: [{ order: 1, text: "" }],
    feedback: { correct: "", incorrect: "" },
  };

  switch (type) {
    case "quiz":
      return {
        ...base,
        type,
        payload: { options: [emptyOption(), emptyOption()], multiple: false },
        solution: { correctOptionIds: [] },
      };
    case "predict":
      return {
        ...base,
        type,
        payload: { code: "", options: [emptyOption(), emptyOption()] },
        solution: { correctOptionId: "", explanation: "" },
      };
    case "parsons":
      return {
        ...base,
        type,
        payload: { lines: [emptyOption(), emptyOption()], distractors: [] },
      };
    case "fill": {
      const blankId = newBlankId();
      return {
        ...base,
        type,
        payload: {
          template: "",
          blanks: [{ id: blankId, caseSensitive: false, trim: true }],
        },
        solution: { answers: { [blankId]: [""] } },
      };
    }
    case "debug":
      return {
        ...base,
        type,
        payload: { code: "", question: "", options: [emptyOption(), emptyOption()] },
        solution: { correctOptionId: "", explanation: "" },
      };
  }
}

export type ExerciseBuildIssue = {
  path: string;
  message: string;
};

export type BuildExerciseDefinitionResult =
  { ok: true; definition: ExerciseDefinition } | { ok: false; issues: ExerciseBuildIssue[] };

function cleanTags(tags: readonly string[]): string[] {
  return tags.map((tag) => tag.trim()).filter(Boolean);
}

function cleanHints(draft: ExerciseDraft) {
  return draft.hints
    .map((hint) => ({ order: hint.order, text: hint.text.trim() }))
    .sort((a, b) => a.order - b.order);
}

function cleanFeedback(draft: ExerciseDraft) {
  const byOption = draft.feedback.byOption
    ? Object.fromEntries(
        Object.entries(draft.feedback.byOption)
          .map(([key, value]) => [key, value.trim()])
          .filter(([, value]) => Boolean(value)),
      )
    : undefined;

  return {
    correct: draft.feedback.correct.trim(),
    incorrect: draft.feedback.incorrect.trim(),
    ...(byOption && Object.keys(byOption).length > 0 ? { byOption } : {}),
  };
}

function cleanOptions(
  options: readonly { id: string; text: string }[],
): { id: string; text: string }[] {
  return options.map((option) => ({ id: option.id, text: option.text.trim() }));
}

/**
 * Transforme un brouillon partiel en définition complète.
 * La validation finale reste celle de `exerciseDefinitionSchema`.
 */
export function buildExerciseDefinition(
  draft: ExerciseDraft,
  meta: {
    key: string;
    attribution: Attribution;
  },
): BuildExerciseDefinitionResult {
  const common = {
    schemaVersion: 1 as const,
    key: meta.key,
    languageId: "java" as const,
    title: draft.title.trim(),
    prompt: draft.prompt.trim(),
    difficulty: draft.difficulty,
    tags: cleanTags(draft.tags),
    hints: cleanHints(draft),
    feedback: cleanFeedback(draft),
    solutionPolicy: draft.solutionPolicy,
    xp: draft.xp,
    license: "CC-BY-SA-4.0" as const,
    attribution: meta.attribution,
  };

  let candidate: unknown;

  switch (draft.type) {
    case "quiz":
      candidate = {
        ...common,
        type: "quiz",
        payload: {
          options: cleanOptions(draft.payload.options),
          multiple: draft.payload.multiple,
        },
        solution: { correctOptionIds: draft.solution.correctOptionIds },
      };
      break;
    case "predict":
      candidate = {
        ...common,
        type: "predict",
        payload: {
          code: draft.payload.code,
          options: cleanOptions(draft.payload.options),
        },
        solution: {
          correctOptionId: draft.solution.correctOptionId,
          explanation: draft.solution.explanation.trim(),
        },
      };
      break;
    case "parsons":
      candidate = {
        ...common,
        type: "parsons",
        payload: {
          lines: cleanOptions(draft.payload.lines),
          distractors: cleanOptions(draft.payload.distractors),
        },
        solution: {
          order: draft.payload.lines.map((line) => line.id),
        },
      };
      break;
    case "fill":
      candidate = {
        ...common,
        type: "fill",
        payload: {
          template: draft.payload.template,
          blanks: draft.payload.blanks,
        },
        solution: {
          answers: Object.fromEntries(
            draft.payload.blanks.map((blank) => [
              blank.id,
              (draft.solution.answers[blank.id] ?? [""]).map((answer) => answer.trim()),
            ]),
          ),
        },
      };
      break;
    case "debug":
      candidate = {
        ...common,
        type: "debug",
        payload: {
          code: draft.payload.code,
          question: draft.payload.question.trim(),
          options: cleanOptions(draft.payload.options),
        },
        solution: {
          correctOptionId: draft.solution.correctOptionId,
          explanation: draft.solution.explanation.trim(),
        },
      };
      break;
  }

  const parsed = exerciseDefinitionSchema.safeParse(candidate);

  if (!parsed.success) {
    return {
      ok: false,
      issues: parsed.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    };
  }

  return { ok: true, definition: parsed.data };
}

export function exerciseDefinitionToDraft(definition: ExerciseDefinition): ExerciseDraft {
  const common = {
    schemaVersion: 1 as const,
    title: definition.title,
    prompt: definition.prompt,
    difficulty: definition.difficulty,
    tags: definition.tags,
    xp: definition.xp,
    solutionPolicy: definition.solutionPolicy ?? "after_attempt",
    hints: definition.hints,
    feedback: definition.feedback,
  };

  switch (definition.type) {
    case "quiz":
      return {
        ...common,
        type: "quiz",
        payload: definition.payload,
        solution: definition.solution,
      };
    case "predict":
      return {
        ...common,
        type: "predict",
        payload: definition.payload,
        solution: definition.solution,
      };
    case "parsons":
      return {
        ...common,
        type: "parsons",
        payload: {
          lines: definition.payload.lines,
          distractors: definition.payload.distractors,
        },
      };
    case "fill":
      return {
        ...common,
        type: "fill",
        payload: definition.payload,
        solution: definition.solution,
      };
    case "debug":
      return {
        ...common,
        type: "debug",
        payload: definition.payload,
        solution: definition.solution,
      };
  }
}

export function isExerciseType(value: string): value is ExerciseType {
  return exerciseTypeSchema.safeParse(value).success;
}
