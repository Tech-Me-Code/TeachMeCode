"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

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

export function MobileNav() {
  const t = useTranslations("nav");
  const common = useTranslations("common");

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label={t("openMenu")}>
          <Menu aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-80">
        <SheetHeader>
          <SheetTitle>{t("title")}</SheetTitle>
          <SheetDescription>{t("description")}</SheetDescription>
        </SheetHeader>
        <nav aria-label={t("mobile")} className="flex flex-col gap-1 px-4">
          {links.map((link) =>
            link.external ? (
              <SheetClose asChild key={link.href}>
                <a
                  href={link.href}
                  className="text-foreground hover:bg-muted rounded-md px-3 py-2 text-sm font-medium transition-colors"
                >
                  {t(link.key)}
                </a>
              </SheetClose>
            ) : (
              <SheetClose asChild key={link.href}>
                <Link
                  href={link.href}
                  className="text-foreground hover:bg-muted rounded-md px-3 py-2 text-sm font-medium transition-colors"
                >
                  {t(link.key)}
                </Link>
              </SheetClose>
            ),
          )}
        </nav>
        <div className="border-border mt-auto border-t p-4">
          <SheetClose asChild>
            <Button asChild className="w-full">
              <Link href="/connexion">{common("signIn")}</Link>
            </Button>
          </SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  );
}
