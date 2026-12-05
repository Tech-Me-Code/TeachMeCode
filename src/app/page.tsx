import Link from "next/link";
import { ArrowRight, BookOpen, Braces, GitBranch, ShieldCheck, Sparkles } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const features = [
  { icon: BookOpen, key: "essential" },
  { icon: Braces, key: "practice" },
  { icon: ShieldCheck, key: "honest" },
  { icon: GitBranch, key: "community" },
  { icon: Sparkles, key: "noAi" },
] as const;

const milestones = ["m0", "m1", "m2", "m3", "m4", "m5", "m6", "m7"] as const;

export default async function Home() {
  const t = await getTranslations("home");

  return (
    <>
      <section className="border-border/60 border-b">
        <Container className="grid gap-10 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-24">
          <div>
            <Badge variant="outline" className="mb-5 gap-2">
              <span className="size-2 rounded-full bg-emerald-500" aria-hidden="true" />
              {t("badge")}
            </Badge>
            <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              {t("titleStart")}{" "}
              <span className="text-emerald-700 dark:text-emerald-400">{t("titleHighlight")}</span>.
            </h1>
            <p className="text-muted-foreground mt-6 max-w-2xl text-lg leading-relaxed">
              {t("description")}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <a href="https://github.com/Tech-Me-Code/TeachMeCode">
                  {t("ctaRepo")}
                  <ArrowRight aria-hidden="true" />
                </a>
              </Button>
              <Button asChild variant="outline" size="lg">
                <a href="https://github.com/Tech-Me-Code/TeachMeCode/blob/main/docs/architecture.md">
                  {t("ctaArchitecture")}
                </a>
              </Button>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>{t("scope.title")}</CardTitle>
              <CardDescription>{t("scope.description")}</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-sm">
                {(["java", "exercises", "progress", "creation"] as const).map((key) => (
                  <li key={key} className="flex gap-3">
                    <span
                      className="mt-1 size-2 shrink-0 rounded-full bg-emerald-500"
                      aria-hidden="true"
                    />
                    {t(`scope.${key}`)}
                  </li>
                ))}
                <li className="text-muted-foreground flex gap-3">
                  <span
                    className="bg-muted-foreground/40 mt-1 size-2 shrink-0 rounded-full"
                    aria-hidden="true"
                  />
                  {t("scope.execution")}
                </li>
              </ul>
              <Separator className="my-4" />
              <p className="text-muted-foreground text-xs leading-relaxed">{t("scope.note")}</p>
            </CardContent>
          </Card>
        </Container>
      </section>

      <section id="parcours" className="border-border/60 scroll-mt-20 border-b">
        <Container className="py-16">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {t("features.title")}
            </h2>
            <p className="text-muted-foreground mt-3">{t("features.description")}</p>
          </div>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <li key={feature.key}>
                <Card className="h-full">
                  <CardHeader>
                    <feature.icon
                      className="size-5 text-emerald-700 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                    <CardTitle>{t(`features.${feature.key}.title`)}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {t(`features.${feature.key}.description`)}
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
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {t("roadmap.title")}
            </h2>
            <p className="text-muted-foreground mt-3">{t("roadmap.description")}</p>
          </div>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {milestones.map((milestone) => (
              <li key={milestone}>
                <Card size="sm" className="h-full">
                  <CardHeader>
                    <Badge variant="secondary">{t(`roadmap.milestones.${milestone}.label`)}</Badge>
                    <CardTitle>{t(`roadmap.milestones.${milestone}.title`)}</CardTitle>
                    <CardDescription>{t(`roadmap.milestones.${milestone}.detail`)}</CardDescription>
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
              <h2 className="text-xl font-semibold tracking-tight">{t("contribute.title")}</h2>
              <p className="text-muted-foreground mt-2 max-w-2xl text-sm">
                {t("contribute.description")}
              </p>
            </div>
            <Button asChild>
              <Link href="/connexion">
                {t("contribute.cta")}
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </Card>
        </Container>
      </section>
    </>
  );
}
