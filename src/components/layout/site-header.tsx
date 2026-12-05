import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";
import { MobileNav } from "@/components/layout/mobile-nav";
import { UserMenu } from "@/components/layout/user-menu";

const links = [
  { href: "/cours", key: "catalog", external: false },
  { href: "/#parcours", key: "parcours", external: false },
  { href: "/#roadmap", key: "roadmap", external: false },
  {
    href: "https://github.com/Tech-Me-Code/TeachMeCode/blob/main/CONTRIBUTING.md",
    key: "contribute",
    external: true,
  },
] as const;

export async function SiteHeader() {
  const t = await getTranslations("nav");
  const common = await getTranslations("common");

  return (
    <header className="border-border/60 bg-background/85 sticky top-0 z-40 border-b backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="focus-visible:ring-ring/50 flex items-center gap-3 rounded-md focus-visible:ring-3"
        >
          <span
            aria-hidden="true"
            className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-lg"
          >
            <GraduationCap className="size-5" />
          </span>
          <span className="flex flex-col">
            <span className="text-sm font-semibold tracking-tight">{common("brand")}</span>
            <span className="text-muted-foreground text-xs">{common("tagline")}</span>
          </span>
        </Link>

        <nav aria-label={t("main")} className="hidden items-center gap-1 md:flex">
          {links.map((link) =>
            link.external ? (
              <Button key={link.href} asChild variant="ghost" size="sm">
                <a href={link.href}>{t(link.key)}</a>
              </Button>
            ) : (
              <Button key={link.href} asChild variant="ghost" size="sm">
                <Link href={link.href}>{t(link.key)}</Link>
              </Button>
            ),
          )}
        </nav>

        <div className="flex items-center gap-2">
          <UserMenu />
          <MobileNav />
        </div>
      </Container>
    </header>
  );
}
