# Contenus Java

Les extraits Java complets et exécutables sont vérifiés **hors plateforme**, en CI, avec Temurin 21.

## Manifeste

Placer le fichier `.java` et son manifeste dans le même dossier :

```json
{
  "schemaVersion": 1,
  "snippets": [
    {
      "id": "variables-affectation",
      "file": "VariablesAffectation.java",
      "className": "VariablesAffectation",
      "expectedStdout": "age = 21\n",
      "timeoutMs": 5000
    }
  ]
}
```

Nommer le manifeste `*.manifest.json`.

## Règles

- Une classe publique par fichier, même nom que le fichier.
- Une méthode `main`.
- Aucune dépendance externe.
- Pas de réseau, de fichier ou de `System.exit`.
- Sortie déterministe, indépendante de la locale et du fuseau.
- Timeout court.

## Vérification locale

```bash
pnpm content:verify
```

Un JDK 21 doit être installé. En CI, le workflow `content-verify.yml` s'en charge.
