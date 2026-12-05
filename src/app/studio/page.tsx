import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Dumbbell, PenSquare, Plus } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/layout/container";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "@/db/client";
import { canPublishCourse } from "@/features/studio/metadata";
import { listOwnedCourses } from "@/features/studio/drafts";
import { requireUser } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("studio.metadata");

  return {
    title: t("title"),
    description: t("description"),
  };
}

export const instant = false;

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "medium",
  timeStyle: "short",
});

export default async function StudioPage() {
  const session = await requireUser();
  const courses = await listOwnedCourses(db, session.user.id);
  const t = await getTranslations("studio");
  const canPublish = canPublishCourse({
    role: session.user.role,
    creatorVerifiedAt: session.user.creatorVerifiedAt,
  });

  return (
    <Container className="flex flex-col gap-8 py-16">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Badge variant="secondary" className="mb-2 gap-2">
            <PenSquare className="size-3.5" aria-hidden="true" />
            {t("badge")}
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight">{t("title")}</h1>
          <p className="text-muted-foreground mt-2 max-w-2xl text-sm">{t("description")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/studio/exercices">
              <Dumbbell aria-hidden="true" />
              {t("exercisesLink")}
            </Link>
          </Button>
          <Button asChild>
            <Link href="/studio/cours/nouveau">
              <Plus aria-hidden="true" />
              {t("newCourse")}
            </Link>
          </Button>
        </div>
      </header>

      <Alert>
        <AlertTitle>{canPublish ? t("publicationReady") : t("publicationLocked")}</AlertTitle>
        <AlertDescription>
          {canPublish ? t("publicationReadyDescription") : t("publicationLockedDescription")}
        </AlertDescription>
      </Alert>

      <section aria-labelledby="studio-courses" className="flex flex-col gap-4">
        <h2 id="studio-courses" className="text-2xl font-semibold tracking-tight">
          {t("coursesTitle")}
        </h2>

        {courses.length === 0 ? (
          <Card>
            <CardHeader>
              <BookOpen className="text-muted-foreground size-6" aria-hidden="true" />
              <CardTitle>{t("emptyTitle")}</CardTitle>
              <CardDescription>{t("emptyDescription")}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild>
                <Link href="/studio/cours/nouveau">{t("createFirst")}</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {courses.map((course) => (
              <li key={course.id}>
                <Card className="flex h-full flex-col">
                  <CardHeader>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={course.status === "published" ? "secondary" : "outline"}>
                        {t(`status.${course.status}`)}
                      </Badge>
                      {course.revision !== null ? (
                        <span className="text-muted-foreground text-xs">
                          {t("revision", { revision: course.revision })}
                        </span>
                      ) : null}
                    </div>
                    <CardTitle role="heading" aria-level={3}>
                      {course.title ?? t("untitled")}
                    </CardTitle>
                    <CardDescription>
                      {t("lastModified", { date: dateFormatter.format(course.updatedAt) })}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="mt-auto flex flex-wrap gap-2">
                    <Button asChild variant="outline">
                      <Link href={`/studio/cours/${course.id}`}>{t("edit")}</Link>
                    </Button>
                    {course.publishedSlug ? (
                      <Button asChild variant="ghost">
                        <Link href={`/cours/${course.publishedSlug}`}>{t("view")}</Link>
                      </Button>
                    ) : null}
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Container>
  );
}
