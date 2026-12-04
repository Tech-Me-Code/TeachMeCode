import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdmin } from "@/lib/authz";

export const metadata: Metadata = {
  title: "Administration",
  description: "Espace d'administration de TeachMeCode.",
};

export const instant = false;

export default async function AdminPage() {
  const session = await requireAdmin();

  return (
    <Container className="flex flex-col gap-8 py-16">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Badge variant="secondary" className="mb-2 gap-2">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Administration
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight">Administration</h1>
          <p className="text-muted-foreground mt-2 text-sm">
            Connecté en tant que {session.user.name} ({session.user.role}).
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
          <CardTitle>Modération et gestion</CardTitle>
          <CardDescription>
            La file de revue, les signalements et la gestion des utilisateurs arrivent avec M5.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">
            Cette page est protégée côté serveur par <code>requireAdmin()</code>. Un utilisateur
            authentifié sans le rôle <code>admin</code> est redirigé.
          </p>
        </CardContent>
      </Card>
    </Container>
  );
}
