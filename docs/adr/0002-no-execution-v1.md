# ADR 0002 — Aucune exécution de code en v1

- Statut : accepté
- Date : 2026-12-04

## Contexte

Java ne s'exécute pas raisonnablement dans un navigateur sans runtime lourd, propriétaire ou immature. Le brief privilégie le navigateur et un coût minimal. Exécuter du code communautaire côté serveur ou sur la machine de l'apprenant impose une sandbox et une infrastructure de sécurité importantes.

## Décision

La v1 n'exécute, ne compile et ne teste aucun code Java. Elle propose cinq types d'exercices statiques :

- quiz ;
- prédiction de sortie ;
- Parsons ;
- texte à trous ;
- debug à choix.

L'interface affiche explicitement que l'exécution n'est pas disponible. Aucun bouton « Exécuter » factice.

Les extraits Java complets peuvent être vérifiés **hors plateforme**, en CI, avec Temurin 21, pour garantir la qualité du contenu.

## Alternatives

| Alternative             | Avantage                              | Inconvénient                                    |
| ----------------------- | ------------------------------------- | ----------------------------------------------- |
| Runner serveur sandboxé | expérience réelle, pas d'installation | coût, sécurité, exploitation                    |
| Local Runner            | coût zéro, code local                 | installation, sandbox multiplateforme, friction |
| WASM Java               | exécution navigateur                  | runtimes lourds, limités ou propriétaires       |

## Conséquences

- La promesse « vrai code exécuté » est partielle en v1.
- Le contenu doit être honnête et soigneusement vérifié.
- Le contrat d'exécution est préparé mais inactif.
- Une phase 2 devra choisir entre runner serveur et Local Runner, avec une décision d'architecture dédiée.
