# ADR 0003 — Versionnement immuable des contenus

- Statut : accepté
- Date : 2026-12-04

## Contexte

Les cours et challenges communautaires évoluent. Les apprenants ont des tentatives et une progression liées au contenu joué. Modifier un contenu publié en place casse l'historique et rend les résultats incohérents.

## Décision

- `courses` et `exercises` sont des identités stables.
- Les brouillons sont séparés : `course_drafts`, `exercise_drafts`.
- Publier crée une version immuable : `course_versions`, `exercise_versions`.
- Une inscription suit la version publiée courante ; publier une nouvelle version met à jour les inscriptions.
- Une tentative référence une version d'exercice.
- Les complétions de leçon sont conservées par `lessonId` stable lors du passage à une nouvelle version.
- Un cours référence des versions d'exercice précises.
- Les challenges sont réutilisables entre cours avec attribution.

## Alternatives

| Alternative                              | Avantage | Inconvénient                                |
| ---------------------------------------- | -------- | ------------------------------------------- |
| Édition en place                         | simple   | casse l'historique, contenu instable        |
| Versionnement complet avec diff/rollback | robuste  | trop lourd pour la v1                       |
| Snapshot complet du cours en JSON        | simple   | moins relationnel, recherche plus difficile |

## Conséquences

- Les requêtes doivent toujours préciser la version.
- La publication est transactionnelle.
- Les migrations de progression entre versions sont explicites.
- Les caches publics sont invalidés à la publication.
