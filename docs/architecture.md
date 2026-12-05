# Architecture — TeachMeCode

## Contexte

TeachMeCode est une plateforme communautaire d'apprentissage du développement. La v1 est une tranche verticale Java : catalogue, cours, leçons, exercices statiques, progression, XP et création de contenu.

La v1 n'exécute aucun code. Elle prépare cependant les contrats nécessaires à l'ajout ultérieur d'un runner serveur sandboxé ou d'un Local Runner.

## Objectifs d'architecture

- **Sécurité** : autorisation serveur, contenu non fiable, uploads contrôlés, pas de HTML brut.
- **Évolutivité** : types d'exercices et langages ajoutables sans réécrire le cœur.
- **Maintenabilité** : monolithe modulaire, domaine pur, frontières explicites.
- **Sobriété** : serverless, cache, pas d'exécution de code, pas d'IA, pas d'analytics.
- **Portabilité** : PostgreSQL standard, pas d'API propriétaire indispensable.

## Vue des composants

```text
Navigateur
  └─ Next.js App Router
       ├─ Server Components (lecture)
       ├─ Server Actions (mutations)
       ├─ Route Handlers (auth, média, health)
       └─ Domaine TypeScript pur
            ├─ Drizzle → PostgreSQL (Neon)
            ├─ Better Auth → GitHub / Google
            └─ Vercel Blob → images servies via route protégée
```

## Modules fonctionnels

| Module        | Responsabilité                                             |
| ------------- | ---------------------------------------------------------- |
| Identité      | OAuth, sessions, profils, rôles, export/suppression        |
| Catalogue     | Cours, challenges, recherche, filtres                      |
| Apprentissage | Inscription, leçons, tentatives, feedback, progression, XP |
| Studio        | Création de cours, d'exercices, aperçu, publication        |
| Revue         | Premier contenu, approbation, créateur vérifié             |
| Modération    | Signalements, masquage, suspension, audit                  |
| Plateforme    | Registre des langages, contrat runner, configuration       |
| Partagé       | Design system, i18n, validation, sécurité                  |

## Frontières

```text
src/
  app/          Routes et layouts
  features/     Orchestration par module
  domain/       Règles pures, sans React/DB/Next
  db/           Schéma Drizzle, client, requêtes
  lib/          Auth, Vercel Blob, i18n, rate limiting, sécurité
  components/   UI partagée
content/        Contenus seedés et manifestes Java
scripts/        Seed, validation, vérification, GitHub
```

Règles :

- `domain/` ne dépend d'aucune infrastructure.
- Les Server Actions et Route Handlers valident l'entrée, autorisent, puis appellent le domaine et la base.
- Les composants React ne contiennent pas de règle métier profonde.
- Les requêtes SQL restent dans `db/` ou dans la feature propriétaire.
- Les contrats versionnés vivent dans `domain/`.

## Flux principaux

### Lecture d'une leçon

1. Route publique `/cours/[slug]/lecons/[lessonId]`.
2. Chargement de la version publiée et de l'inscription éventuelle.
3. Rendu des blocs JSON par des composants React.
4. Les exercices référencent une version d'exercice précise.

### Soumission d'une tentative

1. Server Action exige une session authentifiée.
2. Validation Zod des identifiants, de la réponse, des indices et de la consultation de solution.
3. Chargement de la version d'exercice et de la version de cours.
4. Vérification que l'exercice est bien référencé dans la leçon de cette version.
5. Réévaluation serveur avec l'évaluateur pur du domaine.
6. Enregistrement de la tentative, des indices utilisés et de la consultation de solution.
7. Crédit XP uniquement à la première réussite, garanti par un index unique partiel.
8. Recalcul de la complétion de la leçon à partir des exercices obligatoires.
9. Retour du feedback filtré selon la politique de solution.

En M2, les lectures utilisent la version courante du cours. L'inscription stocke la version au moment du démarrage ; la lecture versionnée complète arrive en M3.

Voir [`docs/adr/0006-learning-progress.md`](adr/0006-learning-progress.md).

### Publication d'un cours

1. Le brouillon est validé (schéma, références, blocs, exercices).
2. Une transaction crée un snapshot `course_versions`.
3. Le pointeur `current_published_version_id` est mis à jour.
4. Les caches publics sont invalidés.
5. L'ancienne version reste consultable pour les inscriptions épinglées.

### Lecture d'un média

1. Route `GET /api/media/[id]`.
2. Chargement du média et vérification de son statut.
3. Un média publié est public ; un média non publié reste accessible à son propriétaire, aux modérateurs et aux admins.
4. Le contenu est servi par Vercel Blob en production, ou par le stockage local en développement.
5. Les réponses non autorisées renvoient 404 pour ne pas révéler l'existence du média.

### Tableau de bord

1. `requireUser()` valide la session.
2. L'XP total est la somme des tentatives créditées.
3. Le niveau et la progression sont calculés par le domaine XP.
4. Les cours inscrits sont lus avec leur version épinglée et leurs leçons terminées.
5. Les cinq derniers essais sont affichés avec leur statut et l'XP gagné.
6. Aucune télémétrie n'est collectée.

Voir [`docs/adr/0005-media-storage.md`](adr/0005-media-storage.md).

## Versionnement

- `courses` et `exercises` sont des identités stables.
- `course_versions` et `exercise_versions` sont immuables.
- Les brouillons sont séparés.
- Une inscription épingle une version de cours.
- Les tentatives référencent une version d'exercice.
- Les challenges sont réutilisables entre cours avec attribution.

Voir [`docs/content-model.md`](content-model.md) et [`docs/adr/0003-content-versioning.md`](adr/0003-content-versioning.md).

## Exécution et registre des langages

Le registre déclare les capacités réelles :

```ts
type LanguageCapabilities = {
  highlight: boolean;
  edit: boolean;
  execute: boolean;
  compile: boolean;
  tests: boolean;
  stdin: boolean;
  multiFile: boolean;
};
```

En v1, Java déclare `execute: false`, `compile: false`, `tests: false`. L'UI affiche « exercices statiques — exécution non disponible ».

Le contrat d'exécution est un stub versionné. Aucun adaptateur serveur ou local n'est actif.

## Base de données

- Développement local : PostgreSQL 17 via `compose.yaml`.
- Production : Neon, avec `DATABASE_URL` (pooled) pour l'application et `DIRECT_URL` ou `DATABASE_URL_UNPOOLED` (directe) pour les migrations.
- Client : `pg` + Drizzle, pool conservé sur `globalThis` en développement.
- Schéma : `auth-schema.ts` (Better Auth, plugin admin et champs applicatifs), `content-schema.ts` (contenu versionné, progression et médias) et `app_meta`.
- Les versions publiées (`course_versions`, `exercise_versions`) sont protégées par un trigger PostgreSQL qui refuse toute modification ou suppression.
- Les pointeurs `current_published_version_id` sont garantis par des clés étrangères ajoutées dans la migration.
- La recherche du catalogue utilise une colonne `tsvector` générée en configuration `french` et un index GIN.
- Migrations générées avec `drizzle-kit generate`, relues puis appliquées en production au début du build Vercel via `scripts/db/migrate-production.mjs`.
- Les previews, la CI et le développement local n'appliquent jamais de migration automatiquement.
- Aucune migration au démarrage du serveur Next.js.

## Internationalisation

- `next-intl` centralise les chaînes dans `messages/fr.json`.
- La v1 est uniquement en français, sans préfixe de locale dans les URLs.
- La locale est fixée par `src/i18n/request.ts` ; l'ajout d'autres locales ne nécessite pas de réécrire les composants.
- Aucune chaîne d'interface ne doit être codée en dur dans les composants.

## Authentification

- Better Auth, OAuth GitHub/Google, aucun mot de passe stocké.
- Sessions côté serveur, cookie `httpOnly`, `secure` en production et `SameSite=Lax`.
- Liaison de comptes uniquement sur email vérifié : pas de `trustedProviders`.
- Providers activés conditionnellement selon la présence des credentials, pour permettre le build sans secrets.
- `src/proxy.ts` effectue une redirection optimiste des routes protégées ; `requireUser()` valide la session côté serveur.
- Plugin admin avec rôles `user`, `moderator`, `admin` et permissions explicites.
- `ADMIN_EMAILS` promeut automatiquement le compte correspondant au rôle `admin` lors de sa création. Un compte déjà existant doit être promu manuellement.

## Déploiement

- Vercel pour Next.js.
- Neon pour PostgreSQL.
- Vercel Blob pour les médias.
- GitHub Actions pour la CI.
- Migrations exécutées automatiquement au début du build de production Vercel, jamais au démarrage de l'application.

## Décisions structurantes

- Monolithe modulaire, pas de microservices.
- PostgreSQL plutôt que D1 pour la portabilité.
- BlockNote JSON, pas de HTML brut.
- OAuth uniquement en v1.
- Aucune exécution de code en v1.
- Contenus versionnés et immuables.

Voir [`docs/adr/`](adr/).
