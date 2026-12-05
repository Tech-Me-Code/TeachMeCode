import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { COURSE_CATEGORIES, COURSE_LEVELS } from "@/domain/content/common";
import { LANGUAGES } from "@/domain/languages/registry";
import {
  hasActiveCatalogFilters,
  type CatalogSearchParams,
} from "@/features/catalog/search-params";

const DURATIONS = ["court", "moyen", "long"] as const;

const selectClassName =
  "border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 h-9 w-full rounded-md border px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px]";

export async function CatalogFilters({ params }: { params: CatalogSearchParams }) {
  const t = await getTranslations("catalog");

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("filtersTitle")}</CardTitle>
        <CardDescription>{t("filtersDescription")}</CardDescription>
      </CardHeader>
      <CardContent>
        <form action="/cours" method="get" className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
          <div className="flex flex-col gap-2 lg:col-span-2">
            <Label htmlFor="catalogue-q">{t("searchLabel")}</Label>
            <Input
              id="catalogue-q"
              name="q"
              type="search"
              defaultValue={params.q ?? ""}
              placeholder={t("searchPlaceholder")}
              maxLength={100}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="catalogue-langage">{t("languageLabel")}</Label>
            <select
              id="catalogue-langage"
              name="langage"
              defaultValue={params.langage ?? ""}
              className={selectClassName}
            >
              <option value="">{t("all")}</option>
              {LANGUAGES.map((language) => (
                <option key={language.id} value={language.id}>
                  {language.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="catalogue-niveau">{t("levelLabel")}</Label>
            <select
              id="catalogue-niveau"
              name="niveau"
              defaultValue={params.niveau ?? ""}
              className={selectClassName}
            >
              <option value="">{t("all")}</option>
              {COURSE_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {t(`levels.${level}`)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="catalogue-categorie">{t("categoryLabel")}</Label>
            <select
              id="catalogue-categorie"
              name="categorie"
              defaultValue={params.categorie ?? ""}
              className={selectClassName}
            >
              <option value="">{t("all")}</option>
              {COURSE_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {t(`categories.${category}`)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="catalogue-duree">{t("durationLabel")}</Label>
            <select
              id="catalogue-duree"
              name="duree"
              defaultValue={params.duree ?? ""}
              className={selectClassName}
            >
              <option value="">{t("all")}</option>
              {DURATIONS.map((duration) => (
                <option key={duration} value={duration}>
                  {t(`durations.${duration}`)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2 md:col-span-2 lg:col-span-6">
            <Button type="submit">{t("submit")}</Button>
            {hasActiveCatalogFilters(params) ? (
              <Button asChild variant="ghost">
                <Link href="/cours">{t("reset")}</Link>
              </Button>
            ) : null}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
