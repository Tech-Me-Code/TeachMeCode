# Modèle de contenu — TeachMeCode

## Principes

- Le contenu est un **document JSON validé par Zod**, jamais du HTML brut.
- Les brouillons sont éditables ; les versions publiées sont **immuables**.
- Un challenge est une entité autonome, réutilisable dans plusieurs cours.
- Les versions d'exercice sont référencées explicitement dans les leçons.
- Le contenu est en français ; le code Java suit les conventions anglaises.

## Cours

```ts
type CourseDraft = {
  schemaVersion: 1;
  title: string;
  slug: string;
  description: string;
  languageId: "java";
  level: "debutant" | "intermediaire" | "avance";
  categoryIds: string[];
  technologyIds: string[];
  objectives: string[];
  prerequisites: string[];
  estimatedMinutes: number;
  license: "CC-BY-SA-4.0";
  modules: ModuleDraft[];
};

type ModuleDraft = {
  id: string; // UUID stable entre versions
  title: string;
  description?: string;
  lessons: LessonDraft[];
};

type LessonDraft = {
  id: string; // UUID stable entre versions
  title: string;
  objectives: string[];
  blocks: BlockNoteDocument;
};
```

### Blocs de leçon

- `paragraph`
- `heading`
- `bulletListItem`
- `numberedListItem`
- `codeBlock` : `{ language, code, filename? }`
- `quote`
- `callout`
- `image` : `mediaId`, `alt`, `caption?`
- `divider`
- `exerciseRef` : `{ exerciseVersionId, required, showHints }`

`exerciseRef` pointe vers une version précise. La réutilisation conserve l'attribution à l'auteur d'origine.

## Exercice

```ts
type ExerciseDefinition = {
  schemaVersion: 1;
  type: "quiz" | "predict" | "parsons" | "fill" | "debug";
  languageId: "java";
  title: string;
  prompt: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  tags: string[];
  payload: unknown;
  solution: unknown;
  hints: Array<{ order: number; text: string }>;
  feedback: {
    correct: string;
    incorrect: string;
    byOption?: Record<string, string>;
  };
  solutionPolicy?: "after_attempt" | "after_correct" | "always";
  xp: number;
};
```

`solutionPolicy` vaut `after_attempt` par défaut. La solution et l'explication ne sont renvoyées à l'apprenant que lorsque la politique l'autorise.

### `quiz`

```json
{
  "payload": {
    "options": [
      { "id": "a", "text": "int" },
      { "id": "b", "text": "String" },
      { "id": "c", "text": "boolean" }
    ],
    "multiple": false
  },
  "solution": { "correctOptionIds": ["a"] }
}
```

### `predict`

```json
{
  "payload": {
    "code": "int x = 7;\nint y = 2;\nSystem.out.println(x / y);",
    "options": [
      { "id": "a", "text": "3" },
      { "id": "b", "text": "3.5" },
      { "id": "c", "text": "4" }
    ]
  },
  "solution": { "correctOptionId": "a", "explanation": "La division de deux int est entière." }
}
```

### `parsons`

```json
{
  "payload": {
    "lines": [
      { "id": "l1", "text": "int total = 0;" },
      { "id": "l2", "text": "for (int i = 1; i <= 3; i++) {" },
      { "id": "l3", "text": "  total += i;" },
      { "id": "l4", "text": "}" },
      { "id": "l5", "text": "System.out.println(total);" }
    ],
    "distractors": [{ "id": "d1", "text": "  total -= i;" }]
  },
  "solution": { "order": ["l1", "l2", "l3", "l4", "l5"] }
}
```

### `fill`

```json
{
  "payload": {
    "template": "int age = {{age}};\nSystem.out.println({{label}} + age);",
    "blanks": [
      { "id": "age", "caseSensitive": false, "trim": true },
      { "id": "label", "caseSensitive": true, "trim": true }
    ]
  },
  "solution": {
    "answers": {
      "age": ["21"],
      "label": ["\"age = \""]
    }
  }
}
```

### `debug`

```json
{
  "payload": {
    "code": "int[] notes = {12, 15, 9};\nfor (int i = 0; i <= notes.length; i++) {\n  System.out.println(notes[i]);\n}",
    "question": "Quelle ligne provoque une erreur ?",
    "options": [
      { "id": "l1", "text": "Ligne 1" },
      { "id": "l2", "text": "Ligne 2" },
      { "id": "l3", "text": "Ligne 3" }
    ]
  },
  "solution": {
    "correctOptionId": "l2",
    "explanation": "L'indice va jusqu'à notes.length inclus ; il faut i < notes.length."
  }
}
```

### Brouillon d’exercice

Le studio stocke un brouillon partiel dans `exercise_drafts.document` :

- champs communs et champs spécifiques au type ;
- valeurs vides autorisées pour permettre une sauvegarde progressive ;
- type verrouillé après la création ;
- clé stable générée par le serveur (`exo-<uuid>`) ;
- transformation en définition complète par `buildExerciseDefinition` ;
- validation finale par `exerciseDefinitionSchema` avant l’aperçu et la publication.

Le brouillon ne contient ni attribution éditable ni licence modifiable : l’auteur vient de la session et la licence est fixée à CC BY-SA 4.0.

## Rendu

- Les blocs JSON sont rendus par des composants React, jamais par du HTML brut.
- Les liens sont revérifiés avant rendu et limités à `http`, `https` et `mailto`.
- Le code Java est coloré côté serveur par un tokenizer du domaine.
- Les images passent par `/api/media/[id]` ; un média non publié n'est pas public.
- Les exercices référencés sont rendus par le player ; la soumission et l'enregistrement de l'XP exigent une session authentifiée.

## Moteur d'évaluation

- `evaluateExercise(definition, answer)` est pur, déterministe et sans dépendance UI, DB ou réseau.
- Chaque type possède un schéma de réponse et un évaluateur enregistré dans `EXERCISE_EVALUATORS`.
- Les statuts possibles sont `correct`, `incorrect`, `invalid_answer` et `invalid_definition`.
- Une réponse vide ou malformée produit un feedback, jamais une exception.
- Une définition invalide est rejetée avant évaluation.
- La solution structurée est retournée par l'évaluateur ; le serveur décide ensuite de l'exposer à l'apprenant selon la politique de contenu.

## Versionnement

| Élément  | Identité           | Version                           |
| -------- | ------------------ | --------------------------------- |
| Cours    | `courses`          | `course_versions`                 |
| Exercice | `exercises`        | `exercise_versions`               |
| Leçon    | `lesson.id` stable | incluse dans le snapshot du cours |
| Module   | `module.id` stable | inclus dans le snapshot du cours  |

Règles :

1. Publier un cours crée une `course_version` avec la structure complète.
2. Publier un exercice crée une `exercise_version`.
3. Une version publiée n'est jamais modifiée.
4. Une inscription suit la version publiée courante ; publier met à jour les inscriptions.
5. Les complétions de leçon sont conservées par `lesson.id` stable lors d'une nouvelle version.
6. Une tentative épingle une `exercise_version` ; les exercices inchangés conservent leurs tentatives.
7. Un cours peut référencer un challenge d'un autre auteur, avec attribution.

## Validation

`pnpm content:validate` vérifie :

- schéma Zod ;
- champs obligatoires ;
- identifiants uniques ;
- références d'exercices existantes ;
- blocs autorisés ;
- tailles maximales ;
- licence et attribution ;
- cohérence des indices et feedbacks.

### Limites

Les limites sont centralisées dans `src/domain/content/limits.ts` : 160 caractères pour un titre, 64 Kio pour le document d'une leçon, 20 000 caractères pour un extrait de code, 12 options par exercice, 8 indices, 40 lignes Parsons.

### Identifiants

- Les cours, modules, leçons et exercices utilisent des slugs stables (`decouvrir-java`, `module-0`, `lecon-1`).
- Les identités en base sont dérivées en UUID v5 déterministes (`contentId`) pour rester stables entre redéploiements.
- Les blocs ont un identifiant unique dans leur leçon ; les doublons sont rejetés.
- Les références d'exercice utilisent `exerciseKey` dans les sources et `exerciseVersionId` dans les snapshots publiés.

### Liens

Les liens des blocs acceptent uniquement `http`, `https` et `mailto`. Les autres schémas sont rejetés à la validation.

`pnpm content:verify` compile et exécute les extraits `runnable` avec Java 21.

## Publication

```text
draft → in_review (premier contenu) → published
              └→ changes_requested → draft
published → hidden | archived
```

- Le premier contenu d'un créateur passe en revue.
- Après approbation, le créateur est vérifié et peut publier immédiatement.
- Les images sont réservées aux créateurs vérifiés.
- Un contenu masqué reste consultable par son auteur et les admins.
