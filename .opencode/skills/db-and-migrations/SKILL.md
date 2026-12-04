---
name: Database and Migrations
description: Modifier le schéma PostgreSQL/Drizzle de TeachMeCode, générer et relire des migrations, gérer le versionnement des contenus et les données de seed. À utiliser dès qu'une table, un index ou une contrainte change.
---

# Database and Migrations — Drizzle / PostgreSQL

## Quand utiliser ce skill

Pour ajouter une table, une colonne, un index, une contrainte, une migration, un seed ou une requête de lecture/écriture.

## Principes

- PostgreSQL est la source de vérité relationnelle.
- Les contenus publiés sont **immuables** : `course_versions` et `exercise_versions` ne sont jamais modifiés.
- Les brouillons sont séparés des versions publiées.
- Les tentatives référencent toujours une version d'exercice précise.
- Les IDs stables des modules et leçons sont conservés entre versions.
- Les suppressions de compte sont traitées explicitement (cascade ou anonymisation).
- Aucune requête SQL construite par concaténation de chaînes.

## Workflow migration

1. Modifier `src/db/schema.ts`.
2. Lancer `pnpm db:generate`.
3. Relire le SQL généré : types, nullabilité, valeurs par défaut, index, contraintes.
4. Vérifier la compatibilité avec les données existantes.
5. Tester la migration sur une base locale ou une branche Neon.
6. Lancer `pnpm db:migrate`.
7. Mettre à jour le seed si nécessaire.
8. Documenter la migration dans la PR.

## Conventions de schéma

- Tables au pluriel, colonnes en `snake_case`.
- `id` en `uuid` avec `defaultRandom()`.
- `created_at`, `updated_at` en `timestamptz`.
- Statuts en `pgEnum` lorsque l'ensemble est stable.
- Contraintes `unique`, `check`, `references` explicites.
- Index sur les colonnes de filtre, de recherche et les clés étrangères.
- JSONB uniquement pour les documents de contenu ou les métadonnées flexibles, avec validation Zod applicative.
- Pas de `SELECT *` dans le code applicatif.

## Versionnement

| Table               | Rôle                                                |
| ------------------- | --------------------------------------------------- |
| `courses`           | Identité, auteur, slug, statut, pointeur de version |
| `course_drafts`     | Document éditable                                   |
| `course_versions`   | Snapshot publié immuable                            |
| `exercises`         | Identité du challenge                               |
| `exercise_drafts`   | Document éditable                                   |
| `exercise_versions` | Snapshot publié immuable                            |
| `enrollments`       | Inscription avec `course_version_id` épinglé        |
| `attempts`          | Réponse liée à `exercise_version_id`                |

Règles :

- Publier = insérer une version + mettre à jour le pointeur.
- Ne jamais `UPDATE` une ligne de version publiée.
- Une correction de contenu crée une nouvelle version.
- Une inscription peut rester sur son ancienne version ou migrer explicitement.

## Requêtes et sécurité

- Utiliser Drizzle avec paramètres liés.
- Vérifier l'autorisation avant toute lecture privée.
- Limiter les résultats (pagination) et les tailles de payload.
- Ne pas exposer les colonnes internes (tokens, emails, brouillons).
- Utiliser des transactions pour publier, créditer l'XP ou modérer.

## Seed

- Le seed doit être idempotent.
- Les contenus de démonstration vivent dans `content/`.
- Le seed valide les schémas avant insertion.
- Ne jamais mettre de secrets ou de données personnelles dans le seed.

## Tests

- Migration sur base vide.
- Migration sur base avec données de démonstration.
- Contraintes d'unicité et de clé étrangère.
- Requêtes de catalogue et de progression.
- Publication et immutabilité d'une version.

## Erreurs fréquentes

- Modifier une version publiée.
- Oublier un index sur une clé étrangère.
- Rendre une colonne `NOT NULL` sans valeur par défaut sur une table existante.
- Stocker du HTML brut dans un JSONB.
- Supprimer une colonne sans migration de données.
- Utiliser `any` pour le résultat d'une requête.

## Références

- `docs/content-model.md`
- `docs/architecture.md`
- `AGENTS.md`, section « Règles de sécurité »
