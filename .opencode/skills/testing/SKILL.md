---
name: Testing
description: Écrire et organiser les tests de TeachMeCode avec Vitest, Playwright et axe-core. À utiliser pour couvrir un évaluateur, une Server Action, une migration, un parcours E2E ou l'accessibilité.
---

# Testing — Stratégie de tests

## Quand utiliser ce skill

Pour ajouter des tests à une fonctionnalité, corriger un bug, préparer une PR ou vérifier l'accessibilité.

## Pyramide

| Niveau        | Outil                       | Cible                                                    |
| ------------- | --------------------------- | -------------------------------------------------------- |
| Unitaire      | Vitest                      | Domaine pur : évaluateurs, XP, versionnement, validation |
| Intégration   | Vitest + PostgreSQL de test | Requêtes Drizzle, Server Actions, migrations             |
| E2E           | Playwright                  | Parcours critiques dans un vrai navigateur               |
| Accessibilité | axe-core + Playwright       | Pages et composants interactifs                          |
| Contenu       | Scripts + CI                | Schémas, extraits Java `runnable`                        |

## Tests unitaires

- Table-driven pour les évaluateurs : entrée, réponse, résultat attendu.
- Cas correct, incorrect, vide, malformé, normalisation.
- XP : première réussite, répétition, version différente.
- Versionnement : publication immuable, pointeur, réutilisation.
- Autorisation : rôle insuffisant, propriétaire, brouillon, ressource publiée.
- Pas de mock de la base dans les tests de domaine pur.

## Tests d'intégration

- Utiliser une base PostgreSQL dédiée (Docker local ou branche Neon).
- Appliquer les migrations avant la suite.
- Seed minimal par test ou par suite, avec nettoyage.
- Tester les contraintes et les transactions.
- Ne jamais utiliser la base de production.

## Tests E2E

Parcours critiques :

1. Visiteur : catalogue → cours → leçon.
2. Connexion OAuth simulée ou session de test.
3. Apprenant : exercice → feedback → progression → XP.
4. Créateur : cours → leçon → exercice → aperçu → publication.
5. Revue : premier contenu → approbation → créateur vérifié.
6. Modération : signalement → masquage → audit.
7. Compte : export → suppression.

Bonnes pratiques :

- Sélecteurs accessibles (`getByRole`, `getByLabel`).
- Pas de `waitForTimeout`.
- Données de test déterministes.
- Capture ou trace à l'échec.
- Tester au moins une fois au clavier.

## Accessibilité

- `@axe-core/playwright` sur les pages principales.
- Corriger les erreurs critiques et sérieuses.
- Vérifier le focus, les labels, les contrastes et les alternatives textuelles.
- Tester les exercices Parsons au clavier.

## Contenu

- `pnpm content:validate` : schémas Zod, champs obligatoires, références.
- `pnpm content:verify` : compilation et exécution Java 21 des extraits `runnable`.
- Tester les réponses acceptées et les indices.

## CI

La CI doit exécuter :

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm content:validate
pnpm content:verify
```

Les E2E peuvent tourner sur un job séparé avec une base de test et un serveur Next.js.

## Règles

- Un bug corrigé = un test de non-régression.
- Ne pas merger avec des tests ignorés sans justification.
- Ne pas tester l'implémentation interne si le comportement public suffit.
- Ne pas utiliser de données personnelles réelles.
- Ne pas dépendre de l'ordre des tests.

## Erreurs fréquentes

- Tester l'évaluateur via un composant React.
- Mocker Drizzle au point de ne plus tester la requête.
- Utiliser des sleeps arbitraires.
- Oublier le cas « réponse vide ».
- Ignorer un échec axe parce que « c'est le design ».
