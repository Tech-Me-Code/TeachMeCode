import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { buildCatalogHref, type CatalogSearchParams } from "@/features/catalog/search-params";

export async function CatalogPagination({
  page,
  totalPages,
  params,
}: {
  page: number;
  totalPages: number;
  params: CatalogSearchParams;
}) {
  const t = await getTranslations("catalog");

  if (totalPages <= 1) {
    return null;
  }

  return (
    <nav
      aria-label={t("pagination.label")}
      className="flex flex-wrap items-center justify-between gap-3"
    >
      <Button asChild={page > 1} variant="outline" disabled={page <= 1}>
        {page > 1 ? (
          <Link href={buildCatalogHref(params, { page: page - 1 })}>
            {t("pagination.previous")}
          </Link>
        ) : (
          <span>{t("pagination.previous")}</span>
        )}
      </Button>
      <p className="text-muted-foreground text-sm">
        {t("pagination.summary", { page, total: totalPages })}
      </p>
      <Button asChild={page < totalPages} variant="outline" disabled={page >= totalPages}>
        {page < totalPages ? (
          <Link href={buildCatalogHref(params, { page: page + 1 })}>{t("pagination.next")}</Link>
        ) : (
          <span>{t("pagination.next")}</span>
        )}
      </Button>
    </nav>
  );
}
