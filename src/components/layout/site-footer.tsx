import Link from "next/link";
import { Container } from "@/components/layout/container";
import { Separator } from "@/components/ui/separator";

const links = [
  { href: "/#parcours", label: "Parcours" },
  { href: "/#roadmap", label: "Roadmap" },
  {
    href: "https://github.com/Tech-Me-Code/TeachMeCode/blob/main/docs/architecture.md",
    label: "Architecture",
    external: true,
  },
  {
    href: "https://github.com/Tech-Me-Code/TeachMeCode/blob/main/CONTRIBUTING.md",
    label: "Contribuer",
    external: true,
  },
];

export function SiteFooter() {
  return (
    <footer className="border-border/60 border-t">
      <Container className="flex flex-col gap-6 py-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-muted-foreground text-sm">
            TeachMeCode — projet open source de l&apos;organisation{" "}
            <a
              className="text-foreground hover:text-primary font-medium underline underline-offset-4"
              href="https://github.com/Tech-Me-Code"
            >
              Tech-Me-Code
            </a>
            .
          </p>
          <nav aria-label="Navigation de pied de page" className="flex flex-wrap gap-x-4 gap-y-2">
            {links.map((link) =>
              link.external ? (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-muted-foreground hover:text-foreground text-sm underline-offset-4 hover:underline"
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-muted-foreground hover:text-foreground text-sm underline-offset-4 hover:underline"
                >
                  {link.label}
                </Link>
              ),
            )}
          </nav>
        </div>
        <Separator />
        <div className="text-muted-foreground flex flex-col gap-2 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>© Tech-Me-Code contributors. Aucune télémétrie.</p>
          <p className="flex flex-wrap gap-4">
            <a
              className="hover:text-foreground underline underline-offset-4"
              href="https://github.com/Tech-Me-Code/TeachMeCode/blob/main/LICENSE"
            >
              Code : AGPL-3.0
            </a>
            <a
              className="hover:text-foreground underline underline-offset-4"
              href="https://github.com/Tech-Me-Code/TeachMeCode/blob/main/CONTENT-LICENSE"
            >
              Contenus : CC BY-SA 4.0
            </a>
          </p>
        </div>
      </Container>
    </footer>
  );
}
