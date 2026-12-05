# TeachMeCode

> **Learn. Code. Build. Share.**
>
> Plateforme communautaire, gratuite et open source pour apprendre le développement en pratiquant.

TeachMeCode est en cours de construction. La v1 est une **tranche verticale Java** : catalogue, cours, leçons, exercices statiques, progression, XP et création de contenu communautaire.

## État de la v1

- [x] Socle technique (auth, base, CI, sécurité)
- [x] Catalogue et contenu Java seedé
- [x] Cinq types d'exercices et progression
- [ ] Studio de création de cours
- [ ] Studio de création d'exercices
- [ ] Modération et administration
- [ ] Conformité, accessibilité et mise en public
- [ ] Contrats d'extension

Suivi : [milestones GitHub](https://github.com/Tech-Me-Code/TeachMeCode/milestones).

## Démo

- Catalogue : <https://teachmecode.sunnathan.fr/cours>
- Cours de démonstration : <https://teachmecode.sunnathan.fr/cours/decouvrir-java>
- Première leçon : <https://teachmecode.sunnathan.fr/cours/decouvrir-java/lecons/m0-l1>
- Tableau de bord : <https://teachmecode.sunnathan.fr/tableau-de-bord>

## Ce que la v1 fait — et ne fait pas

**Fait** : lire, tracer, prédire, réorganiser, compléter et corriger du Java 21 sans POO.

**Ne fait pas** : exécuter ou compiler du Java, utiliser une IA, afficher des analytics, envoyer des emails, héberger du HTML brut.

L'interface affiche toujours les capacités réelles. Aucun bouton « Exécuter » factice.

## Stack

- Next.js 16 App Router, React 19, TypeScript strict
- Tailwind CSS 4, shadcn/ui, BlockNote
- PostgreSQL (Neon), Drizzle ORM
- Better Auth, OAuth GitHub/Google
- Vercel Blob, `sharp`
- Vitest, Playwright, axe-core
- Vercel, GitHub Actions

## Démarrage

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Ouvrir <http://localhost:3000>.

### Variables d'environnement

Copier `.env.example` vers `.env.local` et renseigner les valeurs. Ne jamais committer `.env.local`.

### Base de données

En local, démarrer PostgreSQL via Docker :

```bash
pnpm db:up
cp .env.example .env.local
# vérifier DATABASE_URL et DIRECT_URL
pnpm db:migrate
pnpm db:seed
```

En production, utiliser Neon : `DATABASE_URL` est l'URL pooled et `DIRECT_URL`
l'URL directe utilisée pour les migrations.

```bash
pnpm db:generate   # générer une migration
pnpm db:migrate    # appliquer les migrations
pnpm db:down       # arrêter le conteneur local
pnpm db:logs       # suivre les logs PostgreSQL
```

### OAuth en développement

Créer les applications OAuth avec ces callbacks :

- GitHub OAuth App : `http://localhost:3000/api/auth/callback/github`
- Google OAuth Client : `http://localhost:3000/api/auth/callback/google`

Renseigner `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GOOGLE_CLIENT_ID` et
`GOOGLE_CLIENT_SECRET` dans `.env.local`. Sans ces variables, `/connexion`
affiche un avertissement de configuration et les pages publiques restent
utilisables.

## Scripts

| Commande                | Rôle                             |
| ----------------------- | -------------------------------- |
| `pnpm dev`              | Serveur de développement         |
| `pnpm build`            | Build de production              |
| `pnpm lint`             | ESLint                           |
| `pnpm typecheck`        | TypeScript                       |
| `pnpm test`             | Tests unitaires Vitest           |
| `pnpm test:e2e`         | Tests Playwright                 |
| `pnpm format`           | Prettier                         |
| `pnpm db:generate`      | Générer une migration            |
| `pnpm db:migrate`       | Appliquer les migrations         |
| `pnpm db:seed`          | Seed de démonstration            |
| `pnpm content:validate` | Valider les contenus             |
| `pnpm content:verify`   | Vérifier les extraits Java en CI |

Pour lancer les tests E2E la première fois :

```bash
pnpm exec playwright install chromium
pnpm test:e2e
```

## Structure

```text
src/
  app/          Routes Next.js
  components/   UI partagée
  features/     Modules fonctionnels
  domain/       Règles pures
  db/           Drizzle
  lib/          Auth, Vercel Blob, i18n, sécurité
content/        Contenus seedés et manifestes Java
docs/           Architecture, contenu, sécurité, ADRs
.opencode/      Skills projet pour les agents
```

## Documentation

- [Brief produit](docs/brief-produit.md)
- [Architecture](docs/architecture.md)
- [Modèle de contenu](docs/content-model.md)
- [Sécurité](docs/security.md)
- [Roadmap](docs/roadmap.md)
- [ADRs](docs/adr/)
- [Instructions agents](AGENTS.md)

## Contribuer

Lire [`CONTRIBUTING.md`](CONTRIBUTING.md), choisir une issue et suivre le workflow GitHub. Pour une vulnérabilité, utiliser les advisories privées, jamais une issue publique.

## Licences

- Code : [AGPL-3.0](LICENSE)
- Contenus pédagogiques : [CC BY-SA 4.0](CONTENT-LICENSE)

## Contact

Organisation GitHub : [Tech-Me-Code](https://github.com/Tech-Me-Code).
