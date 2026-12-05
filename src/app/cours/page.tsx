import type { Metadata } from "next";
import Link from "next/link";
import { SearchX } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CatalogCard } from "@/features/catalog/components/catalog-card";
import { CatalogFilters } from "@/features/catalog/components/catalog-filters";
import { CatalogPagination } from "@/features/catalog/components/catalog-pagination";
import { listPublishedCourses } from "@/features/catalog/queries";
import {
  parseCatalogSearchParams,
  toCatalogFilters,
  type CatalogSearchParams,
} from "@/features/catalog/search-params";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("catalog.metadata");

  return {
    title: t("title"),
    description: t("description"),
  };
}

// Le catalogue dépend des filtres de recherche et de la base.
export const instant = false;

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const rawParams = await searchParams;
  const params: CatalogSearchParams = parseCatalogSearchParams(rawParams);
  const result = await listPublishedCourses(toCatalogFilters(params));
  const t = await getTranslations("catalog");

  return (
    <Container className="flex flex-col gap-8 py-16">
      <div className="max-w-3xl">
        <Badge variant="outline" className="mb-3">
          {t("badge")}
        </Badge>
        <h1 className="text-4xl font-bold tracking-tight">{t("title")}</h1>
        <p className="text-muted-foreground mt-3 text-lg leading-relaxed">{t("description")}</p>
      </div>

      <CatalogFilters params={params} />

      <div className="flex items-center justify-between gap-4">
        <p className="text-muted-foreground text-sm" aria-live="polite">
          {t("resultCount", { count: result.total })}
        </p>
      </div>

      {result.items.length > 0 ? (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {result.items.map((item) => (
            <li key={item.id}>
              <CatalogCard item={item} />
            </li>
          ))}
        </ul>
      ) : (
        <Card>
          <CardHeader className="items-start">
            <SearchX className="text-muted-foreground size-6" aria-hidden="true" />
            <CardTitle>{t("emptyTitle")}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-start gap-4">
            <p className="text-muted-foreground text-sm">{t("emptyDescription")}</p>
            <Button asChild variant="outline">
              <Link href="/cours">{t("clearFilters")}</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      <CatalogPagination page={result.page} totalPages={result.totalPages} params={params} />
    </Container>
  );
}
