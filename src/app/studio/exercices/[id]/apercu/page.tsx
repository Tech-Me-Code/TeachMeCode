import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Eye } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/layout/container";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { db } from "@/db/client";
import { buildExerciseDefinition } from "@/domain/exercises/draft";
import { getOwnedExerciseDraft } from "@/features/studio/exercise-drafts";
import { ExercisePreviewPlayer } from "@/features/studio/components/exercise-preview-player";
import { requireUser } from "@/lib/session";

type ExercisePreviewPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: ExercisePreviewPageProps): Promise<Metadata> {
  await params;
  const t = await getTranslations("studio.exercises");

  return { title: t("preview") };
}

export const instant = false;

export default async function ExercisePreviewPage({ params }: ExercisePreviewPageProps) {
  const session = await requireUser();
  const { id } = await params;
  const owned = await getOwnedExerciseDraft(db, session.user.id, id);

  if (!owned) {
    notFound();
  }

  const t = await getTranslations("studio.exercises");
  const build = buildExerciseDefinition(owned.draft.document, {
    key: owned.exercise.key,
    attribution: { authorName: owned.exercise.authorName },
  });

  return (
    <Container className="flex flex-col gap-8 py-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="ghost" className="-ml-2">
          <Link href={`/studio/exercices/${owned.exercise.id}`}>
            <ArrowLeft aria-hidden="true" />
            {t("backToEditor")}
          </Link>
        </Button>
        <Badge variant="secondary" className="gap-2">
          <Eye className="size-3.5" aria-hidden="true" />
          {t("preview")}
        </Badge>
      </div>

      {build.ok ? (
        <>
          <ExercisePreviewPlayer definition={build.definition} />
          <p className="text-muted-foreground text-xs">
            {build.definition.license} · {build.definition.attribution.authorName}
          </p>
        </>
      ) : (
        <Alert variant="destructive" role="alert">
          <AlertTitle>{t("validationPending")}</AlertTitle>
          <AlertDescription>
            <p>{t("previewUnavailable")}</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs">
              {build.issues.map((issue) => (
                <li key={`${issue.path}-${issue.message}`}>
                  <span className="font-mono">{issue.path}</span> {issue.message}
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}
    </Container>
  );
}
