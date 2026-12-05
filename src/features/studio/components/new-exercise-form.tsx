"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { EXERCISE_TYPES, type ExerciseType } from "@/domain/exercises/schema";
import { createExerciseAction, type ExerciseFormState } from "../exercise-actions";

const initialState: ExerciseFormState = { status: "idle" };

export function NewExerciseForm() {
  const t = useTranslations("studio.exercises");
  const exerciseT = useTranslations("exercise");
  const [type, setType] = useState<ExerciseType>("quiz");
  const [state, formAction, pending] = useActionState(createExerciseAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-6">
      {state.status === "error" ? (
        <Alert variant="destructive" role="alert">
          <AlertTitle>{t("error")}</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <fieldset className="flex flex-col gap-3">
        <legend className="text-base font-semibold">{t("type")}</legend>
        <p className="text-muted-foreground text-sm">{t("typeHint")}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {EXERCISE_TYPES.map((option) => (
            <label
              key={option}
              className="border-border/70 has-[:checked]:border-primary has-[:checked]:bg-muted/40 flex cursor-pointer items-start gap-3 rounded-lg border p-4"
            >
              <input
                type="radio"
                name="type"
                value={option}
                checked={type === option}
                onChange={() => setType(option)}
                className="mt-1"
              />
              <span className="flex flex-col gap-1">
                <span className="font-medium">{exerciseT(`types.${option}`)}</span>
                <span className="text-muted-foreground text-xs">
                  {t(`typeDescriptions.${option}`)}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={pending} aria-busy={pending}>
          {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
          {pending ? t("creating") : t("create")}
        </Button>
        <Button asChild variant="ghost">
          <Link href="/studio/exercices">{t("cancel")}</Link>
        </Button>
      </div>
    </form>
  );
}
