import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";
import { MobileNav } from "@/components/layout/mobile-nav";
import { UserMenu } from "@/components/layout/user-menu";

const links = [
  { href: "/#parcours", label: "Parcours" },
  { href: "/#roadmap", label: "Roadmap" },
  {
    href: "https://github.com/Tech-Me-Code/TeachMeCode/blob/main/CONTRIBUTING.md",
    label: "Contribuer",
    external: true,
  },
];

export function SiteHeader() {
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
            <span className="text-sm font-semibold tracking-tight">TeachMeCode</span>
            <span className="text-muted-foreground text-xs">Learn. Code. Build. Share.</span>
          </span>
        </Link>

        <nav aria-label="Navigation principale" className="hidden items-center gap-1 md:flex">
          {links.map((link) =>
            link.external ? (
              <Button key={link.href} asChild variant="ghost" size="sm">
                <a href={link.href}>{link.label}</a>
              </Button>
            ) : (
              <Button key={link.href} asChild variant="ghost" size="sm">
                <Link href={link.href}>{link.label}</Link>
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
