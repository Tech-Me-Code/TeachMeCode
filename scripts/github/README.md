# Synchronisation GitHub

`sync.mjs` crée et met à jour les labels, les milestones, les epics et les tâches du projet.

## Prérequis

- `gh` authentifié avec accès à `Tech-Me-Code/TeachMeCode` ;
- le dépôt doit exister.

## Utilisation

```bash
pnpm github:sync
```

Le script est idempotent :

- les labels sont créés ou mis à jour ;
- les milestones existants sont réutilisés ;
- les issues sont réutilisées par titre ;
- le corps des epics est régénéré avec la liste des tâches.

## Après exécution

Vérifier :

```bash
gh milestone list --repo Tech-Me-Code/TeachMeCode
gh issue list --repo Tech-Me-Code/TeachMeCode --limit 100
```

Le script ne supprime jamais d'issue ou de milestone. Les renommages doivent être faits manuellement.
