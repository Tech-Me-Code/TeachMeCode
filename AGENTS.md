# TeachMeCode — Project Instructions

## Mission

TeachMeCode est une plateforme communautaire, gratuite et open source pour apprendre le développement en pratiquant. La première version enseigne **l'algorithmie procédurale en Java 21**, sans POO, avec des exercices statiques et honnêtes : lire, tracer, prédire, réorganiser, compléter et corriger du code.

Le brief produit complet se trouve dans [`docs/brief-produit.md`](docs/brief-produit.md). Les décisions d'architecture sont dans [`docs/adr/`](docs/adr/).

## Périmètre de la v1

- Catalogue public de cours et de challenges.
- Connexion OAuth GitHub et Google.
- Cours Java composés de modules, leçons et exercices.
- Cinq types d'exercices : `quiz`, `predict`, `parsons`, `fill`, `debug`.
- Feedback déterministe, indices progressifs et solution.
- Progression, reprise, XP et niveaux.
- Studio de création de cours et d'exercices.
- Revue du premier contenu, puis publication immédiate.
- Signalements, masquage, rôles, bannissement et journal d'audit.
- Export JSON et suppression de compte.
- Interface française, i18n préparée, responsive et WCAG 2.2 AA.

## Non-objectifs et contraintes non négociables

- **Aucune exécution de code en v1.** Pas de JVM, pas de compilation, pas de conteneur, pas de Local Runner fonctionnel. Ne jamais afficher un bouton « Exécuter » factice.
- **Aucune dépendance IA.** Pas d'appel à un modèle génératif, pas de clé API, pas de fonction essentielle assistée par IA.
- **Aucun analytics** et aucun cookie non essentiel en v1.
- **Aucun email transactionnel** en v1 ; l'authentification est OAuth uniquement.
- **Aucun HTML brut** issu du contenu utilisateur. Le contenu riche est stocké en JSON et rendu par des composants React.
- **Aucune autorisation uniquement côté client.** Toute mutation vérifie les droits côté serveur.
- **Aucune modification silencieuse d'un contenu publié.** Publier crée un snapshot immuable.
- **Aucun secret dans le dépôt, le client ou les logs.**
- **Aucune promesse de support non implémenté.** Le registre des langages déclare explicitement les capacités réelles.

## Stack

| Brique           | Choix                                                    |
| ---------------- | -------------------------------------------------------- |
| Framework        | Next.js 16 App Router, React 19, TypeScript strict       |
| UI               | Tailwind CSS 4, shadcn/ui, BlockNote `@blocknote/shadcn` |
| Éditeur de code  | CodeMirror 6 + `@codemirror/lang-java`                   |
| Base de données  | PostgreSQL (Neon) + Drizzle ORM                          |
| Authentification | Better Auth, OAuth GitHub/Google, plugin admin           |
| Validation       | Zod                                                      |
| Stockage média   | Cloudflare R2, SDK S3                                    |
| Images           | `sharp` pour ré-encoder et supprimer les métadonnées     |
| i18n             | `next-intl`, locale `fr`                                 |
| Tests            | Vitest, Playwright, axe-core                             |
| CI/CD            | GitHub Actions, Vercel, Neon, R2                         |

## Carte du dépôt

```text
src/
  app/                 Routes et layouts Next.js
  components/          UI partagée, composants shadcn
  features/            Catalogue, apprentissage, studio, modération, compte
  domain/              TypeScript pur : exercices, contenu, XP, contrat runner
  db/                  Schéma Drizzle, client, requêtes
  lib/                 Auth, R2, rate limiting, i18n, sécurité, utilitaires
content/               Contenus seedés et manifestes de vérification Java
docs/                  Brief, architecture, modèle de contenu, sécurité, ADRs
scripts/               Seed, validation de contenu, vérification Java
.opencode/skills/      Skills projet chargeables par les agents
```

Règles de frontière :

- `domain/` ne dépend ni de React, ni de Next.js, ni de la base.
- `features/` orchestre le domaine et la base.
- `app/` ne contient pas de règle métier profonde.
- Les Server Actions et Route Handlers sont les seules entrées de mutation.
- Les requêtes SQL restent dans `src/db/` ou dans les features qui les possèdent.

## Commandes

```bash
pnpm install
pnpm dev
pnpm build
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm format
pnpm db:up
pnpm db:down
pnpm db:logs
pnpm db:studio
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm auth:check
pnpm content:validate
pnpm content:verify
```

Avant de considérer une tâche terminée : `pnpm lint`, `pnpm typecheck`, `pnpm test` et `pnpm build` doivent passer.

## Règles de contenu

- Langue des contenus et de l'interface : français.
- Java 21, algorithmie procédurale. Pas de classes, d'objets, d'héritage, d'`ArrayList` ou de `HashMap` en v1.
- Les extraits Java complets et exécutables doivent être marqués `runnable` et vérifiés en CI avec Temurin 21.
- Les extraits incomplets (trous, Parsons, debug) ne sont pas exécutés ; ils sont validés par schéma et relecture humaine.
- Chaque exercice contient : consigne, réponse attendue, indices progressifs, feedback correct/incorrect, solution et attribution de licence.
- Ne jamais publier un exercice dont la solution de référence est incohérente ou dont les réponses acceptées sont ambiguës.
- Les contenus publiés sont immuables ; toute modification crée une nouvelle version.
- Les challenges sont réutilisables entre cours avec attribution à l'auteur d'origine.

## Règles du moteur d'exercices

- Un évaluateur est une fonction pure : `evaluate(definition, answer) → result`.
- Le client peut évaluer pour un feedback immédiat ; **le serveur réévalue toujours** avant d'enregistrer une tentative ou de créditer l'XP.
- L'XP n'est créditée qu'à la première réussite d'une version d'exercice.
- Les corrigés sont dans le contenu et peuvent être inspectés : la v1 sert l'apprentissage personnel, pas une certification.
- Ajouter un type d'exercice ne doit pas modifier le cœur : schéma Zod + évaluateur + composant + tests.

## Règles de sécurité

- OAuth uniquement ; lier les comptes seulement si l'email est vérifié par le fournisseur.
- Sessions httpOnly, `secure`, `sameSite=lax` ; révocation au bannissement.
- Rôles : `user`, `moderator`, `admin` ; `creator` est une capacité (`creator_verified_at`).
- Vérifier l'autorisation côté serveur sur chaque lecture privée et chaque mutation.
- Valider toutes les entrées avec Zod aux frontières ; utiliser des requêtes paramétrées Drizzle.
- Contenu riche : JSON structuré, rendu React, liens limités à `http`, `https`, `mailto`.
- Uploads : créateurs vérifiés, JPEG/PNG/WebP, 4 Mo max, ré-encodage `sharp`, EXIF supprimé, pas de SVG.
- Images servies par une route protégée qui vérifie le statut du contenu.
- Rate limiting pour auth, publication, signalements, uploads et tentatives.
- En-têtes : CSP à nonce, HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors 'none'`.
- Journaliser les actions admin dans `audit_log`, sans PII inutile.
- Signaler une vulnérabilité via les advisories privées GitHub, jamais dans une issue publique.

## Accessibilité et i18n

- WCAG 2.2 AA : navigation clavier, focus visible, contrastes, labels, alternatives textuelles.
- Les interactions par glisser-déposer (Parsons) doivent avoir une alternative clavier.
- Les feedbacks utilisent `aria-live` de manière maîtrisée.
- Aucune information ne doit être transmise uniquement par la couleur.
- Toute chaîne d'interface passe par les messages i18n ; aucun texte codé en dur dans les composants.

## Tests et qualité

- Tests unitaires du domaine : évaluateurs, XP, versionnement, autorisation.
- Tests d'intégration : requêtes Drizzle, Server Actions, migrations.
- Tests E2E : connexion, catalogue, leçon, exercice, studio, modération, export/suppression.
- Accessibilité : axe-core dans Playwright.
- Contenu : `pnpm content:validate` et `pnpm content:verify` en CI.
- Toute correction de bug doit inclure un test de non-régression.
- Ne pas merger une PR qui diminue la couverture des évaluateurs ou des règles d'autorisation.

## Workflow GitHub

1. Choisir une issue ouverte et vérifier son milestone, ses labels et ses dépendances.
2. Créer une branche : `feat/<num>-<slug>`, `fix/<num>-<slug>`, `docs/<num>-<slug>`, `chore/<num>-<slug>` ou `content/<num>-<slug>`.
3. Commits conventionnels en anglais : `feat(learning): add parsons evaluator`.
4. Ouvrir une PR avec `Closes #<num>`, un résumé, les tests exécutés et une capture pour l'UI.
5. Vérifier la checklist sécurité, accessibilité et migration.
6. Mettre à jour le milestone et les labels si nécessaire.
7. Merger après CI verte et revue. Ne pas pousser directement sur `main`.

Le dépôt est public et `main` est protégée : PR obligatoire, CI verte, 0 approbation, règles appliquées aux admins, historique linéaire, force push et suppression bloqués, conversations à résoudre. Les GitHub Actions sont épinglées par SHA et restreintes ; CodeQL, le secret scanning et la push protection sont actifs. Les PR de forks externes nécessitent une approbation avant exécution.

## Definition of Done

Une tâche est terminée lorsque :

- le comportement demandé est implémenté et documenté ;
- `pnpm lint`, `pnpm typecheck`, `pnpm test` et `pnpm build` passent ;
- les tests couvrent le cas nominal et au moins un cas d'erreur ;
- l'autorisation et la validation Zod sont en place ;
- l'accessibilité clavier et les contrastes sont vérifiés pour l'UI ;
- aucune donnée sensible n'est journalisée ou exposée ;
- une migration est fournie si le schéma change ;
- la documentation ou l'ADR est mis à jour si une décision structurante est prise ;
- l'issue est liée à la PR et le milestone est à jour.

## Ajouter un type d'exercice

1. Définir le schéma Zod dans `src/domain/exercises/`.
2. Implémenter l'évaluateur pur et ses tests.
3. Ajouter le composant de rendu apprenant et le formulaire créateur.
4. Enregistrer le type dans le registre.
5. Ajouter la validation, l'aperçu et les tests E2E.
6. Mettre à jour `docs/content-model.md` et le skill `exercise-engine`.

La procédure complète est documentée dans [`docs/extending-exercises.md`](docs/extending-exercises.md#ajouter-un-type-dexercice).

## Ajouter un langage ou un runtime

1. Ajouter l'entrée au registre des langages avec ses capacités réelles.
2. Ne déclarer `execute: true` que si un adaptateur est réellement disponible et testé.
3. Ajouter la coloration, les extensions de fichiers et la documentation.
4. Ajouter un adaptateur d'exécution derrière le contrat versionné, sans coupler le cœur au runtime.
5. Mettre à jour l'UI de capacité et les tests.

La procédure complète est documentée dans [`docs/extending-exercises.md`](docs/extending-exercises.md#ajouter-un-langage-ou-un-runtime).

## Actions interdites

- Ajouter une exécution de code sans décision d'architecture explicite et sans sandbox.
- Ajouter une dépendance IA ou un appel API payant.
- Ajouter un analytics ou un cookie non essentiel.
- Utiliser `dangerouslySetInnerHTML` pour du contenu utilisateur.
- Stocker ou journaliser un secret, un token OAuth ou une donnée personnelle inutile.
- Modifier une version publiée en base.
- Contourner une vérification d'autorisation côté serveur.
- Publier un contenu non validé ou dont la solution de référence échoue.
- Promettre un support de langage ou d'exécution non implémenté.

## Références

- [`docs/architecture.md`](docs/architecture.md)
- [`docs/content-model.md`](docs/content-model.md)
- [`docs/security.md`](docs/security.md)
- [`docs/roadmap.md`](docs/roadmap.md)
- [`docs/adr/`](docs/adr/)
- [`.opencode/skills/project-context/SKILL.md`](.opencode/skills/project-context/SKILL.md)

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
