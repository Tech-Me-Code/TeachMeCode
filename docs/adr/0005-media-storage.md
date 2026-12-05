# ADR 0005 — Stockage des médias

- Statut : accepté
- Date : 2026-12-05

## Contexte

La v1 sert des images de leçons via une route protégée. Les créateurs vérifiés doivent pouvoir uploader des images depuis le studio. Le développement et les tests doivent fonctionner sans dépendre d'un service externe, tandis que la production a besoin d'un stockage durable, privé et disponible sur le plan Vercel Hobby.

## Décision

- Une table `media` stocke les métadonnées : clé de stockage, type MIME, taille, dimensions, texte alternatif, propriétaire et statut.
- Un adaptateur `StorageAdapter` abstrait la lecture, l'écriture et la suppression des octets.
- En production, **Vercel Blob** est utilisé avec un store **privé** nommé `teachmecode-media`. Le SDK authentifie les opérations via `BLOB_READ_WRITE_TOKEN`, stocké en Secret dans Vercel.
- En développement et en test, l'adaptateur local lit et écrit sous `.data/media` (ou `MEDIA_LOCAL_DIR`) lorsque Blob n'est pas configuré.
- La route `GET /api/media/[id]` sert publiquement un média `published`.
- Un média `pending` ou `hidden` reste accessible à son propriétaire, aux modérateurs et aux admins.
- Les autres cas renvoient 404 pour ne pas révéler l'existence du média.
- Les clés locales sont résolues sous la racine autorisée ; les chemins absolus et les traversées sont rejetés.
- En production, l'upload est désactivé si aucun stockage durable n'est configuré, pour éviter d'écrire sur un disque éphémère.

## Alternatives

| Alternative                  | Avantage              | Inconvénient                                      |
| ---------------------------- | --------------------- | ------------------------------------------------- |
| Cloudflare R2                | free tier généreux    | activation avec moyen de paiement, compte séparé  |
| Stockage des octets en base  | transactionnel        | base gonflée, sauvegardes lourdes                 |
| Fichiers versionnés dans Git | simple                | dépôt lourd, mauvaise séparation contenu/médias   |
| URL publique Blob directe    | cache CDN simple      | contourne le contrôle de statut et d'autorisation |
| Disque local Vercel          | aucun service externe | éphémère, perte des fichiers au redéploiement     |

## Conséquences

- L'upload et le ré-encodage `sharp` sont implémentés avec le studio en M3.
- Le store Blob est privé : les images passent toujours par la route média contrôlée.
- Les tests utilisent l'adaptateur local quand Blob n'est pas configuré.
- Le cache public est immuable pour un média publié ; les médias privés sont en `no-store`.
- Le plan Hobby Vercel Blob inclut 1 Go de stockage et des quotas mensuels ; les quotas sont à surveiller.
