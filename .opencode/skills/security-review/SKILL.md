---
name: Security Review
description: Revoir une fonctionnalité, une PR ou une architecture de TeachMeCode sous l'angle sécurité et vie privée. À utiliser avant de merger une mutation, une authentification, un upload, un rendu de contenu riche ou une action admin.
---

# Security Review — TeachMeCode

## Quand utiliser ce skill

- Nouvelle Server Action, Route Handler ou requête privée.
- Modification de l'authentification, des sessions, des rôles ou du bannissement.
- Rendu de contenu utilisateur (BlockNote, Markdown, liens, images).
- Upload de fichier, URL signée, store Blob privé.
- Publication, modération, signalement, export ou suppression de compte.
- Avant une mise en public ou une revue de sécurité.

## Modèle de menaces simplifié

| Menace                      | Exemple                                      | Contrôle                                                   |
| --------------------------- | -------------------------------------------- | ---------------------------------------------------------- |
| Prise de contrôle de compte | liaison OAuth sur email non vérifié          | email vérifié uniquement, providers de confiance           |
| IDOR                        | accéder au brouillon ou à l'image d'un autre | autorisation serveur sur chaque ressource                  |
| XSS stocké                  | HTML ou lien malveillant dans une leçon      | JSON structuré, rendu React, liens filtrés, CSP            |
| CSRF                        | mutation via un site tiers                   | cookies SameSite, vérification d'origine, Better Auth      |
| Injection SQL               | recherche ou filtre non paramétré            | Drizzle paramétré, validation Zod                          |
| Abus d'upload               | image illégale, fichier piégé, SVG           | créateurs vérifiés, types limités, ré-encodage, pas de SVG |
| Spam / DoS                  | publication ou tentatives massives           | rate limits, quotas, pagination, tailles max               |
| Fuite de données            | email, token OAuth, logs                     | minimisation, colonnes privées, logs sans PII              |
| Escalade de privilèges      | rôle modifié côté client                     | rôles serveur, plugin admin, audit                         |
| Contenu dangereux           | cours malveillant ou plagiat                 | revue initiale, signalement, masquage, audit               |

## Checklist d'une mutation

- [ ] L'identité est vérifiée côté serveur.
- [ ] La ressource appartient à l'utilisateur ou à un rôle autorisé.
- [ ] L'entrée est validée par Zod (taille, type, format).
- [ ] La requête est paramétrée.
- [ ] Le rate limit est appliqué si l'action est coûteuse ou publique.
- [ ] Aucune donnée sensible n'est renvoyée au client.
- [ ] L'action admin est journalisée dans `audit_log`.
- [ ] Le comportement en cas d'échec est sûr (deny by default).

## Checklist rendu de contenu

- [ ] Aucun `dangerouslySetInnerHTML` avec du contenu utilisateur.
- [ ] Les liens acceptent seulement `http`, `https`, `mailto`.
- [ ] Les images passent par la route média contrôlée.
- [ ] Les blocs inconnus sont ignorés ou rejetés.
- [ ] Le JSON est validé par schéma avant rendu.
- [ ] La CSP n'autorise pas de script inline non noncé.

## Checklist upload

- [ ] Utilisateur `creator_verified_at` non nul.
- [ ] MIME réel vérifié, pas seulement l'extension.
- [ ] JPEG/PNG/WebP uniquement, pas de SVG.
- [ ] Taille max 4 Mo.
- [ ] Ré-encodage `sharp`, EXIF supprimé.
- [ ] Clé aléatoire, bucket privé, accès contrôlé.
- [ ] Alt text obligatoire.
- [ ] Signalement et masquage disponibles.

## Checklist vie privée

- [ ] On ne collecte que le nécessaire.
- [ ] L'email OAuth n'est pas public.
- [ ] Les logs ne contiennent ni token ni email.
- [ ] L'export et la suppression de compte sont possibles.
- [ ] Aucun analytics ni cookie non essentiel.
- [ ] La politique de conservation est documentée.

## Gestion d'une vulnérabilité

1. Ne pas ouvrir d'issue publique.
2. Utiliser les advisories privées GitHub.
3. Décrire l'impact, la reproduction et les versions concernées.
4. Corriger, tester, puis publier un advisory et une note de version.
5. Ajouter un test de non-régression.

## Erreurs fréquentes

- Vérifier le rôle dans le composant React uniquement.
- Faire confiance à un `userId` envoyé par le client.
- Rendre du HTML brut « parce que c'est plus simple ».
- Servir les images depuis un bucket public sans contrôle.
- Journaliser un token OAuth ou une adresse email.
- Oublier le rate limit sur une action publique.

## Références

- `references/threat-model.md`
- `docs/security.md`
- `SECURITY.md`
