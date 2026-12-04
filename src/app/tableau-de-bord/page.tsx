import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, UserRound } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Tableau de bord",
  description: "Reprendre son parcours et suivre sa progression sur TeachMeCode.",
};

// Page protégée : session et données utilisateur lues à chaque requête.
export const instant = false;

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default async function TableauDeBordPage() {
  const session = await requireUser();
  const user = session.user;

  return (
    <Container className="flex flex-col gap-8 py-16">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Avatar className="size-14">
            <AvatarImage src={user.image ?? undefined} alt="" />
            <AvatarFallback>
              {initials(user.name) || <UserRound aria-hidden="true" />}
            </AvatarFallback>
          </Avatar>
          <div>
            <Badge variant="secondary" className="mb-1">
              Tableau de bord
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight">Bonjour, {user.name}.</h1>
            <p className="text-muted-foreground text-sm">{user.email}</p>
          </div>
        </div>
        <Button asChild variant="outline">
          <Link href="/">
            Retour à l&apos;accueil
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <BookOpen
              className="size-5 text-emerald-700 dark:text-emerald-400"
              aria-hidden="true"
            />
            <CardTitle>Prochain parcours</CardTitle>
            <CardDescription>
              Le catalogue Java et les premiers exercices arrivent avec M1 et M2.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm">
              Ta progression, ton XP et tes tentatives seront affichés ici dès que le moteur
              d&apos;exercices sera en place.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <UserRound
              className="size-5 text-emerald-700 dark:text-emerald-400"
              aria-hidden="true"
            />
            <CardTitle>Ton compte</CardTitle>
            <CardDescription>Connexion OAuth active.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            <p className="text-muted-foreground">
              Les préférences de profil, l&apos;export et la suppression de compte arriveront avec
              M6.
            </p>
            <Separator />
            <p className="text-muted-foreground text-xs">
              Aucun mot de passe n&apos;est stocké. La session est gérée par Better Auth.
            </p>
          </CardContent>
        </Card>
      </div>
    </Container>
  );
}
