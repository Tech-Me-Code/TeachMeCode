import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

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
    <html lang="fr">
      <body className="min-h-dvh bg-slate-50 text-slate-950 antialiased">
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-slate-950 focus:shadow-lg"
        >
          Aller au contenu
        </a>
        {children}
      </body>
    </html>
  );
}
