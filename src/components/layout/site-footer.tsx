import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/layout/container";
import { Separator } from "@/components/ui/separator";

const links = [
  { href: "/cours", key: "catalog", external: false },
  { href: "/#parcours", key: "parcours", external: false },
  { href: "/#roadmap", key: "roadmap", external: false },
  {
    href: "https://github.com/Tech-Me-Code/TeachMeCode/blob/main/docs/architecture.md",
    key: "architecture",
    external: true,
  },
  {
    href: "https://github.com/Tech-Me-Code/TeachMeCode/blob/main/CONTRIBUTING.md",
    key: "contribute",
    external: true,
  },
] as const;

export async function SiteFooter() {
  const nav = await getTranslations("nav");
  const t = await getTranslations("footer");

  return (
    <footer className="border-border/60 border-t">
      <Container className="flex flex-col gap-6 py-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-muted-foreground text-sm">
            {t.rich("project", {
              link: (chunks) => (
                <a
                  className="text-foreground hover:text-primary font-medium underline underline-offset-4"
                  href="https://github.com/Tech-Me-Code"
                >
                  {chunks}
                </a>
              ),
            })}
          </p>
          <nav aria-label={t("ariaLabel")} className="flex flex-wrap gap-x-4 gap-y-2">
            {links.map((link) =>
              link.external ? (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-muted-foreground hover:text-foreground text-sm underline-offset-4 hover:underline"
                >
                  {nav(link.key)}
                </a>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-muted-foreground hover:text-foreground text-sm underline-offset-4 hover:underline"
                >
                  {nav(link.key)}
                </Link>
              ),
            )}
          </nav>
        </div>
        <Separator />
        <div className="text-muted-foreground flex flex-col gap-2 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>{t("copyright")}</p>
          <p className="flex flex-wrap gap-4">
            <a
              className="hover:text-foreground underline underline-offset-4"
              href="https://github.com/Tech-Me-Code/TeachMeCode/blob/main/LICENSE"
            >
              {t("codeLicense")}
            </a>
            <a
              className="hover:text-foreground underline underline-offset-4"
              href="https://github.com/Tech-Me-Code/TeachMeCode/blob/main/CONTENT-LICENSE"
            >
              {t("contentLicense")}
            </a>
          </p>
        </div>
      </Container>
    </footer>
  );
}
