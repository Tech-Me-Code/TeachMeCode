"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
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
  { href: "/#parcours", label: "Parcours" },
  { href: "/#roadmap", label: "Roadmap" },
  {
    href: "https://github.com/Tech-Me-Code/TeachMeCode/blob/main/CONTRIBUTING.md",
    label: "Contribuer",
    external: true,
  },
];

export function MobileNav() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="Ouvrir le menu de navigation"
        >
          <Menu aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-80">
        <SheetHeader>
          <SheetTitle>Navigation</SheetTitle>
          <SheetDescription>Parcourir TeachMeCode et rejoindre la communauté.</SheetDescription>
        </SheetHeader>
        <nav aria-label="Navigation mobile" className="flex flex-col gap-1 px-4">
          {links.map((link) =>
            link.external ? (
              <SheetClose asChild key={link.href}>
                <a
                  href={link.href}
                  className="text-foreground hover:bg-muted rounded-md px-3 py-2 text-sm font-medium transition-colors"
                >
                  {link.label}
                </a>
              </SheetClose>
            ) : (
              <SheetClose asChild key={link.href}>
                <Link
                  href={link.href}
                  className="text-foreground hover:bg-muted rounded-md px-3 py-2 text-sm font-medium transition-colors"
                >
                  {link.label}
                </Link>
              </SheetClose>
            ),
          )}
        </nav>
        <div className="border-border mt-auto border-t p-4">
          <SheetClose asChild>
            <Button asChild className="w-full">
              <Link href="/connexion">Se connecter</Link>
            </Button>
          </SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  );
}
