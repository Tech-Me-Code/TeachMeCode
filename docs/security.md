# Sécurité et vie privée — TeachMeCode

## Principes

- Tout contenu utilisateur est non fiable.
- Toute décision d'autorisation est prise côté serveur.
- Le refus est le comportement par défaut.
- On ne collecte que les données nécessaires.
- Aucune exécution de code en v1.

## Authentification

- OAuth GitHub et Google uniquement.
- Scopes minimaux : identité et email.
- Liaison de comptes uniquement si l'email est vérifié par le fournisseur.
- Sessions httpOnly, `secure`, `sameSite=lax`.
- Révocation des sessions au bannissement.
- Pas de mot de passe stocké en v1.

## Autorisation

- Rôles : `user`, `moderator`, `admin`.
- `moderator` : liste et lecture des utilisateurs, bannissement, révocation de sessions.
- `admin` : toutes les permissions du plugin admin.
- `ADMIN_EMAILS` : promotion initiale côté serveur, jamais modifiable depuis le client.
- `creator_verified_at` est une capacité, pas un rôle admin.
- Chaque Server Action et Route Handler vérifie l'identité et la propriété.
- Les brouillons ne sont visibles que par leur auteur et les admins.
- Les images non publiées ne sont pas servies publiquement.
- Les actions admin sont journalisées dans `audit_log`.

## Contenu riche

- Stockage JSON BlockNote validé par Zod.
- Rendu React, jamais de HTML brut.
- Blocs inconnus rejetés ou ignorés.
- Liens limités à `http`, `https`, `mailto`.
- Images via une route média contrôlée.
- `/api/media/[id]` sert un média publié publiquement ; un média non publié reste réservé à son propriétaire, aux modérateurs et aux admins. Les autres cas renvoient 404.
- CSP à nonce, `frame-ancestors 'none'`.

## Uploads

- Réservés aux créateurs vérifiés.
- JPEG, PNG, WebP uniquement ; pas de SVG.
- 4 Mo maximum.
- Ré-encodage `sharp`, suppression EXIF.
- Clé aléatoire, bucket privé.
- Alt text obligatoire.
- Signalement et masquage disponibles.

## Rate limiting et abus

- Authentification et callbacks OAuth.
- Publication et mise à jour de contenu.
- Signalements.
- Uploads.
- Soumissions de tentatives.
- Recherche et endpoints publics coûteux.

Implémentation v1 : table PostgreSQL avec fenêtre glissante, nettoyage périodique. Pas de Redis.

## En-têtes HTTP

- CSP hybride :
  - pages publiques : `script-src 'self' 'unsafe-inline'`, compatible avec le rendu statique et le cache ;
  - pages privées (`/connexion`, `/tableau-de-bord`, `/studio`, `/admin`, `/compte`) : nonce + `strict-dynamic`, rendu dynamique.
- `style-src 'self' 'unsafe-inline'` pour React et BlockNote.
- `Strict-Transport-Security` en production.
- `X-Content-Type-Options: nosniff`.
- `Referrer-Policy: strict-origin-when-cross-origin`.
- `Permissions-Policy` minimal (caméra, micro, géolocalisation désactivés).
- `X-Frame-Options: DENY` et `frame-ancestors 'none'`.
- `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`.

## Données personnelles

Données collectées :

- identifiant du fournisseur OAuth ;
- nom d'affichage ;
- email (liaison de comptes, jamais public) ;
- avatar ;
- préférences ;
- progression et tentatives ;
- contenus créés.

Droits :

- export JSON ;
- suppression de compte ;
- politique de confidentialité ;
- conservation limitée des logs.

Pas d'analytics, pas de cookie non essentiel, pas de publicité.

## Journalisation

- Logs applicatifs sans token, email ou contenu de code.
- IP hachée si nécessaire pour le rate limiting ou l'audit.
- Actions admin tracées avec acteur, cible, action, date.
- Erreurs serveur sans payload utilisateur.

## Sauvegardes

- Neon PITR.
- Sauvegarde/versioning Blob ou copie périodique.
- Test de restauration avant le lancement public.
- Documentation de la procédure de rollback.

## Signalement d'une vulnérabilité

Utiliser les **advisories privées GitHub** :

```text
https://github.com/Tech-Me-Code/TeachMeCode/security/advisories/new
```

Ne jamais ouvrir d'issue publique pour une vulnérabilité non corrigée.

## Protections du dépôt

Le dépôt est public et applique les protections suivantes :

- `main` protégée : PR obligatoire, CI verte requise, 0 approbation, règles appliquées aux admins, historique linéaire, force push et suppression bloqués, conversations à résoudre.
- GitHub Actions épinglées par SHA, permissions par défaut en lecture, actions restreintes et approbation requise pour les workflows des forks externes.
- Secret scanning et push protection activés.
- Dependabot alerts et security updates activés.
- CodeQL activé pour JavaScript/TypeScript.
- Signalement privé de vulnérabilités activé.
- Branches Dependabot supprimées après fusion ou fermeture.

Toute exception à ces règles doit être justifiée dans une PR et documentée ici.

## Avant le passage en public

- [x] Scan des secrets dans les fichiers suivis et l'historique.
- [x] Aucun `.env` réel suivi ; seul `.env.example` est présent.
- [x] Protection de branche préparée.
- [x] CodeQL et secret scanning préparés.
- [x] Dependabot configuré.
- [x] Licences AGPL-3.0 et CC BY-SA 4.0.
- [ ] Politique de confidentialité et de modération publiées.
- [ ] Sauvegarde et restauration testées.

## Risques résiduels acceptés

- Les corrigés sont inspectables : pas de certification à enjeu.
- Les exercices sont visibles en lecture seule sans compte ; la soumission, l'XP et la progression exigent une session authentifiée.
- Pas d'antivirus dédié aux images : types limités et ré-encodage.
- OAuth uniquement : récupération de compte assistée manuellement.
- Vercel Hobby non commercial : migration à prévoir si le projet évolue.
