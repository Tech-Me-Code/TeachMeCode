# Architecture Decision Records

Les décisions structurantes du projet sont documentées ici.

| ADR                                    | Décision                              | Statut  |
| -------------------------------------- | ------------------------------------- | ------- |
| [0001](0001-stack.md)                  | Next.js + PostgreSQL + Vercel/Neon    | Accepté |
| [0002](0002-no-execution-v1.md)        | Aucune exécution de code en v1        | Accepté |
| [0003](0003-content-versioning.md)     | Versionnement immuable des contenus   | Accepté |
| [0004](0004-oauth-only.md)             | OAuth uniquement en v1                | Accepté |
| [0005](0005-media-storage.md)          | Stockage média local/Vercel Blob      | Accepté |
| [0006](0006-learning-progress.md)      | Apprentissage, XP et anti-farming     | Accepté |
| [0007](0007-production-migrations.md)  | Migrations automatiques en production | Accepté |
| [0008](0008-exercise-draft-builder.md) | Brouillons d’exercices partiels       | Accepté |

## Format

Un ADR contient : contexte, décision, alternatives, conséquences.

## Ajouter un ADR

1. Créer `docs/adr/000N-slug.md`.
2. Décrire le contexte et les alternatives.
3. Mettre à jour ce tableau.
4. Lier l'ADR depuis la PR ou l'issue concernée.
