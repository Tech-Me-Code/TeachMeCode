import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Dumbbell, Plus } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "@/db/client";
import { listOwnedExercises } from "@/features/studio/exercise-drafts";
import { requireUser } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("studio.exercises");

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

export default async function ExerciseStudioPage() {
  const session = await requireUser();
  const exercises = await listOwnedExercises(db, session.user.id);
  const t = await getTranslations("studio.exercises");
  const exerciseT = await getTranslations("exercise");

  return (
    <Container className="flex flex-col gap-8 py-16">
      <div>
        <Button asChild variant="ghost" className="mb-4 -ml-2">
          <Link href="/studio">
            <ArrowLeft aria-hidden="true" />
            {t("backToStudio")}
          </Link>
        </Button>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Badge variant="secondary" className="mb-2 gap-2">
              <Dumbbell className="size-3.5" aria-hidden="true" />
              {t("badge")}
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight">{t("title")}</h1>
            <p className="text-muted-foreground mt-2 max-w-2xl text-sm">{t("description")}</p>
          </div>
          <Button asChild>
            <Link href="/studio/exercices/nouveau">
              <Plus aria-hidden="true" />
              {t("new")}
            </Link>
          </Button>
        </div>
      </div>

      {exercises.length === 0 ? (
        <Card>
          <CardHeader>
            <Dumbbell className="text-muted-foreground size-6" aria-hidden="true" />
            <CardTitle>{t("emptyTitle")}</CardTitle>
            <CardDescription>{t("emptyDescription")}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/studio/exercices/nouveau">{t("createFirst")}</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {exercises.map((exercise) => (
            <li key={exercise.id}>
              <Card className="flex h-full flex-col">
                <CardHeader>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline">{exerciseT(`types.${exercise.type}`)}</Badge>
                    <Badge variant={exercise.status === "published" ? "secondary" : "outline"}>
                      {exercise.status === "published"
                        ? t("publishedInfo", { version: exercise.publishedVersion ?? 1 })
                        : t("draftInfo", { revision: exercise.revision ?? 0 })}
                    </Badge>
                  </div>
                  <CardTitle role="heading" aria-level={3}>
                    {exercise.title || t("untitled")}
                  </CardTitle>
                  <CardDescription>
                    {t("lastModified", { date: dateFormatter.format(exercise.updatedAt) })}
                  </CardDescription>
                </CardHeader>
                <CardContent className="mt-auto">
                  <Button asChild variant="outline">
                    <Link href={`/studio/exercices/${exercise.id}`}>{t("edit")}</Link>
                  </Button>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </Container>
  );
}
