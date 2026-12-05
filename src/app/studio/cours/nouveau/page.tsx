import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { NewCourseForm } from "@/features/studio/components/new-course-form";
import { requireUser } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("studio.new");

  return {
    title: t("title"),
    description: t("description"),
  };
}

export const instant = false;

export default async function NewCoursePage() {
  await requireUser();
  const t = await getTranslations("studio.new");
  const studio = await getTranslations("studio");

  return (
    <Container className="flex max-w-3xl flex-col gap-6 py-16">
      <Button asChild variant="ghost" className="self-start">
        <Link href="/studio">
          <ArrowLeft aria-hidden="true" />
          {studio("editor.backToList")}
        </Link>
      </Button>

      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t("title")}</h1>
        <p className="text-muted-foreground mt-2 text-sm">{t("description")}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("title")}</CardTitle>
          <CardDescription>{t("description")}</CardDescription>
        </CardHeader>
        <CardContent>
          <NewCourseForm />
        </CardContent>
      </Card>
    </Container>
  );
}
