"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Loader2, Save } from "lucide-react";
import { useTranslations } from "next-intl";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { buildExerciseDefinition, type ExerciseDraft } from "@/domain/exercises/draft";
import { saveExerciseDraftAction } from "../exercise-actions";

const textareaClassName =
  "border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 min-h-24 w-full rounded-md border px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]";
const selectClassName =
  "border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 h-9 w-full rounded-md border px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px]";

function issuesForPath(issues: { path: string; message: string }[], prefix: string) {
  return issues.filter((issue) => issue.path === prefix || issue.path.startsWith(`${prefix}.`));
}

function PathIssues({ issues }: { issues: { path: string; message: string }[] }) {
  if (issues.length === 0) {
    return null;
  }

  return (
    <ul className="text-destructive space-y-1 text-xs">
      {issues.map((issue) => (
        <li key={`${issue.path}-${issue.message}`}>{issue.message}</li>
      ))}
    </ul>
  );
}

export function ExerciseStudio({
  exerciseId,
  exerciseKey,
  authorName,
  initialRevision,
  initialDocument,
  publishedVersion,
}: {
  exerciseId: string;
  exerciseKey: string;
  authorName: string;
  initialRevision: number;
  initialDocument: ExerciseDraft;
  publishedVersion: number | null;
}) {
  const t = useTranslations("studio.exercises");
  const exerciseT = useTranslations("exercise");
  const [document, setDocument] = useState<ExerciseDraft>(initialDocument);
  const [revision, setRevision] = useState(initialRevision);
  const [tagsText, setTagsText] = useState(initialDocument.tags.join(", "));
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [issues, setIssues] = useState<string[]>([]);
  const [pending, startTransition] = useTransition();

  const build = buildExerciseDefinition(document, {
    key: exerciseKey,
    attribution: { authorName },
  });
  const validationIssues = build.ok ? [] : build.issues;

  function update(next: ExerciseDraft) {
    setDocument(next);
    setDirty(true);
    setStatus("idle");
    setMessage(null);
    setIssues([]);
  }

  function updateTags(value: string) {
    setTagsText(value);
    update({
      ...document,
      tags: value
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    });
  }

  function save() {
    startTransition(async () => {
      setStatus("saving");
      const result = await saveExerciseDraftAction({
        exerciseId,
        expectedRevision: revision,
        document,
      });

      if (!result.ok) {
        setStatus("error");
        setMessage(result.message);
        setIssues("issues" in result && result.issues ? result.issues : []);
        return;
      }

      setRevision(result.revision);
      setDirty(false);
      setStatus("saved");
      setMessage(t("saved"));
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="border-border/70 flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">{exerciseT(`types.${document.type}`)}</Badge>
          {publishedVersion ? (
            <Badge variant="secondary">{t("publishedInfo", { version: publishedVersion })}</Badge>
          ) : null}
          <p className="text-muted-foreground text-sm" aria-live="polite">
            {dirty
              ? t("dirty")
              : status === "saved"
                ? (message ?? t("saved"))
                : pending
                  ? t("saving")
                  : null}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline">
            <Link href={`/studio/exercices/${exerciseId}/apercu`}>{t("preview")}</Link>
          </Button>
          <Button type="button" onClick={save} disabled={pending} aria-busy={pending}>
            {pending ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <Save aria-hidden="true" />
            )}
            {pending ? t("saving") : t("save")}
          </Button>
        </div>
      </div>

      {status === "error" ? (
        <Alert variant="destructive" role="alert">
          <AlertTitle>{t("error")}</AlertTitle>
          <AlertDescription>
            <p>{message}</p>
            {issues.length > 0 ? (
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs">
                {issues.map((issue) => (
                  <li key={issue}>{issue}</li>
                ))}
              </ul>
            ) : null}
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Card>
          <CardHeader>
            <CardTitle>{t("commonTitle")}</CardTitle>
            <CardDescription>{t("commonDescription")}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="grid gap-2">
              <Label htmlFor="exercise-title">{t("fields.title")}</Label>
              <Input
                id="exercise-title"
                value={document.title}
                onChange={(event) => update({ ...document, title: event.target.value })}
                maxLength={160}
                aria-invalid={issuesForPath(validationIssues, "title").length > 0}
              />
              <PathIssues issues={issuesForPath(validationIssues, "title")} />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="exercise-prompt">{t("fields.prompt")}</Label>
              <textarea
                id="exercise-prompt"
                value={document.prompt}
                onChange={(event) => update({ ...document, prompt: event.target.value })}
                rows={6}
                maxLength={4000}
                className={textareaClassName}
                aria-invalid={issuesForPath(validationIssues, "prompt").length > 0}
              />
              <PathIssues issues={issuesForPath(validationIssues, "prompt")} />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="exercise-difficulty">{t("fields.difficulty")}</Label>
                <select
                  id="exercise-difficulty"
                  value={document.difficulty}
                  onChange={(event) =>
                    update({ ...document, difficulty: Number(event.target.value) })
                  }
                  className={selectClassName}
                >
                  {[1, 2, 3, 4, 5].map((level) => (
                    <option key={level} value={level}>
                      {level} / 5
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="exercise-xp">{t("fields.xp")}</Label>
                <Input
                  id="exercise-xp"
                  type="number"
                  min={5}
                  max={500}
                  value={document.xp}
                  onChange={(event) => update({ ...document, xp: Number(event.target.value) })}
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="exercise-tags">{t("fields.tags")}</Label>
              <Input
                id="exercise-tags"
                value={tagsText}
                onChange={(event) => updateTags(event.target.value)}
                aria-describedby="exercise-tags-hint"
              />
              <p id="exercise-tags-hint" className="text-muted-foreground text-xs">
                {t("fields.tagsHint")}
              </p>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="exercise-solution-policy">{t("fields.solutionPolicy")}</Label>
              <select
                id="exercise-solution-policy"
                value={document.solutionPolicy}
                onChange={(event) =>
                  update({
                    ...document,
                    solutionPolicy: event.target.value as ExerciseDraft["solutionPolicy"],
                  })
                }
                className={selectClassName}
              >
                {(["after_attempt", "after_correct", "always"] as const).map((policy) => (
                  <option key={policy} value={policy}>
                    {t(`fields.policies.${policy}`)}
                  </option>
                ))}
              </select>
            </div>

            <dl className="grid gap-3 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-muted-foreground text-xs">{t("fields.type")}</dt>
                <dd>{exerciseT(`types.${document.type}`)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground text-xs">{t("fields.author")}</dt>
                <dd>{authorName}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground text-xs">{t("fields.license")}</dt>
                <dd>CC BY-SA 4.0</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>{t("specificTitle")}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-sm">{t("specificPending")}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("validationTitle")}</CardTitle>
              <CardDescription>
                {build.ok ? t("validationValid") : t("validationPending")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {build.ok ? (
                <p className="text-sm text-emerald-700 dark:text-emerald-400">
                  {t("validationValid")}
                </p>
              ) : (
                <ul className="list-disc space-y-1 pl-5 text-sm">
                  {build.issues.map((issue) => (
                    <li key={`${issue.path}-${issue.message}`}>
                      <span className="text-muted-foreground font-mono text-xs">{issue.path}</span>{" "}
                      {issue.message}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
