import Link from "next/link";
import { ArrowRight, BookOpen, Braces, GitBranch, ShieldCheck, Sparkles } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const features = [
  {
    icon: BookOpen,
    title: "Des parcours qui vont à l'essentiel",
    description:
      "Des leçons courtes, des objectifs clairs et une progression lisible, pensés pour les débutants.",
  },
  {
    icon: Braces,
    title: "Cinq façons de pratiquer",
    description:
      "Quiz, prédiction, Parsons, texte à trous et debug : lire, tracer, réorganiser, compléter, corriger.",
  },
  {
    icon: ShieldCheck,
    title: "Honnête sur ses capacités",
    description:
      "La v1 n'exécute pas de Java. L'interface l'affiche clairement, sans bouton « Exécuter » factice.",
  },
  {
    icon: GitBranch,
    title: "Créé par la communauté",
    description:
      "Chaque membre peut composer des cours et des challenges, les versionner et les partager.",
  },
  {
    icon: Sparkles,
    title: "Sans IA et sans analytics",
    description:
      "Aucune dépendance à un modèle génératif, aucun cookie publicitaire, aucune télémétrie.",
  },
];

const milestones = [
  { label: "M0", title: "Socle technique", detail: "Auth, base, CI, sécurité" },
  { label: "M1", title: "Contenu & catalogue", detail: "Cours Java, leçons, registre" },
  { label: "M2", title: "Apprentissage", detail: "5 types, feedback, XP" },
  { label: "M3", title: "Studio cours", detail: "BlockNote, aperçu, publication" },
  { label: "M4", title: "Studio exercices", detail: "Builders des 5 types" },
  { label: "M5", title: "Modération", detail: "Signalements, rôles, audit" },
  { label: "M6", title: "Qualité", detail: "RGPD, WCAG, E2E, public" },
  { label: "M7", title: "Extensions", detail: "Contrat runner, guides" },
];

export default function Home() {
  return (
    <>
      <section className="border-border/60 border-b">
        <Container className="grid gap-10 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-24">
          <div>
            <Badge variant="outline" className="mb-5 gap-2">
              <span className="size-2 rounded-full bg-emerald-500" aria-hidden="true" />
              Première version : algorithmie Java
            </Badge>
            <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Apprendre le développement en{" "}
              <span className="text-emerald-700 dark:text-emerald-400">pratiquant vraiment</span>.
            </h1>
            <p className="text-muted-foreground mt-6 max-w-2xl text-lg leading-relaxed">
              Des cours communautaires, des exercices variés et des feedbacks utiles. Pas de vidéos
              interminables, pas de QCM isolés : lire, prédire, réorganiser, compléter et corriger
              du code.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <a href="https://github.com/Tech-Me-Code/TeachMeCode">
                  Voir le dépôt
                  <ArrowRight aria-hidden="true" />
                </a>
              </Button>
              <Button asChild variant="outline" size="lg">
                <a href="https://github.com/Tech-Me-Code/TeachMeCode/blob/main/docs/architecture.md">
                  Lire l&apos;architecture
                </a>
              </Button>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Périmètre v1</CardTitle>
              <CardDescription>Ce qui sera réellement disponible au lancement.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-sm">
                <li className="flex gap-3">
                  <span
                    className="mt-1 size-2 shrink-0 rounded-full bg-emerald-500"
                    aria-hidden="true"
                  />
                  Java 21, algorithmie sans POO
                </li>
                <li className="flex gap-3">
                  <span
                    className="mt-1 size-2 shrink-0 rounded-full bg-emerald-500"
                    aria-hidden="true"
                  />
                  5 types d&apos;exercices statiques
                </li>
                <li className="flex gap-3">
                  <span
                    className="mt-1 size-2 shrink-0 rounded-full bg-emerald-500"
                    aria-hidden="true"
                  />
                  Progression, XP et reprise
                </li>
                <li className="flex gap-3">
                  <span
                    className="mt-1 size-2 shrink-0 rounded-full bg-emerald-500"
                    aria-hidden="true"
                  />
                  Création et publication de contenus
                </li>
                <li className="text-muted-foreground flex gap-3">
                  <span
                    className="bg-muted-foreground/40 mt-1 size-2 shrink-0 rounded-full"
                    aria-hidden="true"
                  />
                  Exécution de code : phase 2
                </li>
              </ul>
              <Separator className="my-4" />
              <p className="text-muted-foreground text-xs leading-relaxed">
                La v1 ne compile ni n&apos;exécute de Java. Les extraits complets sont vérifiés hors
                plateforme, en CI, avec Temurin 21.
              </p>
            </CardContent>
          </Card>
        </Container>
      </section>

      <section id="parcours" className="border-border/60 scroll-mt-20 border-b">
        <Container className="py-16">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Ce que nous construisons
            </h2>
            <p className="text-muted-foreground mt-3">
              Une base simple, sûre et extensible. Les fonctionnalités avancées viendront après
              validation du cœur pédagogique.
            </p>
          </div>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <li key={feature.title}>
                <Card className="h-full">
                  <CardHeader>
                    <feature.icon
                      className="size-5 text-emerald-700 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                    <CardTitle>{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section id="roadmap" className="border-border/60 scroll-mt-20 border-b">
        <Container className="py-16">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Feuille de route</h2>
            <p className="text-muted-foreground mt-3">
              Huit milestones, un backlog d&apos;issues et des critères de sortie explicites.
            </p>
          </div>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {milestones.map((milestone) => (
              <li key={milestone.label}>
                <Card size="sm" className="h-full">
                  <CardHeader>
                    <Badge variant="secondary">{milestone.label}</Badge>
                    <CardTitle>{milestone.title}</CardTitle>
                    <CardDescription>{milestone.detail}</CardDescription>
                  </CardHeader>
                </Card>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section>
        <Container className="py-16">
          <Card className="flex flex-col items-start justify-between gap-6 p-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">Envie de contribuer ?</h2>
              <p className="text-muted-foreground mt-2 max-w-2xl text-sm">
                Le projet est open source. Les issues, les milestones et la documentation sont
                publics.
              </p>
            </div>
            <Button asChild>
              <Link href="/connexion">
                Se connecter
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </Card>
        </Container>
      </section>
    </>
  );
}
