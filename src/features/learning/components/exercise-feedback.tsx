"use client";

import Link from "next/link";
import { CircleAlert, CircleCheck, CircleX } from "lucide-react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import type { AttemptFeedback } from "@/features/learning/attempts";
import type { PlayerExercise } from "@/features/learning/queries";

function optionText(exercise: PlayerExercise, id: string): string {
  if ("options" in exercise.payload) {
    return exercise.payload.options.find((option) => option.id === id)?.text ?? id;
  }

  return id;
}

function lineText(exercise: PlayerExercise, id: string): string {
  if (exercise.type === "parsons") {
    return (
      [...exercise.payload.lines, ...exercise.payload.distractors].find((line) => line.id === id)
        ?.text ?? id
    );
  }

  return id;
}

function SolutionBlock({
  exercise,
  result,
}: {
  exercise: PlayerExercise;
  result: AttemptFeedback;
}) {
  const t = useTranslations("exercise");
  const solution = result.solution;

  if (!solution) {
    return null;
  }

  return (
    <div className="border-border/70 mt-4 rounded-lg border p-4">
      <p className="mb-2 text-sm font-semibold">{t("solution")}</p>

      {solution.type === "quiz" ? (
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {solution.correctOptionIds.map((id) => (
            <li key={id}>{optionText(exercise, id)}</li>
          ))}
        </ul>
      ) : null}

      {solution.type === "predict" || solution.type === "debug" ? (
        <p className="text-sm">{optionText(exercise, solution.correctOptionId)}</p>
      ) : null}

      {solution.type === "parsons" ? (
        <ol className="list-decimal space-y-1 pl-5 font-mono text-xs">
          {solution.order.map((id) => (
            <li key={id}>
              <code className="whitespace-pre">{lineText(exercise, id)}</code>
            </li>
          ))}
        </ol>
      ) : null}

      {solution.type === "fill" ? (
        <ul className="space-y-1 text-sm">
          {Object.entries(solution.answers).map(([blankId, answers]) => (
            <li key={blankId}>
              <span className="font-mono">{blankId}</span> :{" "}
              <span className="font-medium">{answers.join(" / ")}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function ExerciseFeedback({
  exercise,
  result,
  lessonCompleted,
  nextLessonHref,
}: {
  exercise: PlayerExercise;
  result: AttemptFeedback;
  lessonCompleted: boolean;
  nextLessonHref?: string;
}) {
  const t = useTranslations("exercise");
  const correct = result.status === "correct";
  const invalid = result.status === "invalid_answer";

  const Icon = correct ? CircleCheck : invalid ? CircleAlert : CircleX;
  const title = correct ? t("correct") : invalid ? t("invalidAnswer") : t("incorrect");
  const classes = correct
    ? "border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-50"
    : invalid
      ? "border-sky-300 bg-sky-50 text-sky-950 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-50"
      : "border-red-300 bg-red-50 text-red-950 dark:border-red-800 dark:bg-red-950/40 dark:text-red-50";

  return (
    <div className="mt-6 flex flex-col gap-3" role="status" aria-live="polite">
      <div className={`rounded-lg border p-4 ${classes}`}>
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Icon className="size-4" aria-hidden="true" />
          {title}
        </p>
        <p className="mt-2 text-sm leading-relaxed">{result.feedback}</p>
        {result.explanation ? (
          <p className="mt-2 text-sm leading-relaxed">
            <span className="font-semibold">{t("explanation")} : </span>
            {result.explanation}
          </p>
        ) : null}
      </div>

      <SolutionBlock exercise={exercise} result={result} />

      {lessonCompleted ? (
        <div className="border-border/70 flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4">
          <Badge variant="secondary">{t("lessonCompleted")}</Badge>
          {nextLessonHref ? (
            <Link
              className="text-primary text-sm underline underline-offset-4"
              href={nextLessonHref}
            >
              {t("continue")}
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
