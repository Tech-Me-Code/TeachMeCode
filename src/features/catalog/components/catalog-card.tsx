import Link from "next/link";
import { Clock, UserRound } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { CatalogItem } from "@/features/catalog/queries";
import { LanguageBadge } from "./language-badge";

export async function CatalogCard({ item }: { item: CatalogItem }) {
  const t = await getTranslations("catalog");

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{t(`levels.${item.level}`)}</Badge>
          <LanguageBadge languageId={item.languageId} showNotice />
        </div>
        <CardTitle role="heading" aria-level={2}>
          <Link
            className="hover:text-primary underline-offset-4 hover:underline"
            href={`/cours/${item.slug}`}
          >
            {item.title}
          </Link>
        </CardTitle>
        <CardDescription>{item.description}</CardDescription>
      </CardHeader>
      <CardContent className="mt-auto flex flex-col gap-4">
        <ul className="text-muted-foreground flex flex-wrap gap-x-4 gap-y-2 text-sm">
          <li className="flex items-center gap-1.5">
            <Clock className="size-4" aria-hidden="true" />
            {t("minutes", { minutes: item.estimatedMinutes })}
          </li>
          <li className="flex items-center gap-1.5">
            <UserRound className="size-4" aria-hidden="true" />
            {t("by", { author: item.authorName })}
          </li>
        </ul>
        <div className="flex flex-wrap gap-2">
          {item.categoryIds.slice(0, 3).map((category) => (
            <Badge key={category} variant="outline">
              {t(`categories.${category}`)}
            </Badge>
          ))}
        </div>
        <Button asChild variant="outline" className="w-full">
          <Link href={`/cours/${item.slug}`}>{t("viewCourse")}</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
