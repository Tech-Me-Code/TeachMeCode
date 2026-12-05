# Contenus Java

Ce dossier contient le cours de démonstration, les exercices et les extraits vérifiés en CI.

## Organisation

```text
content/java/
├─ course.json
├─ exercises/
│  ├─ quiz-*.json
│  ├─ predict-*.json
│  ├─ parsons-*.json
│  ├─ fill-*.json
│  └─ debug-*.json
└─ snippets/
   ├─ *.java
   └─ snippets.manifest.json
```

- `course.json` : document de cours validé par `courseDraftSchema`.
- `exercises/*.json` : vingt exercices validés par `exerciseDefinitionSchema`.
- `snippets/*.java` : extraits complets et exécutables.
- `snippets/snippets.manifest.json` : sortie attendue de chaque extrait.

## Vérification locale

```bash
pnpm content:validate
pnpm content:verify
```

- `content:validate` vérifie les schémas, les identifiants, les références d'exercices et la correspondance entre les blocs `runnable` et le manifeste.
- `content:verify` compile et exécute les extraits avec Java 21, hors plateforme.
- Un JDK 21 est requis pour `content:verify` ; la CI utilise Temurin 21.
- Les fixtures du vérificateur (sortie valide, sortie erronée, dossier vide) sont dans `scripts/content/fixtures/` et sont testées par le workflow.

## Règles

- Français pour les consignes et les feedbacks.
- Java 21, algorithmie procédurale, sans POO.
- Aucune exécution dans la plateforme.
- Licence CC BY-SA 4.0 et attribution obligatoires.
- Indices, feedback et solution obligatoires pour chaque exercice.
- Les extraits incomplets (trous, Parsons, debug) ne sont pas exécutés.
