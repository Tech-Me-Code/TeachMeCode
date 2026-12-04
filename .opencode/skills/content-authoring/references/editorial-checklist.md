# Checklist éditoriale — TeachMeCode

## Avant d'écrire

- [ ] La notion appartient au programme v1.
- [ ] Elle ne dépend pas de la POO.
- [ ] J'ai vérifié qu'aucune leçon précédente ne couvre déjà le sujet.
- [ ] J'ai défini un objectif mesurable.

## Pendant la rédaction

- [ ] Le vocabulaire est défini avant usage.
- [ ] L'exemple est complet, lisible et compilable.
- [ ] La sortie affichée correspond exactement au code.
- [ ] Les cas limites sont mentionnés (zéro, négatif, chaîne vide).
- [ ] Les erreurs classiques sont expliquées.
- [ ] Les exercices varient les types.
- [ ] Les indices sont progressifs.
- [ ] Les feedbacks expliquent le raisonnement.
- [ ] La solution est commentée.

## Avant publication

- [ ] `pnpm content:validate` passe.
- [ ] `pnpm content:verify` passe pour les extraits `runnable`.
- [ ] Relecture orthographique et typographique.
- [ ] Test sur mobile.
- [ ] Navigation clavier des exercices.
- [ ] Licence et attribution présentes.
- [ ] Aucun secret, aucune donnée personnelle.
- [ ] Aucune promesse d'exécution dans l'interface.

## Signal d'alerte

Si un exercice ne peut pas être corrigé de façon déterministe sans exécuter du code, il ne relève pas de la v1. Le transformer en prédiction, Parsons, texte à trous ou debug à choix.
