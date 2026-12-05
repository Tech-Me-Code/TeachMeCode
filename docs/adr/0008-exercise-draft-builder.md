# ADR 0008 — Brouillons d’exercices partiels

- Statut : accepté
- Date : 2026-12-05

## Contexte

Les cours peuvent être sauvegardés comme documents complets dès le départ. Un exercice, en revanche, n’est valide qu’une fois ses options, sa solution, ses indices et ses feedbacks remplis. Exiger une définition complète à chaque sauvegarde rendrait l’édition pénible et ferait perdre du travail.

## Décision

- `exercise_drafts.document` stocke un brouillon partiel validé par `exerciseDraftSchema`.
- Les chaînes vides et les listes incomplètes sont autorisées dans le brouillon.
- Le type est choisi à la création puis verrouillé.
- La clé de contenu est générée par le serveur (`exo-<uuid>`) et n’est pas éditable.
- `buildExerciseDefinition` convertit le brouillon en définition complète.
- L’aperçu et la publication exigent une définition valide par `exerciseDefinitionSchema`.
- La licence est fixée à CC BY-SA 4.0 ; l’attribution vient de l’auteur authentifié.

## Alternatives

| Alternative                                        | Avantage        | Inconvénient                                    |
| -------------------------------------------------- | --------------- | ----------------------------------------------- |
| Exiger une définition complète à chaque sauvegarde | schéma unique   | édition frustrante, perte de travail            |
| Stocker les champs dans des colonnes séparées      | requêtes typées | schéma rigide pour cinq types très différents   |
| Autoriser tous les changements de type             | souplesse       | payloads ambigus, références de cours instables |
| Clé éditable par le créateur                       | URLs parlantes  | collisions, renommages, références cassées      |

## Conséquences

- La sauvegarde d’un brouillon peut réussir alors que l’exercice n’est pas publiable.
- L’aperçu affiche les erreurs de validation tant que la définition n’est pas complète.
- Les builders spécifiques peuvent être livrés progressivement sans changer le stockage.
- Les versions publiées restent des `exercise_versions` immuables, indépendantes du brouillon.
