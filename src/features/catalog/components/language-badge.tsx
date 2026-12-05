import { getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui/badge";
import { getLanguage } from "@/domain/languages/registry";

export async function LanguageBadge({
  languageId,
  showNotice = false,
}: {
  languageId: string;
  showNotice?: boolean;
}) {
  const language = getLanguage(languageId);

  if (!language) {
    return <Badge variant="outline">{languageId}</Badge>;
  }

  const t = await getTranslations("catalog");

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="outline">{language.label}</Badge>
      {showNotice ? <span className="text-muted-foreground text-xs">{t("capability")}</span> : null}
    </div>
  );
}
