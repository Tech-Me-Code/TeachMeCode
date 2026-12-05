# Modèle de menaces — TeachMeCode v1

## Actifs

- Comptes et sessions OAuth.
- Brouillons et contenus non publiés.
- Contenus publiés et versions immuables.
- Tentatives, progression et XP.
- Images et médias.
- Rôles, signalements et journal d'audit.
- Secrets d'infrastructure (Neon, Vercel Blob, OAuth).

## Acteurs

- Visiteur non connecté.
- Apprenant authentifié.
- Créateur non vérifié.
- Créateur vérifié.
- Modérateur.
- Administrateur.
- Attaquant externe ou compte compromis.

## Frontières de confiance

1. Navigateur → Next.js : toute entrée est non fiable.
2. Next.js → PostgreSQL : requêtes paramétrées, autorisation avant accès.
3. Next.js → Vercel Blob : médias privés, contrôle de statut avant service.
4. GitHub/Google → Better Auth : identité déléguée, email vérifié.
5. Contenu communautaire → rendu : JSON validé, jamais HTML brut.

## Scénarios prioritaires

### Prise de contrôle de compte

- Liaison automatique sur email non vérifié.
- Contrôle : ne lier que si le fournisseur marque l'email comme vérifié.
- Contrôle : révocation des sessions au bannissement.

### Accès à un brouillon ou une image privée

- IDOR sur `/studio/...` ou `/media/[id]`.
- Contrôle : vérifier propriétaire, rôle et statut de publication.

### XSS via contenu riche

- Bloc HTML, lien `javascript:`, image piégée.
- Contrôle : schéma JSON strict, rendu React, filtrage des URL, CSP.

### Abus d'upload

- Image illégale, fichier polymorphe, SVG scripté.
- Contrôle : créateurs vérifiés, ré-encodage, types limités, pas de SVG, signalement, masquage.

### Spam de publication

- Création massive de cours.
- Contrôle : premier contenu en revue, quotas, rate limits, bannissement.

### Fuite de données

- Email ou token dans les logs, export incomplet.
- Contrôle : minimisation, logs sans PII, export et suppression testés.

## Risques résiduels acceptés en v1

- Les corrigés sont inspectables : pas de certification à enjeu.
- Les uploads ne sont pas analysés par un antivirus dédié : images uniquement, ré-encodées.
- La protection de branche et CodeQL seront activés au passage en public.
- L'absence d'email empêche la récupération autonome du compte : support manuel documenté.

## À revoir avant mise en public

- [ ] `gitleaks` sur l'historique.
- [ ] Aucune issue ou PR ne contient de secret.
- [ ] Protection de branche activée.
- [ ] CodeQL et secret scanning activés.
- [ ] Dependabot activé.
- [ ] Politique de confidentialité et de modération publiées.
- [ ] Sauvegarde et restauration testées.
