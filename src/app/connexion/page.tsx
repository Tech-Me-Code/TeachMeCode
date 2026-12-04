import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { SignInButtons } from "@/features/auth/components/sign-in-buttons";

export const metadata: Metadata = {
  title: "Connexion",
  description: "Connexion à TeachMeCode via GitHub ou Google.",
};

// Page authentifiée : lecture de searchParams et rendu dynamique.
export const instant = false;

function safeRedirect(value: string | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/tableau-de-bord";
  }

  return value;
}

export default async function ConnexionPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string; error?: string }>;
}) {
  const params = await searchParams;
  const redirectTo = safeRedirect(params.redirect);
  const github = Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET);
  const google = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
  const hasProvider = github || google;

  return (
    <Container className="flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-md">
        <div className="mb-5 flex items-center gap-2">
          <Badge variant="outline" className="gap-2">
            <LockKeyhole className="size-3.5" aria-hidden="true" />
            Authentification
          </Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight">Connexion</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          Utilise GitHub ou Google. Aucun mot de passe n&apos;est stocké par TeachMeCode.
        </p>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Se connecter</CardTitle>
            <CardDescription>Choisis ton fournisseur d&apos;identité.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {params.error ? (
              <Alert variant="destructive" role="alert">
                <AlertTitle>Connexion interrompue</AlertTitle>
                <AlertDescription>
                  La connexion n&apos;a pas abouti. Réessaie ou utilise un autre fournisseur.
                </AlertDescription>
              </Alert>
            ) : null}

            {hasProvider ? (
              <SignInButtons github={github} google={google} redirectTo={redirectTo} />
            ) : (
              <Alert>
                <AlertTitle>Configuration OAuth requise</AlertTitle>
                <AlertDescription>
                  Aucun fournisseur n&apos;est configuré. Renseigne{" "}
                  <code className="bg-muted rounded px-1 py-0.5 text-xs">GITHUB_CLIENT_ID</code> /{" "}
                  <code className="bg-muted rounded px-1 py-0.5 text-xs">GITHUB_CLIENT_SECRET</code>{" "}
                  ou les variables Google dans <code className="text-xs">.env.local</code>.
                </AlertDescription>
              </Alert>
            )}

            <Separator />
            <p className="text-muted-foreground text-xs leading-relaxed">
              En continuant, tu acceptes les conditions d&apos;utilisation et la politique de
              confidentialité du projet. Aucune télémétrie n&apos;est collectée.
            </p>
            <Button asChild variant="ghost" className="justify-start">
              <Link href="/">
                <ArrowLeft aria-hidden="true" />
                Retour à l&apos;accueil
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </Container>
  );
}
