import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, ChevronRight, Clock, UserRound } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { moduleDraftSchema } from "@/domain/content/course";
import { LanguageBadge } from "@/features/catalog/components/language-badge";
import { getPublishedCourseBySlug } from "@/features/catalog/queries";

type CoursePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: CoursePageProps): Promise<Metadata> {
  const { slug } = await params;
  const course = await getPublishedCourseBySlug(slug);
  const t = await getTranslations("course");

  if (!course) {
    return { title: t("notFound") };
  }

  return {
    title: course.version.title,
    description: course.version.description,
  };
}

export const instant = false;

export default async function CoursePage({ params }: CoursePageProps) {
  const { slug } = await params;
  const published = await getPublishedCourseBySlug(slug);

  if (!published) {
    notFound();
  }

  const modules = moduleDraftSchema.array().parse(published.version.modules);
  const lessonCount = modules.reduce(
    (total, courseModule) => total + courseModule.lessons.length,
    0,
  );
  const firstLesson = modules[0]?.lessons[0];

  const t = await getTranslations("course");
  const catalog = await getTranslations("catalog");

  return (
    <Container className="flex flex-col gap-10 py-16">
      <nav
        aria-label={t("breadcrumb")}
        className="text-muted-foreground flex flex-wrap items-center gap-1 text-sm"
      >
        <Link className="hover:text-foreground underline-offset-4 hover:underline" href="/cours">
          {catalog("badge")}
        </Link>
        <ChevronRight className="size-4" aria-hidden="true" />
        <span aria-current="page">{published.version.title}</span>
      </nav>

      <header className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{catalog(`levels.${published.version.level}`)}</Badge>
          <LanguageBadge languageId={published.version.languageId} showNotice />
        </div>

        <div className="max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tight">{published.version.title}</h1>
          <p className="text-muted-foreground mt-4 text-lg leading-relaxed">
            {published.version.description}
          </p>
        </div>

        <ul className="text-muted-foreground flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <li className="flex items-center gap-2">
            <Clock className="size-4" aria-hidden="true" />
            {catalog("minutes", { minutes: published.version.estimatedMinutes })}
          </li>
          <li className="flex items-center gap-2">
            <BookOpen className="size-4" aria-hidden="true" />
            {t("lessonsCount", { count: lessonCount })}
          </li>
          <li className="flex items-center gap-2">
            <UserRound className="size-4" aria-hidden="true" />
            {t("by", { author: published.course.authorName })}
          </li>
        </ul>

        <div className="flex flex-wrap items-center gap-3">
          {firstLesson ? (
            <Button asChild size="lg">
              <Link href={`/cours/${published.version.slug}/lecons/${firstLesson.id}`}>
                {t("start")}
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          ) : null}
          <Button asChild variant="outline" size="lg">
            <Link href="/cours">
              <ArrowLeft aria-hidden="true" />
              {t("backToCatalog")}
            </Link>
          </Button>
        </div>

        <Card className="border-border/70 bg-muted/20">
          <CardHeader>
            <CardTitle>{t("readOnlyTitle")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm leading-relaxed">
              {t("readOnlyDescription")}
            </p>
          </CardContent>
        </Card>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("objectives")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed">
              {published.version.objectives.map((objective) => (
                <li key={objective}>{objective}</li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("prerequisites")}</CardTitle>
          </CardHeader>
          <CardContent>
            {published.version.prerequisites.length > 0 ? (
              <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed">
                {published.version.prerequisites.map((prerequisite) => (
                  <li key={prerequisite}>{prerequisite}</li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground text-sm">{t("noPrerequisites")}</p>
            )}
          </CardContent>
        </Card>
      </div>

      <section aria-labelledby="programme" className="flex flex-col gap-6">
        <h2 id="programme" className="text-2xl font-semibold tracking-tight">
          {t("program")}
        </h2>

        {modules.map((courseModule, moduleIndex) => (
          <section
            key={courseModule.id}
            aria-labelledby={`module-${courseModule.id}`}
            className="border-border/70 rounded-xl border p-6"
          >
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">{t("module", { index: moduleIndex + 1 })}</Badge>
              <h3 id={`module-${courseModule.id}`} className="text-xl font-semibold tracking-tight">
                {courseModule.title}
              </h3>
            </div>
            {courseModule.description ? (
              <p className="text-muted-foreground mt-2 text-sm">{courseModule.description}</p>
            ) : null}

            <ol className="mt-4 flex flex-col gap-2">
              {courseModule.lessons.map((lesson, lessonIndex) => (
                <li key={lesson.id}>
                  <Link
                    className="border-border/60 hover:bg-muted/40 flex items-start gap-3 rounded-lg border px-4 py-3 transition-colors"
                    href={`/cours/${published.version.slug}/lecons/${lesson.id}`}
                  >
                    <span className="text-muted-foreground mt-0.5 font-mono text-xs">
                      {String(lessonIndex + 1).padStart(2, "0")}
                    </span>
                    <span className="flex flex-col gap-1">
                      <span className="font-medium">{lesson.title}</span>
                      <span className="text-muted-foreground text-xs">
                        {t("lesson", { index: lessonIndex + 1 })}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </section>

      <footer className="text-muted-foreground flex flex-wrap items-center justify-between gap-2 text-xs">
        <span>{t("license", { license: published.version.license })}</span>
        <span>{t("by", { author: published.course.authorName })}</span>
      </footer>
    </Container>
  );
}
