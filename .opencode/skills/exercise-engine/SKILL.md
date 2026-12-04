---
name: Exercise Engine
description: Concevoir, implémenter ou modifier le moteur d'exercices de TeachMeCode. À utiliser pour ajouter un type, un évaluateur, un schéma Zod, un composant de rendu ou corriger la logique de correction.
---

# Exercise Engine — Moteur d'exercices

## Quand utiliser ce skill

Pour ajouter un type d'exercice, modifier un évaluateur, changer le format des réponses, corriger un feedback, brancher les tentatives ou l'XP.

## Principe central

Le moteur est une **fonction pure** :

```ts
type EvaluationResult = {
  correct: boolean;
  score: number; // 0..1
  feedback: Feedback;
  details?: Record<string, unknown>;
};

interface ExerciseEvaluator<T extends ExerciseDefinition> {
  type: T["type"];
  validate(definition: T): ValidationResult;
  evaluate(definition: T, answer: Answer): EvaluationResult;
}
```

- Aucun import React, Next.js ou base de données dans `src/domain/exercises/`.
- Le client peut utiliser le même évaluateur pour un feedback immédiat.
- Le serveur **réévalue toujours** avant de persister une tentative ou de créditer l'XP.
- Ne jamais faire confiance à `correct`, `score` ou `xp` envoyés par le client.

## Types v1

| Type      | Réponse                   | Correction                                            |
| --------- | ------------------------- | ----------------------------------------------------- |
| `quiz`    | options sélectionnées     | ensemble exact de bonnes options                      |
| `predict` | option ou texte normalisé | comparaison stricte après normalisation déclarée      |
| `parsons` | ordre de lignes           | ordre exact, distracteurs gérés                       |
| `fill`    | valeurs par trou          | réponses acceptées, casse/espaces selon configuration |
| `debug`   | correction/ligne choisie  | identifiant exact + explication                       |

## Structure recommandée

```text
src/domain/exercises/
├─ types.ts                 # types communs, discriminated union
├─ schemas.ts               # Zod par type + union
├─ registry.ts              # type -> evaluator + metadata
├─ evaluate.ts              # point d'entrée, validation + dispatch
├─ quiz/
│  ├─ schema.ts
│  ├─ evaluator.ts
│  └─ evaluator.test.ts
├─ predict/
├─ parsons/
├─ fill/
└─ debug/
```

## Workflow d'ajout d'un type

1. Créer le schéma Zod du `payload`, de la `solution` et de la `réponse`.
2. Définir le type dans l'union discriminée.
3. Écrire l'évaluateur pur et ses tests table-driven.
4. Enregistrer l'évaluateur dans le registre.
5. Créer le composant apprenant (`ExercisePlayer`).
6. Créer le formulaire créateur et la prévisualisation.
7. Ajouter la validation de structure et les tests E2E.
8. Mettre à jour `docs/content-model.md`.
9. Mettre à jour ce skill et le skill `content-authoring` si nécessaire.

## Règles de correction

- Normaliser uniquement ce qui est explicitement déclaré dans le schéma.
- Ne pas accepter silencieusement une réponse ambiguë.
- Un score partiel n'est possible que si le type le prévoit.
- Un feedback incorrect doit nommer l'erreur, pas seulement la bonne réponse.
- Les indices utilisés sont transmis au serveur et enregistrés.
- Une réponse correcte sans indice vaut l'XP complet ; une réponse avec indices peut valoir moins, selon la règle du contenu.

## XP et anti-farming

- L'XP est crédité une seule fois par `(user_id, exercise_version_id)`.
- Refaire un exercice donne du feedback mais pas de nouvel XP.
- Un exercice réutilisé dans plusieurs cours garde la même identité de version.
- Pas de classement à enjeu : le client peut inspecter les corrigés.

## Tests obligatoires

- Cas correct.
- Cas incorrect simple.
- Réponse vide ou malformée.
- Normalisation (casse, espaces, accents si déclaré).
- Distracteurs Parsons.
- Réévaluation serveur identique au client.
- Tentative enregistrée avec le bon `exercise_version_id`.

## Erreurs fréquentes

- Mettre la logique de correction dans un composant React.
- Accepter le score du client.
- Modifier un évaluateur sans test de non-régression.
- Changer le schéma sans versionner le contenu.
- Utiliser `any` pour le payload.
- Oublier de limiter la taille des réponses.

## Références

- `references/contract.md`
- `docs/content-model.md`
- `AGENTS.md`, section « Règles du moteur d'exercices »
