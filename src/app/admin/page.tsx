import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdmin } from "@/lib/authz";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.metadata");

  return {
    title: t("title"),
    description: t("description"),
  };
}

export const instant = false;

export default async function AdminPage() {
  const session = await requireAdmin();
  const t = await getTranslations("admin");
  const common = await getTranslations("common");

  return (
    <Container className="flex flex-col gap-8 py-16">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Badge variant="secondary" className="mb-2 gap-2">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            {t("badge")}
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight">{t("title")}</h1>
          <p className="text-muted-foreground mt-2 text-sm">
            {t("connectedAs", {
              name: session.user.name ?? "",
              role: session.user.role ?? "user",
            })}
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/tableau-de-bord">
            {common("dashboard")}
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("cardTitle")}</CardTitle>
          <CardDescription>{t("cardDescription")}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">
            {t.rich("body", {
              code: (chunks) => <code>{chunks}</code>,
            })}
          </p>
        </CardContent>
      </Card>
    </Container>
  );
}
