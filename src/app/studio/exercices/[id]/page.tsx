import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Dumbbell } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { db } from "@/db/client";
import { getOwnedExerciseDraft } from "@/features/studio/exercise-drafts";
import { ExerciseStudio } from "@/features/studio/components/exercise-studio";
import { requireUser } from "@/lib/session";

type ExerciseEditorPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: ExerciseEditorPageProps): Promise<Metadata> {
  await params;
  const t = await getTranslations("studio.exercises");

  return {
    title: t("title"),
    description: t("description"),
  };
}

export const instant = false;

export default async function ExerciseEditorPage({ params }: ExerciseEditorPageProps) {
  const session = await requireUser();
  const { id } = await params;
  const owned = await getOwnedExerciseDraft(db, session.user.id, id);

  if (!owned) {
    notFound();
  }

  const t = await getTranslations("studio.exercises");
  const exerciseT = await getTranslations("exercise");
  const publishedVersion = owned.exercise.publishedVersion;

  return (
    <Container className="flex flex-col gap-8 py-16">
      <div>
        <Button asChild variant="ghost" className="mb-4 -ml-2">
          <Link href="/studio/exercices">
            <ArrowLeft aria-hidden="true" />
            {t("backToList")}
          </Link>
        </Button>

        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="gap-2">
              <Dumbbell className="size-3.5" aria-hidden="true" />
              {t("badge")}
            </Badge>
            <Badge variant="outline">{exerciseT(`types.${owned.draft.document.type}`)}</Badge>
            <span className="text-muted-foreground text-xs">
              {t("draftInfo", { revision: owned.draft.revision })}
            </span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">
            {owned.draft.document.title || t("untitled")}
          </h1>
          <p className="text-muted-foreground max-w-2xl text-sm">{owned.draft.document.prompt}</p>
        </div>
      </div>

      <ExerciseStudio
        exerciseId={owned.exercise.id}
        exerciseKey={owned.exercise.key}
        authorName={owned.exercise.authorName}
        initialRevision={owned.draft.revision}
        initialDocument={owned.draft.document}
        publishedVersion={publishedVersion}
      />
    </Container>
  );
}
