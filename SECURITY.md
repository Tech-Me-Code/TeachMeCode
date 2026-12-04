# Politique de sécurité

## Signaler une vulnérabilité

Ne pas ouvrir d'issue publique.

Utiliser les advisories privées GitHub :

<https://github.com/Tech-Me-Code/TeachMeCode/security/advisories/new>

Inclure si possible :

- la description du problème ;
- l'impact ;
- les étapes de reproduction ;
- les versions concernées ;
- une proposition de correction.

## Périmètre

Sont concernés :

- authentification et sessions ;
- autorisation et rôles ;
- contenu riche et XSS ;
- uploads et médias ;
- fuite de données personnelles ;
- rate limiting et abus ;
- dépendances et secrets.

Ne sont pas des vulnérabilités :

- l'absence d'exécution de code en v1 ;
- l'inspection des corrigés, assumée pour l'apprentissage personnel ;
- les limitations connues de Vercel Hobby ou Neon Free.

## Versions supportées

Le projet est en développement. Seule la branche `main` reçoit des correctifs de sécurité.

## Délais

- Accusé de réception : sous 7 jours.
- Évaluation et correctif : selon la gravité.
- Divulgation coordonnée après correction.

## Bonnes pratiques pour les contributeurs

- Aucun secret dans le dépôt, les logs ou les captures.
- Validation Zod aux frontières.
- Autorisation serveur sur chaque mutation.
- Pas de HTML brut issu de l'utilisateur.
- Rate limiting sur les actions publiques.
- Revue de sécurité avant le passage en public.

Voir [`docs/security.md`](docs/security.md) et le skill `security-review`.
