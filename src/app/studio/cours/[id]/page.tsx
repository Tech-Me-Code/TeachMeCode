import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, PenSquare } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/layout/container";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "@/db/client";
import { EditMetadataForm } from "@/features/studio/components/edit-metadata-form";
import { getOwnedDraft } from "@/features/studio/drafts";
import { canPublishCourse } from "@/features/studio/metadata";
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
              {isPublished
                ? t("editor.publishedInfo")
                : t("editor.draftInfo", { revision: owned.draft.revision })}
            </span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">{owned.draft.document.title}</h1>
          <p className="text-muted-foreground max-w-2xl text-sm">
            {owned.draft.document.description}
          </p>
          {isPublished ? (
            <div>
              <Button asChild variant="outline" size="sm">
                <Link href={`/cours/${owned.course.slug}`}>{t("view")}</Link>
              </Button>
            </div>
          ) : null}
        </div>
      </div>

      <Alert>
        <AlertTitle>{canPublish ? t("publicationReady") : t("publicationLocked")}</AlertTitle>
        <AlertDescription>
          {canPublish ? t("publicationReadyDescription") : t("publicationLockedDescription")}
        </AlertDescription>
      </Alert>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardTitle>{t("editor.metadataTitle")}</CardTitle>
            <CardDescription>{t("form.slugHint")}</CardDescription>
          </CardHeader>
          <CardContent>
            <EditMetadataForm
              courseId={owned.course.id}
              revision={owned.draft.revision}
              document={owned.draft.document}
              slugReadOnly={isPublished}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <BookOpen className="text-muted-foreground size-5" aria-hidden="true" />
            <CardTitle>{t("editor.programTitle")}</CardTitle>
            <CardDescription>{t("editor.programDescription")}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <ol className="flex flex-col gap-3">
              {owned.draft.document.modules.map((courseModule, moduleIndex) => (
                <li key={courseModule.id}>
                  <p className="text-sm font-semibold">
                    {t("editor.module", { index: moduleIndex + 1 })} · {courseModule.title}
                  </p>
                  <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
                    {courseModule.lessons.map((lesson, lessonIndex) => (
                      <li key={lesson.id}>
                        {t("editor.lesson", { index: lessonIndex + 1 })} · {lesson.title}
                      </li>
                    ))}
                  </ol>
                </li>
              ))}
            </ol>
            <p className="text-muted-foreground text-xs">{t("editor.notReady")}</p>
          </CardContent>
        </Card>
      </div>
    </Container>
  );
}
