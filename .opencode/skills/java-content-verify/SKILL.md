---
name: Java Content Verification
description: Vérifier en CI les extraits Java 21 complets de TeachMeCode sans exécuter de code dans la plateforme. À utiliser pour ajouter un extrait runnable, corriger une sortie attendue ou diagnostiquer la CI Java.
---

# Java Content Verification — Hors plateforme

## Quand utiliser ce skill

Pour ajouter un exemple Java complet, marquer un extrait `runnable`, mettre à jour sa sortie attendue ou corriger le job CI de vérification.

## Principe

La plateforme **n'exécute pas** de Java. La vérification des extraits complets se fait uniquement en CI, avec Temurin 21, avant publication.

- Les extraits complets vivent dans `content/java/`.
- Chaque manifeste déclare les fichiers et la sortie attendue.
- Les extraits incomplets (trous, Parsons, debug) ne sont pas exécutés.
- Aucun code utilisateur n'est exécuté sur le serveur de la plateforme.

## Format de manifeste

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

Le manifeste et le fichier `.java` sont dans le même dossier.

## Workflow

1. Écrire un fichier Java complet, avec une méthode `main`.
2. Produire la sortie attendue exacte, retours à la ligne compris.
3. Ajouter l'entrée au manifeste.
4. Lancer `pnpm content:validate`.
5. Lancer `pnpm content:verify` avec un JDK 21 local.
6. Corriger si la sortie diffère.
7. Committer le manifeste et le fichier.

## CI

Le workflow `.github/workflows/content-verify.yml` :

- installe Temurin 21 ;
- installe Node et pnpm ;
- lance `pnpm content:verify`.

Le script :

- parcourt les manifestes ;
- compile chaque fichier avec `javac` dans un dossier temporaire ;
- exécute avec `java` et un timeout ;
- compare `stdout` à `expectedStdout` ;
- échoue avec un diff lisible.

## Règles

- Pas de dépendance externe dans les extraits.
- Pas de lecture de fichier, réseau, `System.exit` inattendu ou boucle infinie.
- Pas de sortie dépendante de la machine (locale, fuseau, chemin).
- Timeout court.
- Un extrait = un fichier autonome.
- Ne pas marquer `runnable` un extrait volontairement incomplet.

## Erreurs fréquentes

- Oublier un retour à la ligne final.
- Utiliser `System.out.print` alors que la sortie attendue suppose `println`.
- Compiler avec une version Java différente de 21.
- Mettre plusieurs classes publiques dans un seul fichier.
- Faire dépendre la sortie de `Locale.getDefault()`.

## Références

- `scripts/content/verify-java.mjs`
- `.github/workflows/content-verify.yml`
- `AGENTS.md`, section « Règles de contenu »
