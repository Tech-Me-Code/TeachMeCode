import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Eye } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { db } from "@/db/client";
import { LessonBlocks } from "@/features/catalog/components/lesson-blocks";
import { getOwnedDraft } from "@/features/studio/drafts";
import { listPublishedExercisesForStudio } from "@/features/studio/queries";
import { requireUser } from "@/lib/session";

type PreviewPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PreviewPageProps): Promise<Metadata> {
  await params;
  const t = await getTranslations("studio.preview");

  return {
    title: t("title"),
  };
}

export const instant = false;

export default async function CoursePreviewPage({ params }: PreviewPageProps) {
  const session = await requireUser();
  const { id } = await params;
  const owned = await getOwnedDraft(db, session.user.id, id);

  if (!owned) {
    notFound();
  }

  const t = await getTranslations("studio.preview");
  const catalog = await getTranslations("catalog");
  const courseT = await getTranslations("course");
  const exercises = await listPublishedExercisesForStudio(db);
  const exerciseTitles = new Map(exercises.map((exercise) => [exercise.id, exercise.title]));
  const course = owned.draft.document;

  return (
    <Container className="flex flex-col gap-10 py-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="ghost" className="-ml-2">
          <Link href={`/studio/cours/${owned.course.id}`}>
            <ArrowLeft aria-hidden="true" />
            {t("back")}
          </Link>
        </Button>
        <Badge variant="secondary" className="gap-2">
          <Eye className="size-3.5" aria-hidden="true" />
          {t("title")}
        </Badge>
      </div>

      <div className="border-border/70 bg-muted/20 rounded-lg border p-4">
        <p className="text-muted-foreground text-sm">{t("notice")}</p>
      </div>

      <header className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{catalog(`levels.${course.level}`)}</Badge>
          <Badge variant="outline">{course.estimatedMinutes} min</Badge>
        </div>
        <div className="max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tight">{course.title}</h1>
          <p className="text-muted-foreground mt-4 text-lg leading-relaxed">{course.description}</p>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="apercu-objectifs"
          className="border-border/70 rounded-xl border p-6"
        >
          <h2 id="apercu-objectifs" className="text-xl font-semibold tracking-tight">
            {courseT("objectives")}
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed">
            {course.objectives.map((objective) => (
              <li key={objective}>{objective}</li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="apercu-prerequis"
          className="border-border/70 rounded-xl border p-6"
        >
          <h2 id="apercu-prerequis" className="text-xl font-semibold tracking-tight">
            {courseT("prerequisites")}
          </h2>
          {course.prerequisites.length > 0 ? (
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed">
              {course.prerequisites.map((prerequisite) => (
                <li key={prerequisite}>{prerequisite}</li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground mt-3 text-sm">{courseT("noPrerequisites")}</p>
          )}
        </section>
      </div>

      <section aria-labelledby="apercu-programme" className="flex flex-col gap-6">
        <h2 id="apercu-programme" className="text-2xl font-semibold tracking-tight">
          {courseT("program")}
        </h2>

        {course.modules.map((courseModule, moduleIndex) => (
          <section
            key={courseModule.id}
            aria-labelledby={`apercu-module-${courseModule.id}`}
            className="border-border/70 rounded-xl border p-6"
          >
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">{t("module", { index: moduleIndex + 1 })}</Badge>
              <h3
                id={`apercu-module-${courseModule.id}`}
                className="text-xl font-semibold tracking-tight"
              >
                {courseModule.title}
              </h3>
            </div>
            {courseModule.description ? (
              <p className="text-muted-foreground mt-2 text-sm">{courseModule.description}</p>
            ) : null}

            <div className="mt-6 flex flex-col gap-8">
              {courseModule.lessons.map((lesson, lessonIndex) => (
                <article
                  key={lesson.id}
                  aria-labelledby={`apercu-lesson-${lesson.id}`}
                  className="border-border/60 rounded-lg border p-4"
                >
                  <p className="text-muted-foreground text-xs">
                    {t("lesson", { index: lessonIndex + 1 })}
                  </p>
                  <h4
                    id={`apercu-lesson-${lesson.id}`}
                    className="mt-1 text-lg font-semibold tracking-tight"
                  >
                    {lesson.title}
                  </h4>
                  <div className="mt-4">
                    <LessonBlocks blocks={lesson.blocks} exercisePreviewTitles={exerciseTitles} />
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </section>
    </Container>
  );
}

