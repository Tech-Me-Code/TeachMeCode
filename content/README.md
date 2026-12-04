# Contenus

Ce dossier contient les contenus pédagogiques seedés et les manifestes de vérification.

## Organisation

```text
content/
└─ java/
   ├─ 00-decouvrir-un-programme/
   ├─ 01-variables-et-expressions/
   └─ ...
```

Chaque leçon peut contenir :

- un document JSON de cours ou d'exercice ;
- un fichier `.java` pour les extraits complets ;
- un manifeste `.manifest.json` pour la vérification CI.

## Validation

```bash
pnpm content:validate
pnpm content:verify
```

- `content:validate` vérifie les schémas et les champs obligatoires.
- `content:verify` compile et exécute les extraits `runnable` avec Java 21.

Les extraits incomplets (trous, Parsons, debug) ne sont pas exécutés.

## Règles

- Français.
- Java 21, algorithmie sans POO.
- Pas d'exécution dans la plateforme.
- Licence CC BY-SA 4.0 et attribution.
- Indices, feedback et solution obligatoires.
