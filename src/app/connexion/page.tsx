import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Connexion",
  description: "Connexion à TeachMeCode via GitHub ou Google.",
};

export default function ConnexionPage() {
  return (
    <Container className="flex min-h-[60vh] items-center justify-center py-16">
      <Card className="w-full max-w-md">
        <CardHeader>
          <Badge variant="outline" className="w-fit gap-2">
            <LockKeyhole className="size-3.5" aria-hidden="true" />
            Authentification
          </Badge>
          <CardTitle>La connexion arrive bientôt</CardTitle>
          <CardDescription>
            L&apos;intégration GitHub et Google sera activée avec le socle d&apos;authentification
            (M0, issue #4).
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <p className="text-muted-foreground text-sm">
            En attendant, tu peux explorer la roadmap et la documentation du projet.
          </p>
          <Button asChild variant="outline">
            <Link href="/">
              <ArrowLeft aria-hidden="true" />
              Retour à l&apos;accueil
            </Link>
          </Button>
        </CardContent>
      </Card>
    </Container>
  );
}
