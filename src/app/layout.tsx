import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: {
    default: "TeachMeCode — Apprendre le développement en pratiquant",
    template: "%s — TeachMeCode",
  },
  description:
    "Plateforme communautaire, gratuite et open source pour apprendre le développement en pratiquant. v1 : algorithmie Java, exercices statiques.",
  applicationName: "TeachMeCode",
  authors: [{ name: "Tech-Me-Code contributors" }],
  openGraph: {
    title: "TeachMeCode",
    description:
      "Apprendre le développement en pratiquant. Cours, exercices et challenges communautaires.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="fr" className={cn("font-sans", geist.variable)}>
      <body className="bg-background text-foreground min-h-dvh antialiased">
        <a
          href="#contenu"
          className="focus:bg-background focus:text-foreground sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:px-4 focus:py-2 focus:shadow-lg"
        >
          Aller au contenu
        </a>
        <div className="flex min-h-dvh flex-col">
          <SiteHeader />
          <main id="contenu" className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
