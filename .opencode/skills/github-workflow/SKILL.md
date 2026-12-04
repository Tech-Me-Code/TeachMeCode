---
name: GitHub Workflow
description: Organiser le travail de TeachMeCode via issues, milestones, branches et pull requests. À utiliser pour choisir une tâche, préparer une PR, mettre à jour un milestone ou appliquer la Definition of Done.
---

# GitHub Workflow — Issues, milestones, PR

## Quand utiliser ce skill

Au début d'une tâche, avant d'ouvrir une PR, ou pour créer/mettre à jour une issue, un milestone ou un label.

## Source de vérité

- Les **issues** décrivent le travail.
- Les **milestones** décrivent les lots de la v1.
- Les **labels** classent type, zone, priorité et statut.
- Une PR référence toujours une issue avec `Closes #<num>`.

Ne pas créer de tâche parallèle hors issue sans raison. Si une découverte mérite un travail séparé, créer une issue et la lier.

## Choisir une issue

1. Filtrer par milestone courant.
2. Vérifier les dépendances et le label `status:blocked`.
3. Lire les critères d'acceptation.
4. Vérifier qu'aucune PR n'est déjà en cours.
5. Assigner l'issue et passer le statut à `status:in-progress` si le label existe.

## Branches

```text
feat/<num>-<slug>
fix/<num>-<slug>
docs/<num>-<slug>
chore/<num>-<slug>
content/<num>-<slug>
```

Exemple : `feat/42-parsons-evaluator`.

## Commits

Convention Conventional Commits, en anglais :

```text
feat(learning): add parsons evaluator
fix(auth): reject unverified account linking
docs(content): document fill normalisation
chore(ci): add java content verification
content(java): add variables lesson
```

Un commit = un changement cohérent. Ne pas mélanger refactor massif et fonctionnalité.

## Pull request

La PR contient :

- titre clair ;
- `Closes #<num>` ;
- résumé du comportement ;
- tests exécutés ;
- capture ou vidéo pour l'UI ;
- note de migration si le schéma change ;
- checklist sécurité ;
- checklist accessibilité ;
- note sur les variables d'environnement.

## Definition of Done

- [ ] Critères d'acceptation satisfaits.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` passent.
- [ ] Tests ajoutés ou mis à jour.
- [ ] Autorisation serveur et validation Zod.
- [ ] Accessibilité clavier et contrastes.
- [ ] Aucun secret ni PII dans le code ou les logs.
- [ ] Migration fournie si nécessaire.
- [ ] Documentation ou ADR mis à jour.
- [ ] Milestone et issue à jour.

## Revue

- Les findings sont classés par sévérité : bloquant, majeur, mineur, nit.
- Un commentaire de revue doit être actionnable et référencer un fichier/ligne.
- Ne pas approuver une PR qui contourne l'autorisation, le versionnement ou la sécurité.
- Pour une PR de contenu, vérifier la checklist éditoriale.

## Labels

- `type:*` : feature, bug, docs, security, test, content, chore.
- `area:*` : auth, content, catalog, learning, studio, moderation, admin, infra, ui, privacy, runner.
- `priority:*` : p0, p1, p2.
- `status:*` : blocked, needs-review.
- `good first issue` : tâche autonome et bien spécifiée.

## Passage en public

Le dépôt démarre en privé. Avant de le rendre public :

- [ ] `gitleaks` sur l'historique.
- [ ] Aucune issue/PR avec secret ou donnée personnelle.
- [ ] Protection de branche activée.
- [ ] CodeQL et secret scanning activés.
- [ ] Dependabot activé.
- [ ] Licences et NOTICE vérifiés.
- [ ] Politique de confidentialité et de modération publiées.

## Erreurs fréquentes

- Ouvrir une PR sans issue.
- Mélanger plusieurs milestones.
- Pousser directement sur `main`.
- Fermer une issue manuellement alors que la PR doit le faire.
- Oublier de mettre à jour le milestone après une découverte.
- Approuver une PR sans exécuter les tests localement.

## Références

- `references/pr-checklist.md`
- `AGENTS.md`, section « Workflow GitHub »
