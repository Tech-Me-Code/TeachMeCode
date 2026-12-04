# Contrat du moteur d'exercices — v1

```ts
export type ExerciseType = "quiz" | "predict" | "parsons" | "fill" | "debug";

export type ExerciseDefinition = {
  schemaVersion: 1;
  type: ExerciseType;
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
  xp: number;
};

export type Answer = {
  type: ExerciseType;
  value: unknown;
};

export type Feedback = {
  title: string;
  message: string;
  details?: string[];
};

export type EvaluationResult = {
  correct: boolean;
  score: number;
  feedback: Feedback;
  details?: Record<string, unknown>;
};

export interface ExerciseEvaluator<T extends ExerciseDefinition = ExerciseDefinition> {
  type: T["type"];
  validate(definition: T): { ok: true } | { ok: false; errors: string[] };
  evaluate(definition: T, answer: Answer): EvaluationResult;
}
```

## Invariants

- `evaluate` est déterministe et sans effet de bord.
- `score` est compris entre 0 et 1.
- `correct` est vrai si et seulement si la réponse satisfait la solution.
- Le serveur appelle le même évaluateur que le client.
- Une définition invalide ne peut pas être publiée.
- Une réponse invalide produit un feedback, jamais une exception non contrôlée.
