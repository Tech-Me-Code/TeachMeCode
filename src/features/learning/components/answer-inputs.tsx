"use client";

import { useTranslations } from "next-intl";
import { JavaCodeBlock } from "@/features/catalog/components/java-code-block";
import type { ExerciseAnswer } from "@/domain/exercises/answers";
import type { PlayerExercise } from "../queries";

type AnswerInputProps = {
  exercise: PlayerExercise;
  answer: ExerciseAnswer;
  onChange: (answer: ExerciseAnswer) => void;
  disabled: boolean;
};

function QuizInput({ exercise, answer, onChange, disabled }: AnswerInputProps) {
  const t = useTranslations("exercise");

  if (exercise.type !== "quiz" || answer.type !== "quiz") {
    return null;
  }

  const multiple = exercise.payload.multiple;

  return (
    <fieldset className="flex flex-col gap-3" disabled={disabled}>
      <legend className="text-muted-foreground mb-2 text-sm">
        {multiple ? t("selectMultiple") : t("selectOne")}
      </legend>
      {exercise.payload.options.map((option) => {
        const checked = answer.selectedOptionIds.includes(option.id);

        return (
          <label
            key={option.id}
            className="border-border/70 hover:bg-muted/40 flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 text-sm"
          >
            <input
              type={multiple ? "checkbox" : "radio"}
              name={`quiz-${exercise.id}`}
              checked={checked}
              onChange={() => {
                if (multiple) {
                  onChange({
                    type: "quiz",
                    selectedOptionIds: checked
                      ? answer.selectedOptionIds.filter((id) => id !== option.id)
                      : [...answer.selectedOptionIds, option.id],
                  });
                } else {
                  onChange({ type: "quiz", selectedOptionIds: [option.id] });
                }
              }}
              className="mt-0.5 size-4"
            />
            <span>{option.text}</span>
          </label>
        );
      })}
    </fieldset>
  );
}

function PredictInput({ exercise, answer, onChange, disabled }: AnswerInputProps) {
  const t = useTranslations("exercise");

  if (exercise.type !== "predict" || answer.type !== "predict") {
    return null;
  }

  return (
    <div className="flex flex-col gap-4">
      <JavaCodeBlock code={exercise.payload.code} verifiedLabel="" codeLabel={t("code")} />
      <fieldset className="flex flex-col gap-3" disabled={disabled}>
        <legend className="text-muted-foreground mb-2 text-sm">{t("selectOne")}</legend>
        {exercise.payload.options.map((option) => (
          <label
            key={option.id}
            className="border-border/70 hover:bg-muted/40 flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 text-sm"
          >
            <input
              type="radio"
              name={`predict-${exercise.id}`}
              checked={answer.selectedOptionId === option.id}
              onChange={() => onChange({ type: "predict", selectedOptionId: option.id })}
              className="mt-0.5 size-4"
            />
            <span>{option.text}</span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}

function DebugInput({ exercise, answer, onChange, disabled }: AnswerInputProps) {
  const t = useTranslations("exercise");

  if (exercise.type !== "debug" || answer.type !== "debug") {
    return null;
  }

  return (
    <div className="flex flex-col gap-4">
      <JavaCodeBlock code={exercise.payload.code} verifiedLabel="" codeLabel={t("code")} />
      <p className="text-sm font-medium">{exercise.payload.question}</p>
      <fieldset className="flex flex-col gap-3" disabled={disabled}>
        <legend className="text-muted-foreground mb-2 text-sm">{t("chooseLine")}</legend>
        {exercise.payload.options.map((option) => (
          <label
            key={option.id}
            className="border-border/70 hover:bg-muted/40 flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 text-sm"
          >
            <input
              type="radio"
              name={`debug-${exercise.id}`}
              checked={answer.selectedOptionId === option.id}
              onChange={() => onChange({ type: "debug", selectedOptionId: option.id })}
              className="mt-0.5 size-4"
            />
            <span>{option.text}</span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}

function FillInput({ exercise, answer, onChange, disabled }: AnswerInputProps) {
  const t = useTranslations("exercise");

  if (exercise.type !== "fill" || answer.type !== "fill") {
    return null;
  }

  const parts: Array<{ type: "text"; value: string } | { type: "blank"; id: string }> = [];
  const pattern = /\{\{([a-z0-9][a-z0-9-]*)\}\}/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(exercise.payload.template)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: "text", value: exercise.payload.template.slice(lastIndex, match.index) });
    }
    parts.push({ type: "blank", id: match[1]! });
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < exercise.payload.template.length) {
    parts.push({ type: "text", value: exercise.payload.template.slice(lastIndex) });
  }

  let blankIndex = 0;

  return (
    <div className="border-border/70 bg-muted/30 overflow-x-auto rounded-lg border p-4 font-mono text-sm leading-loose whitespace-pre-wrap">
      {parts.map((part, index) => {
        if (part.type === "text") {
          return <span key={index}>{part.value}</span>;
        }

        blankIndex += 1;
        const blank = exercise.payload.blanks.find((item) => item.id === part.id);

        return (
          <input
            key={`${part.id}-${index}`}
            aria-label={t("fillBlank", { index: blankIndex })}
            value={answer.answers[part.id] ?? ""}
            onChange={(event) =>
              onChange({
                type: "fill",
                answers: { ...answer.answers, [part.id]: event.target.value },
              })
            }
            disabled={disabled}
            size={Math.max(6, part.id.length + 2)}
            autoComplete="off"
            spellCheck={false}
            className="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 mx-1 inline-block h-7 rounded border px-2 align-middle font-mono text-sm focus-visible:ring-[3px] focus-visible:outline-none"
            data-case-sensitive={blank?.caseSensitive ? "true" : "false"}
          />
        );
      })}
    </div>
  );
}

function ParsonsInput({ exercise, answer, onChange, disabled }: AnswerInputProps) {
  const t = useTranslations("exercise");

  if (exercise.type !== "parsons" || answer.type !== "parsons") {
    return null;
  }

  const orderedLineIds = answer.orderedLineIds;
  const lines = new Map(
    [...exercise.payload.lines, ...exercise.payload.distractors].map((line) => [line.id, line]),
  );
  const available = [...exercise.payload.lines, ...exercise.payload.distractors].filter(
    (line) => !orderedLineIds.includes(line.id),
  );

  function update(order: string[]) {
    onChange({ type: "parsons", orderedLineIds: order });
  }

  function move(index: number, delta: number) {
    const next = [...orderedLineIds];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    const [item] = next.splice(index, 1);
    if (item) next.splice(target, 0, item);
    update(next);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section aria-labelledby={`parsons-available-${exercise.id}`} className="flex flex-col gap-3">
        <h3 id={`parsons-available-${exercise.id}`} className="text-sm font-semibold">
          {t("parsonsAvailable")}
        </h3>
        {available.length === 0 ? (
          <p className="text-muted-foreground text-sm">{t("parsonsEmpty")}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {available.map((line) => (
              <li key={line.id}>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => update([...orderedLineIds, line.id])}
                  className="border-border/70 hover:bg-muted/40 flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left font-mono text-xs disabled:opacity-50"
                >
                  <code className="whitespace-pre">{line.text}</code>
                  <span className="text-muted-foreground shrink-0 text-xs">{t("parsonsAdd")}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby={`parsons-program-${exercise.id}`} className="flex flex-col gap-3">
        <h3 id={`parsons-program-${exercise.id}`} className="text-sm font-semibold">
          {t("parsonsProgram")}
        </h3>
        <ol aria-live="polite" className="flex flex-col gap-2">
          {orderedLineIds.map((id, index) => {
            const line = lines.get(id);
            if (!line) return null;

            return (
              <li key={`${id}-${index}`} className="border-border/70 rounded-lg border p-3">
                <code className="block font-mono text-xs whitespace-pre">{line.text}</code>
                <div className="mt-2 flex flex-wrap gap-1">
                  <button
                    type="button"
                    disabled={disabled || index === 0}
                    onClick={() => move(index, -1)}
                    className="text-muted-foreground hover:text-foreground rounded px-2 py-1 text-xs disabled:opacity-40"
                  >
                    {t("parsonsUp")}
                  </button>
                  <button
                    type="button"
                    disabled={disabled || index === orderedLineIds.length - 1}
                    onClick={() => move(index, 1)}
                    className="text-muted-foreground hover:text-foreground rounded px-2 py-1 text-xs disabled:opacity-40"
                  >
                    {t("parsonsDown")}
                  </button>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => update(orderedLineIds.filter((lineId) => lineId !== id))}
                    className="text-muted-foreground hover:text-foreground rounded px-2 py-1 text-xs disabled:opacity-40"
                  >
                    {t("parsonsRemove")}
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
        {orderedLineIds.length === 0 ? (
          <p className="text-muted-foreground text-sm">{t("parsonsEmpty")}</p>
        ) : null}
      </section>
    </div>
  );
}

export function ExerciseAnswerInput(props: AnswerInputProps) {
  switch (props.exercise.type) {
    case "quiz":
      return <QuizInput {...props} />;
    case "predict":
      return <PredictInput {...props} />;
    case "debug":
      return <DebugInput {...props} />;
    case "fill":
      return <FillInput {...props} />;
    case "parsons":
      return <ParsonsInput {...props} />;
  }
}
