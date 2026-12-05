# ADR 0006 — Apprentissage, XP et anti-farming

- Statut : accepté
- Date : 2026-12-05

## Contexte

La v1 rend les cinq types d'exercices jouables. Une tentative doit produire un feedback fiable, une progression persistante et un XP non falsifiable. Les corrigés sont inspectables par conception, mais l'XP ne doit pas pouvoir être farmé en rejouant un exercice.

## Décision

- Toute soumission exige une session authentifiée.
- Le serveur recharge la définition de la version d'exercice, vérifie que l'exercice appartient à la leçon et à la version de cours, puis réévalue avec l'évaluateur pur du domaine.
- Le client ne fournit jamais de booléen de réussite.
- Les tentatives sont append-only et enregistrent la réponse, le résultat, l'XP, la leçon, les indices utilisés et la consultation de solution.
- L'XP n'est crédité qu'à la première réussite d'une version d'exercice.
- Un index unique partiel sur `(user_id, exercise_version_id) WHERE xp_awarded > 0` garantit l'anti-farming, y compris en cas de concurrence.
- Une leçon est complétée quand tous ses exercices obligatoires sont réussis.
- Une leçon sans exercice obligatoire peut être complétée manuellement.
- La solution et l'explication sont filtrées selon `solutionPolicy`.
- Les pages lisent la version courante en M2. En M3, une nouvelle version publiée est appliquée aux inscriptions ; les complétions sont conservées par `lessonId` et les tentatives des exercices inchangés suivent `exerciseVersionId`.

## Alternatives

| Alternative                        | Avantage                   | Inconvénient                                     |
| ---------------------------------- | -------------------------- | ------------------------------------------------ |
| Faire confiance au résultat client | feedback instantané simple | XP falsifiable, progression incohérente          |
| Table `user_xp` dénormalisée       | lecture rapide             | risque de dérive, migration de correction        |
| Table de succès séparée            | modèle explicite           | duplication avec les tentatives                  |
| XP à chaque réussite               | encouragement à répéter    | farming, incentives contraires à l'apprentissage |
| Classement public                  | motivation compétitive     | pression, modération et enjeux hors périmètre v1 |

## Conséquences

- Les Server Actions valident et autorisent chaque soumission.
- Les tentatives sont la source de vérité pour l'XP et l'historique.
- Le dashboard agrège les tentatives et les complétions sans télémétrie.
- Le rate limiting des tentatives reste à ajouter en M5.
- La lecture des versions épinglées reste hors périmètre : les étudiants suivent la version courante et la progression est conservée par IDs stables lors des publications.
