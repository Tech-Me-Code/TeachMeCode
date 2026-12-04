import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, PenSquare } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Studio",
  description: "Créer des cours et des exercices sur TeachMeCode.",
};

export const instant = false;

export default async function StudioPage() {
  const session = await requireUser();

  return (
    <Container className="flex flex-col gap-8 py-16">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Badge variant="secondary" className="mb-2 gap-2">
            <PenSquare className="size-3.5" aria-hidden="true" />
            Studio
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight">Studio de création</h1>
          <p className="text-muted-foreground mt-2 text-sm">
            Connecté en tant que {session.user.name}.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/tableau-de-bord">
            Tableau de bord
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Créer un cours</CardTitle>
          <CardDescription>
            L&apos;éditeur BlockNote et le builder de cours arrivent avec M3.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">
            Cette page est protégée côté serveur par <code>requireUser()</code>. Le premier contenu
            passera en revue avant publication.
          </p>
        </CardContent>
      </Card>
    </Container>
  );
}
