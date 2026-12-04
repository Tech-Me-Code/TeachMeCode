---
name: Project Context
description: Contexte, architecture, commandes et frontières du projet TeachMeCode. À charger au début de toute tâche pour connaître le périmètre v1, les contraintes et l'organisation du dépôt.
---

# Project Context — TeachMeCode

## Quand utiliser ce skill

Au début de toute tâche : implémentation, revue, rédaction de contenu, création d'issue ou décision d'architecture. Il évite de redécouvrir les contraintes et de proposer des solutions hors périmètre.

## Résumé produit

TeachMeCode est une plateforme communautaire d'apprentissage du développement. La v1 enseigne l'**algorithmie procédurale en Java 21**, sans POO, avec cinq types d'exercices statiques : quiz, prédiction, Parsons, texte à trous et debug.

La v1 **n'exécute aucun code**. Elle ne doit jamais afficher de bouton « Exécuter » factice. L'exécution réelle est une phase ultérieure, préparée par un contrat d'adaptateur versionné.

## Contraintes à ne jamais oublier

- Aucune IA, aucun analytics, aucun email, aucun HTML brut.
- OAuth GitHub/Google uniquement.
- Autorisation serveur obligatoire.
- Contenus publiés immuables.
- AGPL-3.0 pour le code, CC BY-SA 4.0 pour les contenus.
- Français, i18n préparée, WCAG 2.2 AA.
- Pas de microservices, pas de sur-ingénierie.

## Stack

- Next.js 16 App Router, React 19, TypeScript strict.
- Tailwind CSS 4, shadcn/ui, BlockNote.
- PostgreSQL/Neon, Drizzle ORM.
- Better Auth, plugin admin.
- Zod, CodeMirror 6, Shiki.
- Cloudflare R2, `sharp`.
- Vitest, Playwright, axe-core.

## Carte des responsabilités

| Dossier         | Responsabilité                       |
| --------------- | ------------------------------------ |
| `src/app/`      | Routes, layouts, pages               |
| `src/features/` | Orchestration par domaine            |
| `src/domain/`   | Règles pures, sans React/DB          |
| `src/db/`       | Schéma, client, requêtes             |
| `src/lib/`      | Auth, R2, i18n, sécurité             |
| `content/`      | Contenus seedés                      |
| `docs/`         | Architecture, modèle, sécurité, ADRs |

## Commandes utiles

```bash
pnpm dev
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm content:validate
pnpm content:verify
```

## Workflow

1. Lire `AGENTS.md` et l'issue concernée.
2. Vérifier le milestone et les dépendances.
3. Identifier le domaine impacté et ses frontières.
4. Charger le skill spécialisé (`content-authoring`, `exercise-engine`, `security-review`, etc.).
5. Implémenter, tester, documenter.
6. Mettre à jour l'issue et le milestone.

## Checklist avant de proposer une solution

- [ ] La solution respecte le périmètre v1.
- [ ] Elle n'introduit ni exécution, ni IA, ni analytics, ni HTML brut.
- [ ] Les règles métier sont dans `domain/`, pas dans un composant.
- [ ] L'autorisation est côté serveur.
- [ ] Les entrées sont validées par Zod.
- [ ] Les tests et la documentation sont prévus.

## Erreurs fréquentes

- Proposer un éditeur exécutable « juste pour tester » : hors périmètre.
- Mettre une requête SQL dans un composant React.
- Faire confiance au score calculé côté client.
- Ajouter un package lourd sans nécessité.
- Promettre le support d'un langage sans adaptateur réel.
