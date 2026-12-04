---
name: Content Authoring
description: Rédiger, structurer et relire les cours et exercices Java de TeachMeCode. À utiliser pour créer du contenu pédagogique, définir des indices, des feedbacks, des solutions ou vérifier la conformité éditoriale.
---

# Content Authoring — Cours et exercices Java

## Quand utiliser ce skill

Pour créer ou relire une leçon, un module, un exercice, un indice, un feedback ou une solution. Pour vérifier qu'un contenu respecte le programme Java 21 sans POO et le modèle de contenu.

## Principes pédagogiques

- Courte théorie, pratique immédiate.
- Progression : observer → prédire → exécuter mentalement → modifier → compléter → corriger.
- Une leçon = une notion principale, 5 à 10 minutes de lecture.
- Chaque exercice a un objectif explicite et un feedback utile.
- Ne jamais dire « faux » sans expliquer pourquoi.
- Les indices vont du concept vers la solution, sans donner immédiatement la réponse.

## Programme v1

| Module                        | Notions                                                        |
| ----------------------------- | -------------------------------------------------------------- |
| 0. Découvrir un programme     | JVM, compilation, `main`, `println`, trace, erreurs            |
| 1. Variables et expressions   | types, `String`, affectation, `final`, conversions, opérateurs |
| 2. Conditions                 | `if/else`, `switch`, ternaire, `==` vs `equals`                |
| 3. Boucles                    | `while`, `do-while`, `for`, imbrication, `break/continue`      |
| 4. Méthodes                   | paramètres, retour, portée, récursivité simple                 |
| 5. Tableaux                   | parcours, min/max, recherche, 2D, tri                          |
| 6. Chaînes                    | `length`, `charAt`, `substring`, `indexOf`, `equals`           |
| 7. Recherche, tri, complexité | coût, recherche binaire, tris simples, deux pointeurs          |
| 8. Mini-projets               | analyse de texte, nombre mystère, stock, validation            |

### Interdits en v1

- Classes, objets, héritage, interfaces, polymorphisme.
- `ArrayList`, `HashMap`, `HashSet`, streams, lambdas.
- `Scanner` exécuté ou fichiers ; on peut les mentionner en lecture seulement.
- Dépendances externes, Maven, Gradle.

`String` est utilisé comme type intégré, sans expliquer la classe.

## Règles de rédaction

- Français clair, phrases courtes, vocabulaire défini à la première utilisation.
- Exemples Java complets et compilables quand ils sont présentés comme tels.
- Sorties attendues explicites dans les exercices de prédiction.
- Pas de code couleur seul pour expliquer ; le texte doit suffire.
- Pas de blague ou de référence culturelle qui exclut un débutant.
- Les extraits doivent tenir sur mobile : éviter les lignes de plus de 80 caractères.

## Structure d'une leçon

1. Objectif en une phrase.
2. Rappel ou exemple concret.
3. Explication courte.
4. Exemple Java commenté.
5. Piège fréquent.
6. Exercice(s) intégré(s).
7. Résumé en 3 points.

## Structure d'un exercice

Chaque exercice contient au minimum :

- `title`, `prompt`, `type`, `difficulty` ;
- `hints` progressifs (2 à 4) ;
- `feedback.correct` et `feedback.incorrect` ;
- `solution` expliquée ;
- `license` et attribution ;
- `xp` cohérent avec la difficulté.

### Types

- `quiz` : une ou plusieurs bonnes réponses, distracteurs plausibles.
- `predict` : code Java + sortie attendue, options ou réponse normalisée.
- `parsons` : lignes mélangées, ordre correct, distracteurs éventuels.
- `fill` : trous avec réponses acceptées, normalisation explicite.
- `debug` : code buggé, ligne fautive, correction à choisir, explication.

## Checklist éditoriale

- [ ] La notion est dans le programme v1 et respecte l'absence de POO.
- [ ] L'objectif est explicite.
- [ ] Le code est correct, compile et produit la sortie annoncée si `runnable`.
- [ ] Les réponses acceptées sont sans ambiguïté.
- [ ] Les indices n'utilisent pas la réponse finale.
- [ ] Le feedback incorrect explique l'erreur, pas seulement la bonne réponse.
- [ ] La solution est pédagogique et commentée.
- [ ] La difficulté et l'XP sont cohérents.
- [ ] La licence et l'attribution sont présentes.
- [ ] Le contenu est lisible sur mobile et accessible au clavier.

## Vérification technique

- Marquer les extraits complets avec `runnable: true` et `expectedStdout`.
- Lancer `pnpm content:validate`.
- Lancer `pnpm content:verify` si Java 21 est installé.
- Pour les extraits incomplets, relire manuellement et vérifier la cohérence des trous.

## Workflow

1. Choisir la leçon et l'objectif.
2. Rédiger la théorie et l'exemple.
3. Créer les exercices en variant les types.
4. Rédiger indices, feedbacks et solution.
5. Valider le schéma et le code.
6. Relire avec la checklist.
7. Publier en brouillon, prévisualiser, puis soumettre.

## Erreurs fréquentes

- Introduire une classe ou un objet « juste pour aller plus vite ».
- Donner la réponse dans le premier indice.
- Utiliser un exemple qui ne compile pas.
- Confondre `==` et `equals` dans un exemple sur les chaînes.
- Créer un QCM dont plusieurs réponses sont défendables.
- Oublier la sortie attendue d'un exercice de prédiction.

## Références

- `references/editorial-checklist.md`
- `docs/content-model.md`
- `AGENTS.md`, section « Règles de contenu »
