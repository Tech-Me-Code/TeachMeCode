"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ExerciseAnswer } from "@/domain/exercises/answers";
import { evaluateExercise, type ExerciseEvaluation } from "@/domain/exercises/engine";
import type { ExerciseDefinition } from "@/domain/exercises/schema";
import type { AttemptFeedback } from "@/features/learning/attempts";
import { ExerciseAnswerInput } from "@/features/learning/components/answer-inputs";
import { ExerciseFeedback } from "@/features/learning/components/exercise-feedback";
import { playerExerciseFromDefinition } from "@/features/learning/queries";
import { initialAnswer } from "@/features/learning/player-utils";

function toAttemptFeedback(evaluation: ExerciseEvaluation): AttemptFeedback {
  if (evaluation.status === "invalid_answer" || evaluation.status === "invalid_definition") {
    return {
      status: "invalid_answer",
      correct: false,
      feedback: evaluation.feedback,
    };
  }

  return {
    status: evaluation.correct ? "correct" : "incorrect",
    correct: evaluation.correct,
    feedback: evaluation.feedback,
    explanation: evaluation.explanation,
    solution: evaluation.solution,
    details: evaluation.details,
  };
}

export function ExercisePreviewPlayer({ definition }: { definition: ExerciseDefinition }) {
  const t = useTranslations("exercise");
  const studio = useTranslations("studio.exercises");
  const exercise = playerExerciseFromDefinition(definition);
  const [answer, setAnswer] = useState<ExerciseAnswer>(() => initialAnswer(exercise));
  const [result, setResult] = useState<AttemptFeedback | null>(null);

  function submit() {
    setResult(toAttemptFeedback(evaluateExercise(definition, answer)));
  }

  return (
    <Card className="border-border/70" data-exercise-type={exercise.type}>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">{t("badge")}</Badge>
          <Badge variant="secondary">{t(`types.${exercise.type}`)}</Badge>
          <span className="text-muted-foreground text-xs">
            {t("difficulty", { level: exercise.difficulty })}
          </span>
          <span className="text-muted-foreground text-xs">{t("xp", { xp: exercise.xp })}</span>
        </div>
        <CardTitle className="mt-2">{exercise.title || studio("untitled")}</CardTitle>
        <p className="text-muted-foreground text-sm leading-relaxed">{exercise.prompt}</p>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Alert>
          <AlertDescription>{studio("previewNotice")}</AlertDescription>
        </Alert>

        <ExerciseAnswerInput
          exercise={exercise}
          answer={answer}
          disabled={false}
          onChange={(next) => {
            setAnswer(next);
            setResult(null);
          }}
        />

        <div>
          <Button type="button" onClick={submit}>
            {t("submit")}
          </Button>
        </div>

        {exercise.hints.length > 0 ? (
          <section aria-labelledby="preview-hints" className="flex flex-col gap-2">
            <h3 id="preview-hints" className="text-sm font-semibold">
              {t("hints")}
            </h3>
            <ol className="list-decimal space-y-2 pl-5 text-sm">
              {exercise.hints.map((hint) => (
                <li key={hint.order}>{hint.text || "—"}</li>
              ))}
            </ol>
          </section>
        ) : null}

        {result ? (
          <ExerciseFeedback exercise={exercise} result={result} lessonCompleted={false} />
        ) : null}
      </CardContent>
    </Card>
  );
}
