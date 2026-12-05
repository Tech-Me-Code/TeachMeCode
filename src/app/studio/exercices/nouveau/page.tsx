import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { NewExerciseForm } from "@/features/studio/components/new-exercise-form";
import { requireUser } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("studio.exercises");

  return {
    title: t("newTitle"),
    description: t("newDescription"),
  };
}

export const instant = false;

export default async function NewExercisePage() {
  await requireUser();
  const t = await getTranslations("studio.exercises");

  return (
    <Container className="flex flex-col gap-8 py-16">
      <div>
        <Button asChild variant="ghost" className="mb-4 -ml-2">
          <Link href="/studio/exercices">
            <ArrowLeft aria-hidden="true" />
            {t("backToList")}
          </Link>
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">{t("newTitle")}</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl text-sm">{t("newDescription")}</p>
      </div>

      <NewExerciseForm />
    </Container>
  );
}
