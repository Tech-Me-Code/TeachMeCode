---
name: Release and Deploy
description: Préparer et exécuter un déploiement TeachMeCode sur Vercel, Neon et Cloudflare R2. À utiliser pour les variables d'environnement, les migrations, les smoke tests, le rollback ou le passage en public.
---

# Release and Deploy — Vercel / Neon / R2

## Quand utiliser ce skill

Pour préparer un environnement, déployer, appliquer une migration, vérifier une preview, revenir en arrière ou passer le dépôt en public.

## Environnements

| Environnement | Usage                      |
| ------------- | -------------------------- |
| Local         | Développement, tests, seed |
| Preview       | PR, revue, tests E2E       |
| Production    | Utilisateurs réels         |

Ne jamais pointer une preview ou un test vers la base de production.

## Variables d'environnement

```text
DATABASE_URL
BETTER_AUTH_SECRET
BETTER_AUTH_URL
GITHUB_CLIENT_ID
GITHUB_CLIENT_SECRET
GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET
R2_ACCOUNT_ID
R2_ACCESS_KEY_ID
R2_SECRET_ACCESS_KEY
R2_BUCKET
R2_PUBLIC_BASE_URL
ADMIN_EMAILS
```

Règles :

- Les secrets vivent dans Vercel, jamais dans le dépôt.
- `.env.example` documente les clés sans valeur réelle.
- Les variables publiques sont préfixées `NEXT_PUBLIC_` et ne contiennent jamais de secret.
- Vérifier la présence des variables au démarrage avec Zod.

## Ordre de déploiement

1. Sauvegarder la base (Neon PITR ou export).
2. Appliquer les migrations avec `pnpm db:migrate`.
3. Déployer l'application.
4. Vérifier `/api/health`.
5. Se connecter avec un compte de test.
6. Parcourir catalogue → leçon → exercice.
7. Vérifier les logs et les erreurs.
8. Mettre à jour le CHANGELOG et le milestone.

## Migrations

- Toujours relire le SQL généré.
- Tester sur une branche Neon ou une base locale avant la production.
- Prévoir une stratégie de retour arrière : migration inverse ou restauration PITR.
- Ne pas supprimer une colonne ou une table dans le même déploiement que le code qui l'utilise encore.

## Smoke tests

- Page d'accueil.
- Catalogue.
- Connexion OAuth.
- Leçon et exercice.
- Publication d'un brouillon.
- Upload d'image (créateur vérifié).
- Signalement et masquage.
- Export et suppression de compte.

## Rollback

1. Identifier la version précédente sur Vercel.
2. Promouvoir le déploiement précédent.
3. Si le schéma est incompatible, restaurer la base à un point antérieur.
4. Vérifier les smoke tests.
5. Documenter l'incident.

## Passage en public

- [ ] `gitleaks` sur l'historique.
- [ ] Aucun secret dans les issues, PR ou logs.
- [ ] Protection de branche activée.
- [ ] CodeQL et secret scanning activés.
- [ ] Dependabot activé.
- [ ] Licences AGPL/CC BY-SA et NOTICE présents.
- [ ] Politique de confidentialité et de modération publiées.
- [ ] Sauvegarde et restauration testées.
- [ ] Domaine et OAuth callbacks mis à jour.

## Coûts

- Vercel Hobby : gratuit, non commercial.
- Neon Free : gratuit, limites de stockage et de calcul.
- R2 : free tier, pas de frais de sortie.
- Surveiller les quotas et prévoir le passage à Vercel Pro / Neon Launch.

## Erreurs fréquentes

- Lancer une migration sans sauvegarde.
- Utiliser la base de production en preview.
- Oublier de mettre à jour les callbacks OAuth après un changement de domaine.
- Déployer sans smoke test.
- Rendre le dépôt public avec un secret dans l'historique.

## Références

- `docs/architecture.md`
- `docs/security.md`
- `AGENTS.md`, section « Workflow GitHub »
