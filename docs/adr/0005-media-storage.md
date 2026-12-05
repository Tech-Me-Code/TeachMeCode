# ADR 0005 — Stockage des médias

- Statut : accepté
- Date : 2026-12-05

## Contexte

La v1 sert des images de leçons via une route protégée. Les credentials Cloudflare R2 ne sont pas encore configurés et l'upload depuis le studio arrive en M3. Le développement et les tests doivent pouvoir vérifier le rendu et les règles d'accès sans dépendre d'un service externe.

## Décision

- Une table `media` stocke les métadonnées : clé de stockage, type MIME, taille, dimensions, texte alternatif, propriétaire et statut.
- Un adaptateur `StorageAdapter` abstrait la lecture des octets.
- En développement et en test, un adaptateur local lit les fichiers sous `.data/media` (ou `MEDIA_LOCAL_DIR`).
- En production, l'adaptateur R2 est activé automatiquement quand `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` et `R2_BUCKET` sont présents.
- La route `GET /api/media/[id]` sert publiquement un média `published`.
- Un média `pending` ou `hidden` reste accessible à son propriétaire, aux modérateurs et aux admins.
- Les autres cas renvoient 404 pour ne pas révéler l'existence du média.
- Les clés locales sont résolues sous la racine autorisée ; les chemins absolus et les traversées sont rejetés.

## Alternatives

| Alternative                  | Avantage         | Inconvénient                                      |
| ---------------------------- | ---------------- | ------------------------------------------------- |
| R2 uniquement                | un seul chemin   | bloque le développement sans credentials          |
| Stockage des octets en base  | transactionnel   | base gonflée, sauvegardes lourdes                 |
| Fichiers versionnés dans Git | simple           | dépôt lourd, mauvaise séparation contenu/médias   |
| URL publique R2 directe      | cache CDN simple | contourne le contrôle de statut et d'autorisation |

## Conséquences

- L'upload et le ré-encodage `sharp` restent à implémenter avec le studio en M3.
- La production devra fournir les variables R2 avant d'héberger de vraies images.
- Les tests utilisent l'adaptateur local et ne nécessitent aucun secret.
- Le cache public est immuable pour un média publié ; les médias privés sont en `no-store`.
