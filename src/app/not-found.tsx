import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function NotFoundPage() {
  const t = await getTranslations("notFound");

  return (
    <Container className="flex min-h-[60vh] items-center justify-center py-16">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>{t("title")}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p className="text-muted-foreground text-sm">{t("description")}</p>
          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link href="/">
                <ArrowLeft aria-hidden="true" />
                {t("backHome")}
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/cours">
                <BookOpen aria-hidden="true" />
                {t("catalog")}
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </Container>
  );
}
