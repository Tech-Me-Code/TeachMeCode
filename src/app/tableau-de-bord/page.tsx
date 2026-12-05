import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CircleX,
  Clock,
  Sparkles,
  UserRound,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/layout/container";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "@/db/client";
import { getLearnerOverview } from "@/features/learning/dashboard";
import { requireUser } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("dashboard.metadata");

  return {
    title: t("title"),
    description: t("description"),
  };
}

// Page protégée : session, progression et tentatives lues à chaque requête.
export const instant = false;

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "medium",
  timeStyle: "short",
});

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default async function TableauDeBordPage() {
  const session = await requireUser();
  const user = session.user;
  const overview = await getLearnerOverview(db, user.id);
  const t = await getTranslations("dashboard");
  const common = await getTranslations("common");

  const isEmpty = overview.courses.length === 0 && overview.recentAttempts.length === 0;
  const levelPercent = Math.round(overview.levelProgress.ratio * 100);
  const completedLessons = overview.courses.reduce(
    (total, course) => total + course.completedLessons,
    0,
  );

  return (
    <Container className="flex flex-col gap-10 py-16">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Avatar className="size-14">
            <AvatarImage src={user.image ?? undefined} alt="" />
            <AvatarFallback>
              {initials(user.name ?? "") || <UserRound aria-hidden="true" />}
            </AvatarFallback>
          </Avatar>
          <div>
            <Badge variant="secondary" className="mb-1">
              {t("badge")}
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight">
              {t("greeting", { name: user.name ?? "" })}
            </h1>
            <p className="text-muted-foreground text-sm">{user.email}</p>
          </div>
        </div>
        <Button asChild variant="outline">
          <Link href="/">
            {common("backHome")}
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </header>

      {isEmpty ? (
        <Card>
          <CardHeader>
            <Sparkles className="text-muted-foreground size-6" aria-hidden="true" />
            <CardTitle>{t("emptyTitle")}</CardTitle>
            <CardDescription>{t("emptyDescription")}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/cours">
                {t("catalogCta")}
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <section aria-label={t("xpTitle")} className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>{t("xpTitle")}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <p className="text-3xl font-bold tracking-tight">
                  {t("xpValue", { xp: overview.xp })}
                </p>
                <Badge variant="secondary">{t("level", { level: overview.level })}</Badge>
                <div
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={levelPercent}
                  aria-label={t("level", { level: overview.level })}
                  className="bg-muted h-2 overflow-hidden rounded-full"
                >
                  <div className="bg-primary h-full" style={{ width: `${levelPercent}%` }} />
                </div>
                <p className="text-muted-foreground text-xs">
                  {t("levelProgress", {
                    current: overview.levelProgress.current,
                    required: overview.levelProgress.required,
                    next: overview.level + 1,
                  })}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <BookOpen className="text-muted-foreground size-5" aria-hidden="true" />
                <CardTitle>{t("coursesTitle")}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold tracking-tight">{overview.courses.length}</p>
                <p className="text-muted-foreground text-sm">
                  {t("activeCourses", { count: overview.courses.length })}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CheckCircle2 className="text-muted-foreground size-5" aria-hidden="true" />
                <CardTitle>{t("lessonsCompleted", { count: completedLessons })}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold tracking-tight">{completedLessons}</p>
                <p className="text-muted-foreground text-sm">
                  {t("courseProgress", {
                    completed: completedLessons,
                    total: overview.courses.reduce(
                      (total, course) => total + course.totalLessons,
                      0,
                    ),
                  })}
                </p>
              </CardContent>
            </Card>
          </section>

          <section aria-labelledby="dashboard-courses" className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="dashboard-courses" className="text-2xl font-semibold tracking-tight">
                {t("coursesTitle")}
              </h2>
              <Button asChild variant="ghost" size="sm">
                <Link href="/cours">{t("catalogCta")}</Link>
              </Button>
            </div>

            {overview.courses.length === 0 ? (
              <p className="text-muted-foreground text-sm">{t("coursesEmpty")}</p>
            ) : (
              <ul className="grid gap-4 md:grid-cols-2">
                {overview.courses.map((course) => (
                  <li key={course.courseId}>
                    <Card className="flex h-full flex-col">
                      <CardHeader>
                        <CardTitle role="heading" aria-level={3}>
                          <Link
                            className="hover:text-primary underline-offset-4 hover:underline"
                            href={`/cours/${course.slug}`}
                          >
                            {course.title}
                          </Link>
                        </CardTitle>
                        <CardDescription>
                          {t("courseProgress", {
                            completed: course.completedLessons,
                            total: course.totalLessons,
                          })}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="mt-auto flex flex-col gap-3">
                        <div
                          role="progressbar"
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={course.percent}
                          aria-label={course.title}
                          className="bg-muted h-2 overflow-hidden rounded-full"
                        >
                          <div
                            className="bg-primary h-full"
                            style={{ width: `${course.percent}%` }}
                          />
                        </div>
                        <p className="text-muted-foreground flex items-center gap-2 text-xs">
                          <Clock className="size-3.5" aria-hidden="true" />
                          {t("lastActivity", {
                            date: dateFormatter.format(course.lastActivityAt),
                          })}
                        </p>
                        <Button asChild variant="outline">
                          <Link
                            href={
                              course.nextLessonId
                                ? `/cours/${course.slug}/lecons/${course.nextLessonId}`
                                : `/cours/${course.slug}`
                            }
                          >
                            {course.nextLessonId ? t("continue") : t("viewCourse")}
                            <ArrowRight aria-hidden="true" />
                          </Link>
                        </Button>
                      </CardContent>
                    </Card>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="dashboard-attempts" className="flex flex-col gap-4">
            <h2 id="dashboard-attempts" className="text-2xl font-semibold tracking-tight">
              {t("recentTitle")}
            </h2>

            {overview.recentAttempts.length === 0 ? (
              <p className="text-muted-foreground text-sm">{t("recentEmpty")}</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {overview.recentAttempts.map((attempt) => (
                  <li
                    key={attempt.id}
                    className="border-border/70 flex flex-col gap-2 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-3">
                      {attempt.isCorrect ? (
                        <CheckCircle2
                          className="mt-0.5 size-5 text-emerald-700 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                      ) : (
                        <CircleX className="text-destructive mt-0.5 size-5" aria-hidden="true" />
                      )}
                      <div>
                        <p className="font-medium">
                          {attempt.lessonId ? (
                            <Link
                              className="hover:text-primary underline-offset-4 hover:underline"
                              href={`/cours/${attempt.courseSlug}/lecons/${attempt.lessonId}`}
                            >
                              {attempt.exerciseTitle}
                            </Link>
                          ) : (
                            attempt.exerciseTitle
                          )}
                        </p>
                        <p className="text-muted-foreground text-xs">
                          {attempt.courseTitle} · {dateFormatter.format(attempt.attemptedAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={attempt.isCorrect ? "secondary" : "outline"}>
                        {attempt.isCorrect ? t("correct") : t("incorrect")}
                      </Badge>
                      {attempt.xpAwarded > 0 ? (
                        <Badge variant="outline">{t("xpAwarded", { xp: attempt.xpAwarded })}</Badge>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </Container>
  );
}
