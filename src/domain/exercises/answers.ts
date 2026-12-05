import { z } from "zod";
import { optionIdSchema } from "@/domain/content/common";

/**
 * Réponses normalisées envoyées au moteur.
 *
 * Les schémas acceptent volontairement les réponses vides : le moteur doit
 * pouvoir produire un feedback pédagogique sans lever d'exception.
 */
export const quizAnswerSchema = z.strictObject({
  type: z.literal("quiz"),
  selectedOptionIds: z.array(optionIdSchema).max(12),
});

export const predictAnswerSchema = z.strictObject({
  type: z.literal("predict"),
  selectedOptionId: z.string().max(40),
});

export const parsonsAnswerSchema = z.strictObject({
  type: z.literal("parsons"),
  orderedLineIds: z.array(optionIdSchema).max(50),
});

export const fillAnswerSchema = z.strictObject({
  type: z.literal("fill"),
  answers: z.record(optionIdSchema, z.string().max(1000)),
});

export const debugAnswerSchema = z.strictObject({
  type: z.literal("debug"),
  selectedOptionId: z.string().max(40),
});

export const exerciseAnswerSchema = z.discriminatedUnion("type", [
  quizAnswerSchema,
  predictAnswerSchema,
  parsonsAnswerSchema,
  fillAnswerSchema,
  debugAnswerSchema,
]);

export type QuizAnswer = z.infer<typeof quizAnswerSchema>;
export type PredictAnswer = z.infer<typeof predictAnswerSchema>;
export type ParsonsAnswer = z.infer<typeof parsonsAnswerSchema>;
export type FillAnswer = z.infer<typeof fillAnswerSchema>;
export type DebugAnswer = z.infer<typeof debugAnswerSchema>;
export type ExerciseAnswer = z.infer<typeof exerciseAnswerSchema>;

export function parseExerciseAnswer(input: unknown) {
  return exerciseAnswerSchema.safeParse(input);
}
