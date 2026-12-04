import { ArrowRight, BookOpen, Braces, GitBranch, ShieldCheck, Sparkles } from "lucide-react";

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

export default function Home() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-6 py-6 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            aria-hidden="true"
            className="flex size-10 items-center justify-center rounded-xl bg-slate-950 text-sm font-bold text-white"
          >
            TMC
          </div>
          <div>
            <p className="text-base font-semibold tracking-tight">TeachMeCode</p>
            <p className="text-xs text-slate-500">Learn. Code. Build. Share.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-amber-900">
            v0.1 — en construction
          </span>
          <a
            className="rounded-full border border-slate-300 px-3 py-1 text-slate-700 transition hover:border-slate-400 hover:text-slate-950"
            href="https://github.com/Tech-Me-Code/TeachMeCode/milestones"
          >
            Roadmap
          </a>
        </div>
      </header>

      <main id="contenu" className="flex-1">
        <section className="grid gap-10 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-24">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-3 py-1 text-sm text-slate-600">
              <span className="size-2 rounded-full bg-emerald-500" aria-hidden="true" />
              Première version : algorithmie Java
            </p>
            <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Apprendre le développement en{" "}
              <span className="text-emerald-700">pratiquant vraiment</span>.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-600">
              Des cours communautaires, des exercices variés et des feedbacks utiles. Pas de vidéos
              interminables, pas de QCM isolés : lire, prédire, réorganiser, compléter et corriger
              du code.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                href="https://github.com/Tech-Me-Code/TeachMeCode"
              >
                Voir le dépôt
                <ArrowRight className="size-4" aria-hidden="true" />
              </a>
              <a
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:border-slate-400"
                href="https://github.com/Tech-Me-Code/TeachMeCode/blob/main/docs/architecture.md"
              >
                Lire l&apos;architecture
              </a>
            </div>
          </div>

          <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-semibold tracking-wide text-slate-500 uppercase">
              Périmètre v1
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-700">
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
              <li className="flex gap-3 text-slate-500">
                <span
                  className="mt-1 size-2 shrink-0 rounded-full bg-slate-300"
                  aria-hidden="true"
                />
                Exécution de code : phase 2
              </li>
            </ul>
            <p className="mt-6 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-500">
              La v1 ne compile ni n&apos;exécute de Java. Les extraits complets sont vérifiés hors
              plateforme, en CI, avec Temurin 21.
            </p>
          </aside>
        </section>

        <section aria-labelledby="features-title" className="pb-16">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 id="features-title" className="text-2xl font-semibold tracking-tight">
                Ce que nous construisons
              </h2>
              <p className="mt-2 max-w-2xl text-slate-600">
                Une base simple, sûre et extensible. Les fonctionnalités avancées viendront après
                validation du cœur pédagogique.
              </p>
            </div>
          </div>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <li key={feature.title} className="rounded-xl border border-slate-200 bg-white p-5">
                <feature.icon className="size-5 text-emerald-700" aria-hidden="true" />
                <h3 className="mt-4 font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{feature.description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="roadmap-title" className="pb-16">
          <h2 id="roadmap-title" className="text-2xl font-semibold tracking-tight">
            Feuille de route
          </h2>
          <p className="mt-2 max-w-2xl text-slate-600">
            Huit milestones, un backlog d&apos;issues et des critères de sortie explicites.
          </p>
          <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {milestones.map((milestone) => (
              <li key={milestone.label} className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-semibold tracking-wide text-emerald-700">
                  {milestone.label}
                </p>
                <p className="mt-1 font-semibold">{milestone.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{milestone.detail}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="flex flex-col gap-3 border-t border-slate-200 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <p>
          TeachMeCode — projet open source de l&apos;organisation{" "}
          <a
            className="underline underline-offset-2 hover:text-slate-800"
            href="https://github.com/Tech-Me-Code"
          >
            Tech-Me-Code
          </a>
          .
        </p>
        <p className="flex flex-wrap gap-4">
          <a
            className="underline underline-offset-2 hover:text-slate-800"
            href="https://github.com/Tech-Me-Code/TeachMeCode/blob/main/LICENSE"
          >
            AGPL-3.0
          </a>
          <a
            className="underline underline-offset-2 hover:text-slate-800"
            href="https://github.com/Tech-Me-Code/TeachMeCode/blob/main/CONTENT-LICENSE"
          >
            CC BY-SA 4.0
          </a>
        </p>
      </footer>
    </div>
  );
}
