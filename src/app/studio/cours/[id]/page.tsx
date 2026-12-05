import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Eye, PenSquare } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/layout/container";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { db } from "@/db/client";
import { CourseStudio } from "@/features/studio/components/course-studio";
import { getOwnedDraft } from "@/features/studio/drafts";
import { canPublishCourse } from "@/features/studio/metadata";
import { getCoursePublicationState } from "@/features/studio/publish";
import { listPublishedExercisesForStudio } from "@/features/studio/queries";
import { requireUser } from "@/lib/session";

type EditorPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: EditorPageProps): Promise<Metadata> {
  await params;
  const t = await getTranslations("studio.editor");
  const meta = await getTranslations("studio.metadata");

  return {
    title: t("title"),
    description: meta("description"),
  };
}

export const instant = false;

export default async function CourseEditorPage({ params }: EditorPageProps) {
  const session = await requireUser();
  const { id } = await params;
  const owned = await getOwnedDraft(db, session.user.id, id);

  if (!owned) {
    notFound();
  }

  const t = await getTranslations("studio");
  const exercises = await listPublishedExercisesForStudio(db);
  const publication = await getCoursePublicationState(db, owned.course.id);
  const canPublish = canPublishCourse({
    role: session.user.role,
    creatorVerifiedAt: session.user.creatorVerifiedAt,
  });
  const isPublished = Boolean(owned.course.currentPublishedVersionId);

  return (
    <Container className="flex flex-col gap-8 py-16">
      <div>
        <Button asChild variant="ghost" className="mb-4 -ml-2">
          <Link href="/studio">
            <ArrowLeft aria-hidden="true" />
            {t("editor.backToList")}
          </Link>
        </Button>

        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="gap-2">
              <PenSquare className="size-3.5" aria-hidden="true" />
              {t("badge")}
            </Badge>
            <Badge variant={isPublished ? "secondary" : "outline"}>
              {t(`status.${owned.course.status}`)}
            </Badge>
            <span className="text-muted-foreground text-xs">
              {publication
                ? t("publish.currentVersion", { version: publication.version })
                : t("editor.draftInfo", { revision: owned.draft.revision })}
            </span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">{owned.draft.document.title}</h1>
          <p className="text-muted-foreground max-w-2xl text-sm">
            {owned.draft.document.description}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href={`/studio/cours/${owned.course.id}/apercu`}>
                <Eye aria-hidden="true" />
                {t("publish.preview")}
              </Link>
            </Button>
            {isPublished ? (
              <Button asChild variant="outline" size="sm">
                <Link href={`/cours/${owned.course.slug}`}>{t("view")}</Link>
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      <Alert>
        <AlertTitle>{canPublish ? t("publicationReady") : t("publicationLocked")}</AlertTitle>
        <AlertDescription>
          {canPublish ? t("publicationReadyDescription") : t("publicationLockedDescription")}
        </AlertDescription>
      </Alert>

      <CourseStudio
        courseId={owned.course.id}
        initialRevision={owned.draft.revision}
        initialDocument={owned.draft.document}
        exercises={exercises}
        slugReadOnly={isPublished}
        canPublish={canPublish}
        publishedVersion={publication?.version ?? null}
      />
    </Container>
  );
}
