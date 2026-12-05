# Ajouter un type d'exercice ou un langage/runtime

Ce guide décrit la procédure d'extension prévue par l'architecture M7. Le catalogue d'exercices et le registre de langages sont encore en construction. Lorsqu'un fichier mentionné n'existe pas, créez-le dans le domaine indiqué avec une issue dédiée, sans déplacer les règles métier vers les composants React.

## Prérequis

- Lire [`AGENTS.md`](../AGENTS.md), [`architecture.md`](architecture.md) et [`content-model.md`](content-model.md).
- Vérifier qu'aucune issue ou PR ne couvre déjà l'extension.
- Pour un runtime, vérifier d'abord l'ADR [`0002-no-execution-v1.md`](adr/0002-no-execution-v1.md). La v1 n'exécute pas le code des apprenants.

## Ajouter un type d'exercice

### 1. Étendre le schéma de contenu

1. Ajouter la variante à `ExerciseDefinition.type` dans `src/domain/exercises/` (ou dans le module de contenu existant).
2. Définir `payload` et `solution` avec Zod. Refuser les champs inconnus lorsque le schéma actuel le fait déjà.
3. Utiliser des identifiants stables pour les options, blocs, lignes et réponses. Ne pas utiliser l'ordre d'affichage comme identifiant.
4. Incrémenter ou faire évoluer `schemaVersion` selon les règles de versionnement si un contenu publié peut changer de forme.
5. Mettre à jour les exemples de `docs/content-model.md` et les fixtures de validation.

Le schéma doit décrire le contenu stocké, pas l'état temporaire de l'interface.

### 2. Implémenter l'évaluateur pur

Ajouter dans `src/domain/exercises/` une fonction déterministe de la forme :

```ts
evaluate(definition, answer) -> {
  correct: boolean;
  feedback: string;
  details?: unknown;
}
```

L'évaluateur ne dépend ni de React, ni de Next.js, ni de la base de données, ni d'une horloge ou d'un réseau. Il doit :

- valider la réponse avec le schéma Zod correspondant ;
- comparer les réponses selon les règles déclarées, par exemple casse et espaces significatifs ou non ;
- retourner une erreur de validation pour une réponse mal formée plutôt que de créditer une réussite ;
- produire un feedback déterministe sans exposer de solution secrète avant le moment prévu.

La Server Action de tentative réévalue toujours la réponse côté serveur. Le résultat client sert uniquement au feedback immédiat.

### 3. Enregistrer le type dans le registre

Ajouter le type au registre utilisé par :

- la validation et la publication des contenus ;
- le rendu apprenant ;
- le formulaire de création dans le studio ;
- la validation des réponses et la réévaluation serveur ;
- les tests et les exhaustive switches TypeScript.

Ne pas ajouter le type uniquement dans un menu déroulant : un type inconnu du domaine doit être refusé à la publication.

### 4. Ajouter l'interface

Pour chaque type, fournir :

- le composant de réponse apprenant ;
- le formulaire d'édition du `payload`, de la `solution`, des indices et du feedback ;
- un aperçu utilisant le même composant que la leçon ;
- les labels i18n en français et les messages d'erreur associés ;
- la navigation clavier, un focus visible et des alternatives aux interactions par glisser-déposer ;
- une information qui ne dépend pas uniquement de la couleur.

Aucun contenu utilisateur riche ne doit être injecté avec `dangerouslySetInnerHTML`.

### 5. Tester et documenter

Ajouter au minimum :

- les tests de schéma pour un contenu valide et chaque champ invalide ;
- les tests de l'évaluateur pour une réussite, un échec, une réponse vide et une réponse mal typée ;
- un test de réévaluation serveur et de refus d'une tentative non autorisée ;
- un test de publication et de relecture d'une version figée ;
- un test de composant pour les interactions principales ;
- un scénario E2E si le type modifie le parcours de leçon ou le studio.

Mettre à jour `docs/content-model.md`, les exemples de contenu et, si nécessaire, [`AGENTS.md`](../AGENTS.md).

## Ajouter un langage ou un runtime

### 1. Déclarer les capacités réelles

Étendre le registre de langages dans `src/domain/languages/` (ou à l'emplacement du registre d'architecture) avec au minimum :

```ts
{
  id: "java",
  label: "Java",
  highlight: true,
  edit: true,
  execute: false,
  compile: false,
  tests: false,
  stdin: false,
  multiFile: false
}
```

Chaque capacité doit correspondre à une implémentation testée. En v1, Java reste notamment `execute: false` et `compile: false`. Ne déclarer `execute: true` qu'une fois l'adaptateur disponible, isolé et testé.

Le registre doit aussi indiquer la version de langage, les extensions de fichiers et le mode d'exécution supporté : navigateur, WASM, Local Runner ou adaptateur serveur.

### 2. Ajouter la coloration et l'édition

1. Installer l'extension CodeMirror officielle ou maintenue correspondante lorsqu'elle existe.
2. Enregistrer l'extension dans l'éditeur de contenu et dans l'aperçu.
3. Déclarer les extensions de fichiers et les aliases de langage reconnus.
4. Prévoir le repli en texte brut si la coloration échoue.
5. Vérifier que la coloration ne change pas le contenu ni l'évaluation.

La coloration syntaxique n'implique pas que le code peut être exécuté.

### 3. Implémenter un adaptateur de runtime

Un adaptateur d'exécution doit implémenter le contrat versionné de `src/domain/runtime/` sans coupler le domaine à un fournisseur. Il reçoit :

- le code ou les fichiers ;
- la version du runtime ;
- l'entrée standard éventuelle ;
- les limites de temps, mémoire, sortie et nombres de fichiers ;
- l'identifiant de la tentative et du challenge.

Il retourne un résultat typé : statut, code de sortie, stdout/stderr bornés, erreurs de compilation, durée et métriques. Les secrets et les permissions du serveur ne doivent jamais être transmis au code exécuté.

Avant d'activer une exécution, documenter et tester :

- l'isolation du processus ou du bac à sable ;
- les limites CPU, mémoire, réseau et système de fichiers ;
- l'annulation et le dépassement de délai ;
- la taille des sorties et la suppression des fichiers temporaires ;
- l'échec du runtime et l'absence de résultat ;
- la compatibilité du contrat avec le Local Runner facultatif.

En l'absence de ces garanties, conserver `execute: false` et afficher « exécution non disponible ». Ne pas afficher de bouton « Exécuter » factice.

### 4. Tester le langage

Ajouter :

- un test de registre vérifiant chaque combinaison de capacités déclarée ;
- un test de rendu de la coloration et du repli texte brut ;
- un test d'UI indiquant clairement les fonctionnalités indisponibles ;
- pour chaque adaptateur, des tests de compilation, d'exécution, d'échec, de timeout, de sortie volumineuse et d'annulation ;
- un test E2E du parcours lorsque le langage est exposé aux apprenants ;
- la validation des extraits Java exécutables avec les commandes de contenu existantes.

### 5. Documenter le support

Mettre à jour [`architecture.md`](architecture.md), la matrice de support visible dans l'UI et les exemples de contenu. Indiquer précisément :

- la version supportée ;
- les types d'exercices compatibles ;
- la coloration disponible ;
- l'exécution, la compilation, les tests, stdin et le multi-fichier ;
- les prérequis du Local Runner ;
- les limites connues.

## Checklist de revue

- Le domaine reste pur et la vérification serveur est présente.
- Les contenus publiés restent immuables et versionnés.
- Les capacités déclarées correspondent aux tests.
- L'accessibilité, les labels français et les états d'erreur sont couverts.
- Aucun secret, HTML brut ou suivi non essentiel n'est introduit.
- `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` et les validations de contenu applicables passent.
