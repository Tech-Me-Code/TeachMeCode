# Checklist de PR — TeachMeCode

## Lien et contexte

- [ ] La PR référence une issue (`Closes #...`).
- [ ] Le milestone est correct.
- [ ] Le titre décrit le comportement, pas seulement le fichier modifié.
- [ ] La description explique le pourquoi, pas seulement le comment.

## Qualité

- [ ] `pnpm lint`
- [ ] `pnpm typecheck`
- [ ] `pnpm test`
- [ ] `pnpm build`
- [ ] `pnpm content:validate` si le contenu change
- [ ] `pnpm content:verify` si des extraits Java changent

## Sécurité

- [ ] Autorisation serveur sur chaque mutation.
- [ ] Validation Zod aux frontières.
- [ ] Aucun HTML brut issu de l'utilisateur.
- [ ] Aucun secret, token ou PII dans le diff ou les logs.
- [ ] Rate limit si l'action est publique ou coûteuse.
- [ ] Uploads : type, taille, ré-encodage, accès contrôlé.

## Accessibilité

- [ ] Navigation clavier du parcours modifié.
- [ ] Labels, focus visible, contrastes.
- [ ] `alt` pour les images.
- [ ] Pas d'information uniquement par la couleur.
- [ ] Test axe si une page change.

## Données

- [ ] Migration fournie et relue.
- [ ] Version publiée non modifiée.
- [ ] Seed mis à jour si nécessaire.
- [ ] Aucune donnée de production utilisée en test.

## Documentation

- [ ] `docs/` mis à jour si une décision ou un contrat change.
- [ ] ADR ajouté si décision structurante.
- [ ] `AGENTS.md` ou skill mis à jour si le workflow change.
