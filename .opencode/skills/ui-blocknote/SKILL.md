---
name: UI and BlockNote
description: Construire l'interface Next.js et l'éditeur BlockNote de TeachMeCode. À utiliser pour créer des composants, des blocs personnalisés, le rendu des leçons, le thème, la responsivité ou l'accessibilité.
---

# UI and BlockNote — Interface et contenu riche

## Quand utiliser ce skill

Pour créer une page, un composant, un bloc BlockNote, un formulaire, un rendu de leçon, un thème ou corriger l'accessibilité.

## Stack UI

- Next.js App Router, React Server Components par défaut.
- Tailwind CSS 4.
- shadcn/ui pour les composants d'application.
- BlockNote `@blocknote/shadcn` pour l'édition de leçons.
- CodeMirror 6 pour les champs de code.
- Shiki pour la coloration en lecture.
- `lucide-react` pour les icônes.

## Rendu du contenu

BlockNote produit un document JSON. Le rendu apprenant ne doit **jamais** passer par du HTML brut.

- Stocker le JSON validé par Zod.
- Rendre chaque bloc via un composant React explicite.
- Ignorer ou rejeter les blocs inconnus.
- Filtrer les liens : `http`, `https`, `mailto` uniquement.
- Ne pas autoriser `javascript:`, `data:`, `vbscript:`.
- Les images passent par la route média contrôlée, jamais par une URL arbitraire.

### Blocs v1

- `paragraph`
- `heading`
- `bulletListItem`
- `numberedListItem`
- `codeBlock` (langage, code, fichier éventuel)
- `quote`
- `callout`
- `image` (média contrôlé, alt obligatoire)
- `divider`
- `exerciseRef` (référence à une version d'exercice)

## Blocs personnalisés

1. Définir le schéma Zod du bloc.
2. Définir le composant d'édition BlockNote.
3. Définir le composant de rendu apprenant.
4. Ajouter le bloc au schéma BlockNote.
5. Ajouter la validation et les tests de rendu.
6. Vérifier le comportement clavier et mobile.

## Accessibilité

- Chaque champ a un label visible ou `aria-label`.
- Le focus est visible.
- Les contrastes respectent WCAG 2.2 AA.
- Les messages de feedback utilisent `aria-live="polite"` sans spam.
- Les listes Parsons ont une alternative clavier (monter/descendre).
- Les images ont un texte alternatif.
- Aucune information uniquement par la couleur.
- Les modales gardent le focus et se ferment avec Échap.

## Responsive

- Mobile d'abord pour la lecture.
- Les blocs de code défilent horizontalement, sans casser la page.
- Les boutons d'action restent accessibles au pouce.
- L'éditeur complet peut être réservé au desktop, mais la lecture et les exercices doivent fonctionner sur mobile.

## Thème

- Variables CSS pour les couleurs, espacements et rayons.
- Mode clair par défaut ; mode sombre si le système le demande.
- Le code et les feedbacks doivent rester lisibles dans les deux thèmes.
- Pas de dépendance à une bibliothèque de thème lourde.

## Workflow

1. Identifier le composant et son rôle.
2. Vérifier s'il existe déjà un composant shadcn réutilisable.
3. Écrire le composant serveur si possible.
4. Ajouter l'interactivité client seulement si nécessaire.
5. Tester clavier, mobile et contraste.
6. Ajouter une capture dans la PR.

## Erreurs fréquentes

- Utiliser `dangerouslySetInnerHTML` pour rendre une leçon.
- Autoriser une URL d'image arbitraire dans BlockNote.
- Mettre un `onClick` sur une `div` sans rôle ni clavier.
- Oublier le `alt` d'une image.
- Coder une chaîne d'interface en dur.
- Utiliser un composant client pour toute la page.

## Références

- `AGENTS.md`, sections « Accessibilité et i18n » et « Règles de sécurité »
- `docs/content-model.md`
