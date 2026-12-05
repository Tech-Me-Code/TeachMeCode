"use client";

import { useRef, useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ExerciseAnswer } from "@/domain/exercises/answers";
import type { AttemptFeedback, LessonExerciseState } from "@/features/learning/attempts";
import type { PlayerExercise } from "@/features/learning/queries";
import { submitAttemptAction } from "../actions";
import { ExerciseAnswerInput } from "./answer-inputs";
import { ExerciseFeedback } from "./exercise-feedback";
import { initialAnswer } from "../player-utils";

export type ExercisePlayerContext = {
  courseVersionId: string;
  courseSlug: string;
  lessonId: string;
  nextLessonHref?: string;
};

export function ExercisePlayer({
  exercise,
  initialState,
  context,
  showHints,
}: {
  exercise: PlayerExercise;
  initialState: LessonExerciseState;
  context: ExercisePlayerContext;
  showHints: boolean;
}) {
  const t = useTranslations("exercise");
  const [answer, setAnswer] = useState<ExerciseAnswer>(() => initialAnswer(exercise));
  const [result, setResult] = useState<AttemptFeedback | null>(null);
  const [lessonCompleted, setLessonCompleted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [solved, setSolved] = useState(initialState.solved);
  const [xpEarned, setXpEarned] = useState(initialState.xpEarned);
  const [revealedHints, setRevealedHints] = useState<number[]>([]);
  const [solutionViewed, setSolutionViewed] = useState(false);
  const [pending, startTransition] = useTransition();
  const feedbackRef = useRef<HTMLDivElement>(null);

  function submit() {
    setError(null);

    startTransition(async () => {
      const response = await submitAttemptAction({
        exerciseVersionId: exercise.id,
        courseVersionId: context.courseVersionId,
        lessonId: context.lessonId,
        answer,
        hintsUsed: revealedHints,
        solutionViewed,
      });

      if (!response.ok) {
        setError(response.message);
        return;
      }

      setResult(response.feedback);
      setSolved((current) => current || response.feedback.correct);
      setXpEarned((current) => current + response.xpAwarded);
      setLessonCompleted((current) => current || response.lessonCompleted);

      if (response.feedback.solution) {
        setSolutionViewed(true);
      }

      requestAnimationFrame(() => feedbackRef.current?.focus());
    });
  }

  return (
    <Card
      className="border-border/70 my-8"
      data-exercise-type={exercise.type}
      aria-labelledby={`exercise-title-${exercise.id}`}
    >
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">{t("badge")}</Badge>
          <Badge variant="secondary">{t(`types.${exercise.type}`)}</Badge>
          <span className="text-muted-foreground text-xs">
            {t("difficulty", { level: exercise.difficulty })}
          </span>
          <span className="text-muted-foreground text-xs">{t("xp", { xp: exercise.xp })}</span>
          {solved ? <Badge variant="secondary">{t("solved")}</Badge> : null}
        </div>
        <CardTitle
          id={`exercise-title-${exercise.id}`}
          role="heading"
          aria-level={3}
          className="mt-2"
        >
          {exercise.title}
        </CardTitle>
        <p className="text-muted-foreground text-sm leading-relaxed">{exercise.prompt}</p>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {solved ? (
          <p className="text-muted-foreground text-xs">
            {t("alreadySolvedHint")} {xpEarned > 0 ? `(${t("xp", { xp: xpEarned })})` : null}
          </p>
        ) : null}

        <ExerciseAnswerInput
          exercise={exercise}
          answer={answer}
          onChange={setAnswer}
          disabled={pending}
        />

        {error ? (
          <Alert variant="destructive" role="alert">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" onClick={submit} disabled={pending} aria-busy={pending}>
            {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
            {pending ? t("submitting") : result ? t("retry") : t("submit")}
          </Button>
        </div>

        {showHints && exercise.hints.length > 0 ? (
          <section aria-labelledby={`hints-${exercise.id}`} className="flex flex-col gap-2">
            <h3 id={`hints-${exercise.id}`} className="text-sm font-semibold">
              {t("hints")}
            </h3>
            <ol className="flex flex-col gap-2">
              {exercise.hints.map((hint) => {
                const revealed = revealedHints.includes(hint.order);

                return (
                  <li key={hint.order}>
                    {revealed ? (
                      <div className="border-border/70 bg-muted/30 rounded-lg border p-3 text-sm">
                        <p className="text-muted-foreground mb-1 text-xs font-semibold">
                          {t("hintLabel", { order: hint.order })}
                        </p>
                        <p>{hint.text}</p>
                      </div>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setRevealedHints((current) =>
                            current.includes(hint.order)
                              ? current
                              : [...current, hint.order].sort((a, b) => a - b),
                          )
                        }
                      >
                        {t("showHint", { order: hint.order })}
                      </Button>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        ) : null}

        <div ref={feedbackRef} tabIndex={-1} className="focus:outline-none">
          {result ? (
            <ExerciseFeedback
              exercise={exercise}
              result={result}
              lessonCompleted={lessonCompleted}
              nextLessonHref={context.nextLessonHref}
            />
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
