import { z } from "zod";
import { languageIdSchema } from "@/domain/languages/registry";
import {
  attributionSchema,
  contentKeySchema,
  licenseSchema,
  optionIdSchema,
} from "@/domain/content/common";
import { CONTENT_LIMITS } from "@/domain/content/limits";

export const EXERCISE_TYPES = ["quiz", "predict", "parsons", "fill", "debug"] as const;

export const exerciseTypeSchema = z.enum(EXERCISE_TYPES);

export type ExerciseType = z.infer<typeof exerciseTypeSchema>;

export type SolutionPolicy = "after_attempt" | "after_correct" | "always";

const hintSchema = z.strictObject({
  order: z.number().int().min(1).max(CONTENT_LIMITS.hintsMax),
  text: z.string().min(1).max(CONTENT_LIMITS.hintTextMaxLength),
});

export const hintsSchema = z
  .array(hintSchema)
  .min(CONTENT_LIMITS.hintsMin)
  .max(CONTENT_LIMITS.hintsMax)
  .superRefine((hints, ctx) => {
    const orders = hints.map((hint) => hint.order);
    const seen = new Set<number>();

    for (const order of orders) {
      if (seen.has(order)) {
        ctx.addIssue({
          code: "custom",
          message: `Ordre d'indice dupliqué : ${order}`,
          path: [],
        });
      }
      seen.add(order);
    }

    const sorted = [...orders].sort((a, b) => a - b);
    for (const [index, order] of sorted.entries()) {
      if (order !== index + 1) {
        ctx.addIssue({
          code: "custom",
          message: "Les indices doivent être numérotés de 1 à n, sans trou.",
          path: [],
        });
        break;
      }
    }
  });

export type Hint = z.infer<typeof hintSchema>;

export const exerciseFeedbackSchema = z.strictObject({
  correct: z.string().min(1).max(CONTENT_LIMITS.feedbackMaxLength),
  incorrect: z.string().min(1).max(CONTENT_LIMITS.feedbackMaxLength),
  byOption: z
    .record(optionIdSchema, z.string().min(1).max(CONTENT_LIMITS.feedbackMaxLength))
    .optional(),
});

export type ExerciseFeedback = z.infer<typeof exerciseFeedbackSchema>;

const optionSchema = z.strictObject({
  id: optionIdSchema,
  text: z.string().min(1).max(CONTENT_LIMITS.optionTextMaxLength),
});

export type ExerciseOption = z.infer<typeof optionSchema>;

const optionsSchema = z
  .array(optionSchema)
  .min(CONTENT_LIMITS.optionsMin)
  .max(CONTENT_LIMITS.optionsMax)
  .superRefine((options, ctx) => {
    const seen = new Set<string>();

    for (const option of options) {
      if (seen.has(option.id)) {
        ctx.addIssue({
          code: "custom",
          message: `Identifiant d'option dupliqué : ${option.id}`,
          path: [],
        });
      }
      seen.add(option.id);
    }
  });

const baseShape = {
  schemaVersion: z.literal(1),
  key: contentKeySchema,
  languageId: languageIdSchema,
  title: z.string().min(1).max(CONTENT_LIMITS.titleMaxLength),
  prompt: z.string().min(1).max(CONTENT_LIMITS.promptMaxLength),
  difficulty: z.number().int().min(1).max(5),
  tags: z
    .array(z.string().min(1).max(CONTENT_LIMITS.tagMaxLength))
    .max(CONTENT_LIMITS.tagsMax)
    .default([]),
  hints: hintsSchema,
  feedback: exerciseFeedbackSchema,
  solutionPolicy: z.enum(["after_attempt", "after_correct", "always"]).optional(),
  xp: z.number().int().min(CONTENT_LIMITS.xpMin).max(CONTENT_LIMITS.xpMax),
  license: licenseSchema,
  attribution: attributionSchema,
};

function addOptionReferenceIssues(
  ctx: z.RefinementCtx,
  optionIds: readonly string[],
  referenced: readonly string[],
  path: (string | number)[],
): void {
  const known = new Set(optionIds);

  for (const id of referenced) {
    if (!known.has(id)) {
      ctx.addIssue({
        code: "custom",
        message: `Option inconnue : ${id}`,
        path,
      });
    }
  }
}

function addFeedbackOptionIssues(
  ctx: z.RefinementCtx,
  optionIds: readonly string[],
  byOption: Record<string, string> | undefined,
): void {
  if (!byOption) {
    return;
  }

  addOptionReferenceIssues(ctx, optionIds, Object.keys(byOption), ["feedback", "byOption"]);
}

export const quizExerciseSchema = z
  .strictObject({
    ...baseShape,
    type: z.literal("quiz"),
    payload: z.strictObject({
      options: optionsSchema,
      multiple: z.boolean(),
    }),
    solution: z.strictObject({
      correctOptionIds: z.array(optionIdSchema).min(1).max(CONTENT_LIMITS.optionsMax),
    }),
  })
  .superRefine((exercise, ctx) => {
    const optionIds = exercise.payload.options.map((option) => option.id);
    const correctIds = exercise.solution.correctOptionIds;

    addOptionReferenceIssues(ctx, optionIds, correctIds, ["solution", "correctOptionIds"]);

    if (new Set(correctIds).size !== correctIds.length) {
      ctx.addIssue({
        code: "custom",
        message: "Les réponses correctes d'un quiz doivent être uniques.",
        path: ["solution", "correctOptionIds"],
      });
    }

    if (!exercise.payload.multiple && correctIds.length !== 1) {
      ctx.addIssue({
        code: "custom",
        message: "Un quiz à choix unique doit avoir exactement une réponse correcte.",
        path: ["solution", "correctOptionIds"],
      });
    }

    if (exercise.payload.multiple && correctIds.length < 2) {
      ctx.addIssue({
        code: "custom",
        message: "Un quiz à choix multiple doit avoir au moins deux réponses correctes.",
        path: ["solution", "correctOptionIds"],
      });
    }

    addFeedbackOptionIssues(ctx, optionIds, exercise.feedback.byOption);
  });

export const predictExerciseSchema = z
  .strictObject({
    ...baseShape,
    type: z.literal("predict"),
    payload: z.strictObject({
      code: z.string().min(1).max(CONTENT_LIMITS.codeMaxLength),
      options: optionsSchema,
    }),
    solution: z.strictObject({
      correctOptionId: optionIdSchema,
      explanation: z.string().min(1).max(CONTENT_LIMITS.explanationMaxLength),
    }),
  })
  .superRefine((exercise, ctx) => {
    const optionIds = exercise.payload.options.map((option) => option.id);

    addOptionReferenceIssues(
      ctx,
      optionIds,
      [exercise.solution.correctOptionId],
      ["solution", "correctOptionId"],
    );
    addFeedbackOptionIssues(ctx, optionIds, exercise.feedback.byOption);
  });

export const parsonsLineSchema = z.strictObject({
  id: optionIdSchema,
  text: z.string().min(1).max(CONTENT_LIMITS.optionTextMaxLength),
});

export const parsonsExerciseSchema = z
  .strictObject({
    ...baseShape,
    type: z.literal("parsons"),
    payload: z.strictObject({
      lines: z
        .array(parsonsLineSchema)
        .min(CONTENT_LIMITS.parsonsLinesMin)
        .max(CONTENT_LIMITS.parsonsLinesMax),
      distractors: z.array(parsonsLineSchema).max(CONTENT_LIMITS.parsonsDistractorsMax).default([]),
    }),
    solution: z.strictObject({
      order: z.array(optionIdSchema).min(CONTENT_LIMITS.parsonsLinesMin),
    }),
  })
  .superRefine((exercise, ctx) => {
    const lineIds = exercise.payload.lines.map((line) => line.id);
    const distractorIds = exercise.payload.distractors.map((line) => line.id);
    const allIds = [...lineIds, ...distractorIds];

    if (new Set(allIds).size !== allIds.length) {
      ctx.addIssue({
        code: "custom",
        message: "Les lignes et distracteurs Parsons doivent avoir des identifiants uniques.",
        path: ["payload"],
      });
    }

    const order = exercise.solution.order;
    if (order.length !== lineIds.length) {
      ctx.addIssue({
        code: "custom",
        message: "L'ordre Parsons doit contenir exactement toutes les lignes, sans distracteur.",
        path: ["solution", "order"],
      });
    }

    if (new Set(order).size !== order.length) {
      ctx.addIssue({
        code: "custom",
        message: "L'ordre Parsons ne doit pas répéter une ligne.",
        path: ["solution", "order"],
      });
    }

    const orderSet = new Set(order);
    for (const lineId of lineIds) {
      if (!orderSet.has(lineId)) {
        ctx.addIssue({
          code: "custom",
          message: `Ligne absente de l'ordre Parsons : ${lineId}`,
          path: ["solution", "order"],
        });
      }
    }

    for (const id of order) {
      if (!lineIds.includes(id)) {
        ctx.addIssue({
          code: "custom",
          message: `L'ordre Parsons contient un identifiant inconnu ou un distracteur : ${id}`,
          path: ["solution", "order"],
        });
      }
    }
  });

export const fillBlankSchema = z.strictObject({
  id: optionIdSchema,
  caseSensitive: z.boolean().default(false),
  trim: z.boolean().default(true),
});

export const fillExerciseSchema = z
  .strictObject({
    ...baseShape,
    type: z.literal("fill"),
    payload: z.strictObject({
      template: z.string().min(1).max(CONTENT_LIMITS.codeMaxLength),
      blanks: z
        .array(fillBlankSchema)
        .min(CONTENT_LIMITS.fillBlanksMin)
        .max(CONTENT_LIMITS.fillBlanksMax),
    }),
    solution: z.strictObject({
      answers: z.record(
        optionIdSchema,
        z
          .array(z.string().min(1).max(CONTENT_LIMITS.answerMaxLength))
          .min(1)
          .max(CONTENT_LIMITS.fillAnswersMax),
      ),
    }),
  })
  .superRefine((exercise, ctx) => {
    const blanks = exercise.payload.blanks;
    const blankIds = blanks.map((blank) => blank.id);

    if (new Set(blankIds).size !== blankIds.length) {
      ctx.addIssue({
        code: "custom",
        message: "Les trous doivent avoir des identifiants uniques.",
        path: ["payload", "blanks"],
      });
    }

    const placeholders = [
      ...exercise.payload.template.matchAll(/\{\{([a-z0-9][a-z0-9-]*)\}\}/g),
    ].map((match) => match[1]!);

    if (placeholders.length === 0) {
      ctx.addIssue({
        code: "custom",
        message: "Le modèle fill doit contenir au moins un trou {{id}}.",
        path: ["payload", "template"],
      });
    }

    const blankIdSet = new Set(blankIds);
    for (const placeholder of new Set(placeholders)) {
      if (!blankIdSet.has(placeholder)) {
        ctx.addIssue({
          code: "custom",
          message: `Trou non déclaré dans blanks : ${placeholder}`,
          path: ["payload", "template"],
        });
      }
    }

    for (const blankId of blankIds) {
      if (!placeholders.includes(blankId)) {
        ctx.addIssue({
          code: "custom",
          message: `Trou déclaré mais absent du modèle : ${blankId}`,
          path: ["payload", "template"],
        });
      }
    }

    const answerKeys = Object.keys(exercise.solution.answers);
    for (const key of answerKeys) {
      if (!blankIdSet.has(key)) {
        ctx.addIssue({
          code: "custom",
          message: `Réponse fournie pour un trou inconnu : ${key}`,
          path: ["solution", "answers"],
        });
      }
    }

    for (const blankId of blankIds) {
      if (!answerKeys.includes(blankId)) {
        ctx.addIssue({
          code: "custom",
          message: `Aucune réponse acceptée pour le trou : ${blankId}`,
          path: ["solution", "answers"],
        });
      }
    }
  });

export const debugExerciseSchema = z
  .strictObject({
    ...baseShape,
    type: z.literal("debug"),
    payload: z.strictObject({
      code: z.string().min(1).max(CONTENT_LIMITS.codeMaxLength),
      question: z.string().min(1).max(CONTENT_LIMITS.questionMaxLength),
      options: optionsSchema,
    }),
    solution: z.strictObject({
      correctOptionId: optionIdSchema,
      explanation: z.string().min(1).max(CONTENT_LIMITS.explanationMaxLength),
    }),
  })
  .superRefine((exercise, ctx) => {
    const optionIds = exercise.payload.options.map((option) => option.id);

    addOptionReferenceIssues(
      ctx,
      optionIds,
      [exercise.solution.correctOptionId],
      ["solution", "correctOptionId"],
    );
    addFeedbackOptionIssues(ctx, optionIds, exercise.feedback.byOption);
  });

export const exerciseDefinitionSchema = z.discriminatedUnion("type", [
  quizExerciseSchema,
  predictExerciseSchema,
  parsonsExerciseSchema,
  fillExerciseSchema,
  debugExerciseSchema,
]);

export type ExerciseDefinition = z.infer<typeof exerciseDefinitionSchema>;
export type QuizExercise = z.infer<typeof quizExerciseSchema>;
export type PredictExercise = z.infer<typeof predictExerciseSchema>;
export type ParsonsExercise = z.infer<typeof parsonsExerciseSchema>;
export type FillExercise = z.infer<typeof fillExerciseSchema>;
export type DebugExercise = z.infer<typeof debugExerciseSchema>;

export function parseExerciseDefinition(input: unknown) {
  return exerciseDefinitionSchema.safeParse(input);
}
