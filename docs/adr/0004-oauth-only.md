# ADR 0004 — OAuth uniquement en v1

- Statut : accepté
- Date : 2026-12-04

## Contexte

La v1 vise un coût minimal et veut éviter la gestion de mots de passe, d'emails transactionnels et de la délivrabilité. Le public cible est composé de développeurs et de débutants.

## Décision

- Connexion via GitHub et Google.
- Liaison automatique des comptes uniquement si l'email est vérifié par le fournisseur.
- Aucun mot de passe stocké.
- Aucun email transactionnel en v1.
- Récupération de compte assistée manuellement.

## Alternatives

| Alternative          | Avantage            | Inconvénient                                      |
| -------------------- | ------------------- | ------------------------------------------------- |
| Email + mot de passe | classique, autonome | sécurité des mots de passe, emails, délivrabilité |
| Magic link           | sans mot de passe   | dépend de l'email                                 |
| Passkeys             | très sûr            | support hétérogène, récupération complexe         |

## Conséquences

- Les utilisateurs sans GitHub/Google ne peuvent pas s'inscrire.
- La perte d'accès au fournisseur peut bloquer le compte.
- L'email est stocké pour la liaison, jamais affiché publiquement.
- L'ajout d'un moyen de connexion supplémentaire devra préserver la liaison de comptes.
