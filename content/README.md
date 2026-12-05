# Contenus

Ce dossier contient les contenus pédagogiques seedés et les manifestes de vérification.

## Organisation

```text
content/
└─ java/
   ├─ course.json
   ├─ exercises/
   └─ snippets/
```

- `course.json` décrit les modules, les leçons et les blocs.
- `exercises/` contient un fichier JSON par exercice.
- `snippets/` contient les extraits Java complets et leur manifeste `snippets.manifest.json`.

## Validation

```bash
pnpm content:validate
pnpm content:verify
```

- `content:validate` vérifie les schémas, les champs obligatoires, les identifiants, les références et les manifestes.
- `content:verify` compile et exécute les extraits `runnable` avec Java 21.

Les extraits incomplets (trous, Parsons, debug) ne sont pas exécutés.

## Règles

- Français.
- Java 21, algorithmie sans POO.
- Pas d'exécution dans la plateforme.
- Licence CC BY-SA 4.0 et attribution.
- Indices, feedback et solution obligatoires.
