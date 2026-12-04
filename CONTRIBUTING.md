# Contribuer à TeachMeCode

Merci de vouloir contribuer. Ce projet est open source, gratuit et communautaire.

## Avant de commencer

1. Lire [`AGENTS.md`](AGENTS.md) et [`docs/architecture.md`](docs/architecture.md).
2. Choisir une issue ouverte et vérifier son milestone.
3. Vérifier qu'aucune PR n'est déjà en cours sur le sujet.
4. Pour une nouvelle idée, ouvrir une issue avant de coder.

## Environnement

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Vérifications avant PR :

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Pour le contenu :

```bash
pnpm content:validate
pnpm content:verify
```

## Branches et commits

```text
feat/<num>-<slug>
fix/<num>-<slug>
docs/<num>-<slug>
chore/<num>-<slug>
content/<num>-<slug>
```

Commits en anglais, conventionnels :

```text
feat(learning): add parsons evaluator
fix(auth): reject unverified account linking
content(java): add variables lesson
```

## Pull requests

- Référencer l'issue avec `Closes #<num>`.
- Décrire le comportement et les tests exécutés.
- Ajouter une capture pour les changements UI.
- Remplir la checklist de la PR.
- Ne pas merger sans CI verte.
- `main` est protégée : PR obligatoire, CI verte, 0 approbation, historique linéaire. Les admins sont soumis aux mêmes règles.
- Les GitHub Actions sont épinglées par SHA ; ne pas remplacer un SHA par un tag flottant.

## Contenu pédagogique

- Français, Java 21, algorithmie sans POO.
- Une notion principale par leçon.
- Exercices avec indices, feedback, solution et licence.
- Extraits complets marqués `runnable` et vérifiés en CI.
- Pas de contenu dont la solution est ambiguë.

## Sécurité

- Ne jamais committer de secret.
- Ne pas ouvrir d'issue publique pour une vulnérabilité.
- Utiliser les [advisories privées](https://github.com/Tech-Me-Code/TeachMeCode/security/advisories/new).
- Vérifier l'autorisation côté serveur et la validation Zod.

## Code de conduite

La participation est régie par [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).

## Licence

En contribuant, vous acceptez que votre code soit publié sous AGPL-3.0 et vos contenus pédagogiques sous CC BY-SA 4.0.
