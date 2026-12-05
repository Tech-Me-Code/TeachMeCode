# ADR 0007 — Migrations automatiques en production

- Statut : accepté
- Date : 2026-12-05

## Contexte

Les migrations Drizzle étaient appliquées manuellement. Un déploiement pouvait donc précéder la migration correspondante et laisser le studio avec un schéma incomplet. C’est arrivé avec `course_drafts.revision` : le code a été déployé alors que la migration `0003` n’était pas appliquée en production.

## Décision

- Le build de production Vercel exécute `scripts/db/migrate-production.mjs` avant `next build`.
- Le script ne s’exécute que si `VERCEL=1` et `VERCEL_ENV=production`.
- Il utilise `DIRECT_URL`, puis `DATABASE_URL_UNPOOLED`, puis `DATABASE_URL`.
- Il prend un verrou consultatif PostgreSQL pour éviter deux migrations concurrentes.
- Il utilise le migrateur `drizzle-orm` et le journal `drizzle.__drizzle_migrations`.
- Les previews, la CI et les builds locaux ne migrent jamais la base.
- Les migrations doivent rester additives et rétrocompatibles, car la base est migrée avant le déploiement du nouveau code.

## Alternatives

| Alternative                                 | Avantage                     | Inconvénient                                        |
| ------------------------------------------- | ---------------------------- | --------------------------------------------------- |
| Migration manuelle avant chaque déploiement | contrôle total               | oubli fréquent, dérive entre code et schéma         |
| Workflow GitHub Actions séparé              | séparation build/déploiement | secret supplémentaire, action à lancer manuellement |
| Migration au démarrage du serveur           | immédiate                    | plusieurs instances, démarrages concurrents         |
| Migration uniquement en CI                  | pas de secret Vercel         | ne couvre pas le déploiement de production          |

## Conséquences

- Une migration en échec fait échouer le déploiement ; l’ancienne version reste en ligne.
- Un build de production ne doit jamais contenir de migration destructive sans stratégie de retour arrière.
- Le script ne journalise jamais l’URL de connexion ni les identifiants.
- Le journal Drizzle reste la source de vérité : ne pas appliquer un `ALTER TABLE` manuel sans enregistrer la migration.
