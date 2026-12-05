import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { db } from "@/db/client";
import { moduleDraftSchema, type ModuleDraft } from "@/domain/content/course";
import { LanguageBadge } from "@/features/catalog/components/language-badge";
import { LessonBlocks, type LessonExerciseSlot } from "@/features/catalog/components/lesson-blocks";
import { getPublishedCourseBySlug } from "@/features/catalog/queries";
import { CompleteLessonButton } from "@/features/learning/components/complete-lesson-button";
import { getCourseProgress, getLessonAttemptState } from "@/features/learning/attempts";
import { lessonExerciseRefs, requiredExerciseVersionIds } from "@/features/learning/progress";
import { getExercisePlayerDataByIds } from "@/features/learning/queries";
import { getSession } from "@/lib/session";

type LessonPageProps = {
  params: Promise<{ slug: string; lessonId: string }>;
};

type LessonEntry = {
  module: ModuleDraft;
  moduleIndex: number;
  lesson: ModuleDraft["lessons"][number];
  lessonIndex: number;
};

function flattenLessons(modules: ModuleDraft[]): LessonEntry[] {
  return modules.flatMap((courseModule, moduleIndex) =>
    courseModule.lessons.map((lesson, lessonIndex) => ({
      module: courseModule,
      moduleIndex,
      lesson,
      lessonIndex,
    })),
  );
}

export async function generateMetadata({ params }: LessonPageProps): Promise<Metadata> {
  const { slug, lessonId } = await params;
  const published = await getPublishedCourseBySlug(slug);
  const t = await getTranslations("lesson");

  if (!published) {
    return { title: t("notFound") };
  }

  const modules = moduleDraftSchema.array().parse(published.version.modules);
  const entry = flattenLessons(modules).find((item) => item.lesson.id === lessonId);

  if (!entry) {
    return { title: t("notFound") };
  }

  return {
    title: `${entry.lesson.title} — ${published.version.title}`,
    description: entry.lesson.objectives[0] ?? published.version.description,
  };
}

export const instant = false;

export default async function LessonPage({ params }: LessonPageProps) {
  const { slug, lessonId } = await params;
  const published = await getPublishedCourseBySlug(slug);

  if (!published) {
    notFound();
  }

  const modules = moduleDraftSchema.array().parse(published.version.modules);
  const lessons = flattenLessons(modules);
  const index = lessons.findIndex((item) => item.lesson.id === lessonId);

  if (index === -1) {
    notFound();
  }

  const entry = lessons[index]!;
  const previous = index > 0 ? lessons[index - 1] : undefined;
  const next = index < lessons.length - 1 ? lessons[index + 1] : undefined;

  const session = await getSession();
  const refs = lessonExerciseRefs(modules, lessonId);
  const exerciseVersionIds = [...new Set(refs.map((ref) => ref.exerciseVersionId))];
  let exerciseSlots: Map<string, LessonExerciseSlot> | undefined;
  const progress = session
    ? await getCourseProgress({
        database: db,
        userId: session.user.id,
        courseVersionId: published.version.id,
        modules,
      })
    : null;
  const lessonCompleted = progress?.completedLessonIds.includes(lessonId) ?? false;
  const requiredIds = requiredExerciseVersionIds(modules, lessonId);
  const canCompleteManually = Boolean(session) && requiredIds.length === 0 && !lessonCompleted;

  if (session && exerciseVersionIds.length > 0) {
    const [players, states] = await Promise.all([
      getExercisePlayerDataByIds(db, exerciseVersionIds),
      getLessonAttemptState({
        database: db,
        userId: session.user.id,
        courseVersionId: published.version.id,
        lessonId,
        exerciseVersionIds,
      }),
    ]);

    exerciseSlots = new Map();

    for (const id of exerciseVersionIds) {
      const exercise = players.get(id);
      const state = states.get(id);

      if (exercise && state) {
        exerciseSlots.set(id, { exercise, state });
      }
    }
  }

  const nextLessonHref = next
    ? `/cours/${published.version.slug}/lecons/${next.lesson.id}`
    : undefined;
  const loginRedirect = `/cours/${published.version.slug}/lecons/${lessonId}`;
  const playerContext = session
    ? {
        courseVersionId: published.version.id,
        courseSlug: published.version.slug,
        lessonId,
        nextLessonHref,
      }
    : undefined;

  const t = await getTranslations("lesson");
  const courseT = await getTranslations("course");
  const catalog = await getTranslations("catalog");

  return (
    <Container className="flex flex-col gap-8 py-16">
      <nav
        aria-label={courseT("breadcrumb")}
        className="text-muted-foreground flex flex-wrap items-center gap-1 text-sm"
      >
        <Link className="hover:text-foreground underline-offset-4 hover:underline" href="/cours">
          {catalog("badge")}
        </Link>
        <ChevronRight className="size-4" aria-hidden="true" />
        <Link
          className="hover:text-foreground underline-offset-4 hover:underline"
          href={`/cours/${published.version.slug}`}
        >
          {published.version.title}
        </Link>
        <ChevronRight className="size-4" aria-hidden="true" />
        <span aria-current="page">{entry.lesson.title}</span>
      </nav>

      <header className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">
            {courseT("module", { index: entry.moduleIndex + 1 })} · {entry.module.title}
          </Badge>
          <LanguageBadge languageId={published.version.languageId} showNotice />
          {lessonCompleted ? <Badge variant="secondary">{courseT("lessonCompleted")}</Badge> : null}
        </div>
        <div className="max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{entry.lesson.title}</h1>
          {entry.lesson.objectives.length > 0 ? (
            <ul className="text-muted-foreground mt-3 list-disc space-y-1 pl-5 text-sm">
              {entry.lesson.objectives.map((objective) => (
                <li key={objective}>{objective}</li>
              ))}
            </ul>
          ) : null}
        </div>
      </header>

      <article className="max-w-3xl">
        <LessonBlocks
          blocks={entry.lesson.blocks}
          exerciseSlots={exerciseSlots}
          playerContext={playerContext}
          isAuthenticated={Boolean(session)}
          loginRedirect={loginRedirect}
        />
      </article>

      {requiredIds.length > 0 && !lessonCompleted ? (
        <p className="text-muted-foreground text-sm">{courseT("lessonRequiresExercises")}</p>
      ) : null}

      {canCompleteManually ? (
        <CompleteLessonButton
          courseVersionId={published.version.id}
          lessonId={lessonId}
          nextLessonHref={nextLessonHref}
        />
      ) : null}

      <nav className="border-border/70 flex flex-wrap items-center justify-between gap-3 border-t pt-6">
        <Button asChild variant="outline">
          <Link href={`/cours/${published.version.slug}`}>
            <ArrowLeft aria-hidden="true" />
            {t("backToCourse")}
          </Link>
        </Button>

        <div className="flex flex-wrap gap-2">
          {previous ? (
            <Button asChild variant="outline">
              <Link href={`/cours/${published.version.slug}/lecons/${previous.lesson.id}`}>
                <ArrowLeft aria-hidden="true" />
                {t("previous")}
              </Link>
            </Button>
          ) : null}
          {next ? (
            <Button asChild>
              <Link href={`/cours/${published.version.slug}/lecons/${next.lesson.id}`}>
                {t("next")}
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          ) : null}
        </div>
      </nav>
    </Container>
  );
}
