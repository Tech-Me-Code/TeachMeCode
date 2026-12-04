#!/usr/bin/env node

/**
 * Synchronise les labels, milestones, epics et tâches de TeachMeCode.
 *
 * Prérequis :
 *   gh auth status
 *   le dépôt Tech-Me-Code/TeachMeCode doit exister
 *
 * Le script est idempotent : les labels sont mis à jour, les milestones et
 * issues existants sont réutilisés. Les corps des epics sont régénérés avec
 * la liste des tâches.
 */

import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const OWNER = "Tech-Me-Code";
const REPO = "TeachMeCode";
const FULL_REPO = `${OWNER}/${REPO}`;

const labels = [
  ["type:epic", "6e40c9", "Epic regroupant les tâches d'un milestone"],
  ["type:feature", "1f6feb", "Fonctionnalité ou amélioration"],
  ["type:bug", "d73a4a", "Comportement incorrect"],
  ["type:docs", "0075ca", "Documentation"],
  ["type:security", "b60205", "Sécurité ou vie privée"],
  ["type:test", "5319e7", "Tests et qualité"],
  ["type:content", "0e8a16", "Contenu pédagogique"],
  ["type:chore", "6e7781", "Maintenance et outillage"],
  ["area:auth", "1d76db", "Authentification et comptes"],
  ["area:content", "0e8a16", "Modèle et rédaction de contenu"],
  ["area:catalog", "fbca04", "Catalogue, recherche et filtres"],
  ["area:learning", "c2e0c6", "Leçons, exercices, progression"],
  ["area:studio", "bfd4f2", "Studio de création"],
  ["area:moderation", "f9d0c4", "Signalements et modération"],
  ["area:admin", "d4c5f9", "Administration et audit"],
  ["area:infra", "6e7781", "CI, déploiement, base, stockage"],
  ["area:ui", "fef2c0", "Interface, design system, accessibilité"],
  ["area:privacy", "b60205", "RGPD, export et suppression"],
  ["area:runner", "5319e7", "Contrat d'exécution et runner"],
  ["priority:p0", "b60205", "Bloquant pour la v1"],
  ["priority:p1", "d93f0b", "Important pour la v1"],
  ["priority:p2", "fbca04", "Utile mais différable"],
  ["status:blocked", "000000", "En attente d'une dépendance"],
  ["status:needs-review", "5319e7", "En attente de revue"],
  ["good first issue", "7057ff", "Tâche autonome adaptée à une première contribution"],
];

const milestones = [
  {
    title: "M0 — Socle technique",
    description:
      "Application déployable, authentifiée, connectée à PostgreSQL, avec CI et socle de sécurité.",
    epic: {
      title: "EPIC M0 — Socle technique",
      labels: ["type:epic", "area:infra", "priority:p0"],
      summary:
        "Mettre en place le dépôt, le framework, la base, l'authentification, la CI et les fondations de sécurité.",
      acceptance: [
        "L'application démarre localement et se déploie sur Vercel.",
        "Un utilisateur peut se connecter avec GitHub ou Google.",
        "Les migrations Drizzle s'appliquent sur une base PostgreSQL.",
        "La CI est verte et les en-têtes de sécurité sont actifs.",
      ],
    },
    tasks: [
      {
        title: "Initialiser le dépôt et le squelette Next.js",
        labels: ["type:chore", "area:infra", "priority:p0"],
        summary:
          "Créer le socle Next.js 16 App Router avec TypeScript strict, Tailwind CSS 4, shadcn/ui, ESLint, Prettier et les scripts de qualité.",
        acceptance: [
          "Le dépôt contient l'application Next.js et les scripts pnpm documentés.",
          "TypeScript est en mode strict.",
          "Tailwind et les utilitaires shadcn sont configurés.",
          "Le README explique le démarrage local.",
        ],
        tests: ["pnpm lint", "pnpm typecheck", "pnpm build"],
      },
      {
        title: "Configurer PostgreSQL, Neon et Drizzle",
        labels: ["type:chore", "area:infra", "priority:p0"],
        summary:
          "Mettre en place le schéma Drizzle, le client Neon, les migrations et une base locale de développement.",
        acceptance: [
          "Le schéma et la configuration Drizzle sont versionnés.",
          "Une migration initiale peut être générée et appliquée.",
          "Le seed de démonstration est idempotent.",
          "La documentation décrit Neon et PostgreSQL local.",
        ],
        tests: ["pnpm db:generate", "pnpm db:migrate", "pnpm db:seed"],
      },
      {
        title: "Intégrer Better Auth avec GitHub et Google",
        labels: ["type:feature", "area:auth", "priority:p0"],
        summary:
          "Configurer Better Auth avec OAuth GitHub et Google, les sessions sécurisées et la liaison de comptes sur email vérifié.",
        acceptance: [
          "La connexion GitHub et Google fonctionne.",
          "Les sessions sont httpOnly, secure et SameSite=Lax.",
          "La liaison de comptes exige un email vérifié.",
          "Les scopes OAuth sont minimaux.",
        ],
        tests: ["Connexion OAuth", "Révocation de session", "Liaison de comptes"],
      },
      {
        title: "Ajouter les rôles, le plugin admin et le bootstrap administrateur",
        labels: ["type:feature", "area:auth", "priority:p0"],
        summary:
          "Installer le plugin admin Better Auth, définir les rôles user/moderator/admin et permettre l'amorçage du premier administrateur.",
        acceptance: [
          "Les rôles sont vérifiés côté serveur.",
          "Un administrateur peut bannir et débannir un utilisateur.",
          "Le premier admin est configuré via ADMIN_EMAILS.",
          "Les sessions sont révoquées au bannissement.",
        ],
        tests: ["Autorisation par rôle", "Bannissement", "Bootstrap admin"],
      },
      {
        title: "Créer le design system, le layout et la navigation",
        labels: ["type:feature", "area:ui", "priority:p1"],
        summary:
          "Mettre en place les tokens, composants de base, layout public, navigation responsive et thème accessible.",
        acceptance: [
          "Le layout public est responsive et accessible au clavier.",
          "Les composants de base suivent les tokens de design.",
          "Le thème respecte les contrastes WCAG AA.",
          "Un lien d'évitement mène au contenu principal.",
        ],
        tests: ["Navigation clavier", "Contrastes", "Affichage mobile"],
      },
      {
        title: "Mettre en place les en-têtes de sécurité et la CSP",
        labels: ["type:security", "area:infra", "priority:p0"],
        summary:
          "Configurer la CSP à nonce, HSTS, nosniff, Referrer-Policy, Permissions-Policy et frame-ancestors.",
        acceptance: [
          "Les en-têtes sont appliqués en production.",
          "La CSP n'autorise pas de script inline non noncé.",
          "Les pages publiques restent fonctionnelles.",
          "La configuration est documentée dans docs/security.md.",
        ],
        tests: ["Vérification des en-têtes", "Build de production"],
      },
      {
        title: "Configurer la CI, Dependabot et la documentation de base",
        labels: ["type:chore", "area:infra", "priority:p1"],
        summary:
          "Créer les workflows GitHub Actions, activer Dependabot et compléter README, CONTRIBUTING, SECURITY et licences.",
        acceptance: [
          "La CI exécute lint, typecheck, tests et build.",
          "Dependabot surveille npm et GitHub Actions.",
          "Les licences AGPL-3.0 et CC BY-SA sont présentes.",
          "Les modèles d'issues et de PR sont disponibles.",
        ],
        tests: ["CI verte", "Vérification des templates"],
      },
    ],
  },
  {
    title: "M1 — Contenu et catalogue",
    description:
      "Catalogue public, cours Java seedé, rendu des leçons, registre des langages et médias.",
    epic: {
      title: "EPIC M1 — Contenu et catalogue",
      labels: ["type:epic", "area:content", "priority:p0"],
      summary:
        "Définir le modèle de contenu versionné, seedé deux modules Java et rendre le catalogue public consultable.",
      acceptance: [
        "Les schémas de cours et d'exercices sont validés.",
        "Deux modules Java de démonstration sont visibles.",
        "Le rendu des leçons ne passe jamais par du HTML brut.",
        "Java est affiché comme non exécutable.",
      ],
    },
    tasks: [
      {
        title: "Définir les schémas Zod du cours, des modules et des leçons",
        labels: ["type:feature", "area:content", "priority:p0"],
        summary:
          "Créer les schémas de contenu, les blocs BlockNote autorisés et les règles de validation du cours.",
        acceptance: [
          "Les schémas couvrent les métadonnées, modules, leçons et blocs.",
          "Les blocs inconnus sont rejetés ou ignorés.",
          "Les IDs de modules et leçons sont stables.",
          "Les tailles maximales sont définies.",
        ],
        tests: ["Validation de schéma", "Blocs invalides", "Références manquantes"],
      },
      {
        title: "Définir les schémas Zod des cinq types d'exercices",
        labels: ["type:feature", "area:content", "priority:p0"],
        summary:
          "Définir les payloads, solutions et réponses des types quiz, predict, Parsons, fill et debug.",
        acceptance: [
          "Chaque type a un schéma discriminé et versionné.",
          "Les réponses acceptées sont explicites.",
          "Les indices et feedbacks sont obligatoires.",
          "La licence et l'attribution sont modélisées.",
        ],
        tests: ["Validation des cinq types", "Réponses malformées"],
      },
      {
        title: "Créer les tables Drizzle du contenu versionné",
        labels: ["type:feature", "area:content", "priority:p0"],
        summary:
          "Créer les tables cours, brouillons, versions, exercices, tentatives et inscriptions avec leurs contraintes.",
        acceptance: [
          "Les versions publiées sont immuables.",
          "Les tentatives référencent une version d'exercice.",
          "Les inscriptions épinglent une version de cours.",
          "Les index de catalogue et de progression sont présents.",
        ],
        tests: ["Migration", "Contraintes", "Publication transactionnelle"],
      },
      {
        title: "Seeder les deux modules Java de démonstration",
        labels: ["type:content", "area:content", "priority:p1"],
        summary:
          "Créer le contenu seedé des modules 0 et 1, avec huit leçons et vingt exercices, et le script de seed idempotent.",
        acceptance: [
          "Les modules 0 et 1 sont visibles dans le catalogue.",
          "Les vingt exercices couvrent les cinq types.",
          "Le contenu est en français et sans POO.",
          "Le seed peut être relancé sans doublon.",
        ],
        tests: ["pnpm content:validate", "Seed idempotent"],
      },
      {
        title: "Créer le registre des langages et le badge de capacités",
        labels: ["type:feature", "area:catalog", "priority:p1"],
        summary:
          "Modéliser les langages, leurs capacités réelles et afficher clairement que Java n'est pas exécutable en v1.",
        acceptance: [
          "Le registre déclare highlight, edit, execute, compile, tests, stdin et multiFile.",
          "Java déclare execute=false et compile=false.",
          "L'UI affiche « exercices statiques — exécution non disponible ».",
          "Aucun bouton Exécuter factice n'est rendu.",
        ],
        tests: ["Rendu du badge", "Cohérence des capacités"],
      },
      {
        title: "Construire le catalogue public, la recherche et les filtres",
        labels: ["type:feature", "area:catalog", "priority:p1"],
        summary:
          "Créer la page catalogue avec recherche plein texte, filtres par langage, niveau, catégorie et durée.",
        acceptance: [
          "Le catalogue est public et paginé.",
          "La recherche utilise PostgreSQL plein texte.",
          "Les filtres sont accessibles et combinables.",
          "Les résultats vides ont un état explicite.",
        ],
        tests: ["Recherche", "Filtres", "Pagination", "État vide"],
      },
      {
        title: "Construire la page cours, le rendu BlockNote et la route média protégée",
        labels: ["type:feature", "area:ui", "priority:p1"],
        summary:
          "Créer la page cours, le sommaire, le rendu des blocs et la route qui sert les images selon leur statut.",
        acceptance: [
          "La page cours affiche les modules et leçons.",
          "Les blocs sont rendus par des composants React.",
          "Les images non publiées ne sont pas accessibles publiquement.",
          "Le rendu est responsive et accessible.",
        ],
        tests: ["Rendu des blocs", "Accès image privée", "Affichage mobile"],
      },
      {
        title: "Ajouter la vérification Java en CI",
        labels: ["type:test", "area:infra", "priority:p1"],
        summary:
          "Créer le script et le workflow qui compilent et exécutent les extraits Java marqués runnable avec Temurin 21.",
        acceptance: [
          "Le workflow s'exécute sur les changements de contenu.",
          "Les extraits runnable sont compilés et exécutés.",
          "La sortie est comparée à expectedStdout.",
          "Les extraits incomplets ne sont pas exécutés.",
        ],
        tests: ["Extrait valide", "Sortie différente", "Aucun manifeste"],
      },
    ],
  },
  {
    title: "M2 — Apprentissage et exercices",
    description: "Cinq types d'exercices, feedback, indices, progression et XP.",
    epic: {
      title: "EPIC M2 — Apprentissage et exercices",
      labels: ["type:epic", "area:learning", "priority:p0"],
      summary:
        "Rendre le parcours jouable de bout en bout : exercices, tentatives, feedback, progression et XP.",
      acceptance: [
        "Les cinq types d'exercices sont jouables.",
        "Le serveur réévalue chaque tentative.",
        "La progression et l'XP persistent.",
        "Le dashboard permet de reprendre un cours.",
      ],
    },
    tasks: [
      {
        title: "Définir le contrat et le registre du moteur d'exercices",
        labels: ["type:feature", "area:learning", "priority:p0"],
        summary:
          "Créer les types communs, le registre des évaluateurs et le point d'entrée evaluate avec validation.",
        acceptance: [
          "Le contrat est pur et sans dépendance UI/DB.",
          "Le registre associe chaque type à son évaluateur.",
          "Une définition invalide est rejetée.",
          "Une réponse invalide produit un feedback, pas une exception.",
        ],
        tests: ["Dispatch", "Définition invalide", "Réponse invalide"],
      },
      {
        title: "Implémenter les exercices quiz et predict",
        labels: ["type:feature", "area:learning", "priority:p1"],
        summary: "Créer les évaluateurs, composants apprenants et tests des types quiz et predict.",
        acceptance: [
          "Les réponses uniques et multiples sont gérées.",
          "La prédiction compare la sortie attendue.",
          "Le feedback explique l'erreur.",
          "Les tests couvrent les cas corrects et incorrects.",
        ],
        tests: ["Quiz multiple", "Predict correct", "Predict incorrect"],
      },
      {
        title: "Implémenter les exercices Parsons et fill",
        labels: ["type:feature", "area:learning", "priority:p1"],
        summary:
          "Créer les évaluateurs et composants des types Parsons et texte à trous, avec alternative clavier.",
        acceptance: [
          "L'ordre Parsons est comparé exactement.",
          "Les distracteurs sont gérés.",
          "Les trous acceptent les réponses déclarées.",
          "Parsons est utilisable au clavier.",
        ],
        tests: ["Ordre correct", "Distracteur", "Normalisation des trous", "Clavier"],
      },
      {
        title: "Implémenter l'exercice debug",
        labels: ["type:feature", "area:learning", "priority:p1"],
        summary:
          "Créer l'évaluateur et le composant du type debug avec ligne fautive, correction et explication.",
        acceptance: [
          "La ligne ou la correction choisie est comparée exactement.",
          "L'explication est affichée après réponse.",
          "Les options sont accessibles.",
          "Les tests couvrent les cas corrects et incorrects.",
        ],
        tests: ["Ligne correcte", "Mauvaise ligne", "Navigation clavier"],
      },
      {
        title: "Implémenter les tentatives, feedbacks, indices et solutions",
        labels: ["type:feature", "area:learning", "priority:p0"],
        summary:
          "Enregistrer les tentatives, réévaluer côté serveur, gérer les indices utilisés et l'accès à la solution.",
        acceptance: [
          "Chaque tentative est liée à la version d'exercice.",
          "Le serveur réévalue la réponse.",
          "Les indices utilisés sont enregistrés.",
          "La solution n'est accessible que selon la règle du contenu.",
        ],
        tests: ["Réévaluation serveur", "Indices", "Accès solution"],
      },
      {
        title: "Implémenter l'inscription, la progression et la reprise",
        labels: ["type:feature", "area:learning", "priority:p0"],
        summary:
          "Créer l'inscription à un cours, la complétion des leçons, la progression et la reprise au dernier point.",
        acceptance: [
          "L'inscription épingle une version de cours.",
          "Une leçon est terminée quand ses exercices obligatoires sont réussis.",
          "La progression persiste après reconnexion.",
          "Le dashboard propose de reprendre.",
        ],
        tests: ["Inscription", "Complétion", "Reprise", "Version épinglée"],
      },
      {
        title: "Implémenter XP, niveaux et anti-farming",
        labels: ["type:feature", "area:learning", "priority:p1"],
        summary:
          "Créditer l'XP à la première réussite d'une version d'exercice, calculer les niveaux et empêcher les répétitions abusives.",
        acceptance: [
          "L'XP n'est crédité qu'une fois par exercice/version.",
          "La courbe de niveaux est déterministe et testée.",
          "Refaire un exercice donne du feedback sans XP.",
          "Aucun classement à enjeu n'est introduit.",
        ],
        tests: ["Première réussite", "Répétition", "Niveaux", "Anti-farming"],
      },
      {
        title: "Construire le tableau de bord apprenant",
        labels: ["type:feature", "area:ui", "priority:p1"],
        summary:
          "Afficher la reprise, la progression, l'XP, les derniers essais et les cours en cours.",
        acceptance: [
          "Le dashboard est accessible et responsive.",
          "Il affiche la reprise du dernier cours.",
          "Il affiche l'XP et le niveau.",
          "Il ne collecte aucune télémétrie.",
        ],
        tests: ["Affichage connecté", "Affichage vide", "Mobile"],
      },
      {
        title: "Tester les évaluateurs et la réévaluation serveur",
        labels: ["type:test", "area:learning", "priority:p0"],
        summary:
          "Ajouter les tests table-driven des cinq types et vérifier que le score client ne peut pas être falsifié.",
        acceptance: [
          "Chaque type a des tests corrects et incorrects.",
          "La réévaluation serveur est testée.",
          "Une réponse falsifiée n'obtient pas d'XP.",
          "Les tests couvrent les réponses vides.",
        ],
        tests: ["pnpm test", "Tentative falsifiée"],
      },
    ],
  },
  {
    title: "M3 — Studio cours",
    description: "Création de cours depuis l'interface, aperçu et publication versionnée.",
    epic: {
      title: "EPIC M3 — Studio cours",
      labels: ["type:epic", "area:studio", "priority:p1"],
      summary:
        "Permettre à un créateur de composer un cours avec BlockNote, de le prévisualiser et de le publier.",
      acceptance: [
        "Un cours peut être créé et édité en brouillon.",
        "L'aperçu apprenant est fidèle.",
        "La publication crée un snapshot immuable.",
        "Le premier contenu passe en revue.",
      ],
    },
    tasks: [
      {
        title: "Studio : liste, création et métadonnées de cours",
        labels: ["type:feature", "area:studio", "priority:p1"],
        summary:
          "Créer l'espace créateur, la liste des cours, le formulaire de métadonnées et les brouillons.",
        acceptance: [
          "Un utilisateur authentifié peut créer un brouillon.",
          "Les métadonnées sont validées par Zod.",
          "Seul l'auteur peut éditer son brouillon.",
          "La liste indique le statut et la dernière modification.",
        ],
        tests: ["Création", "Validation", "Autorisation"],
      },
      {
        title: "Studio : intégrer BlockNote et les blocs personnalisés",
        labels: ["type:feature", "area:studio", "priority:p0"],
        summary:
          "Intégrer BlockNote avec les blocs texte, code, encadré, image et référence d'exercice.",
        acceptance: [
          "BlockNote est utilisable dans le studio.",
          "Les blocs personnalisés sont validés.",
          "Les images passent par la route média.",
          "Le contenu est stocké en JSON.",
        ],
        tests: ["Édition", "Sauvegarde", "Bloc invalide"],
      },
      {
        title: "Studio : arborescence modules/leçons et sélecteur d'exercices",
        labels: ["type:feature", "area:studio", "priority:p1"],
        summary:
          "Créer l'arborescence, l'ordre des modules et leçons, et le sélecteur de challenges réutilisables.",
        acceptance: [
          "Les modules et leçons peuvent être ajoutés et réordonnés.",
          "Les IDs restent stables.",
          "Un exercice peut être référencé dans une leçon.",
          "L'attribution de l'auteur est conservée.",
        ],
        tests: ["Réordonnancement", "Référence", "Attribution"],
      },
      {
        title: "Studio : aperçu apprenant, validation et publication immuable",
        labels: ["type:feature", "area:studio", "priority:p0"],
        summary:
          "Ajouter l'aperçu, le panneau de validation et la publication qui crée une version immuable.",
        acceptance: [
          "L'aperçu utilise le même rendu que l'apprenant.",
          "Les erreurs de structure sont explicites.",
          "La publication crée un snapshot et met à jour le pointeur.",
          "Une version publiée ne peut plus être modifiée.",
        ],
        tests: ["Aperçu", "Validation", "Publication", "Immutabilité"],
      },
      {
        title: "Tester le parcours de création et publication",
        labels: ["type:test", "area:studio", "priority:p1"],
        summary:
          "Ajouter les tests d'intégration et E2E du parcours cours → leçon → exercice → aperçu → publication.",
        acceptance: [
          "Le parcours nominal est couvert.",
          "Un brouillon invalide est bloqué.",
          "Un utilisateur non autorisé ne peut pas publier.",
          "Le test passe sur la preview.",
        ],
        tests: ["E2E studio", "Autorisation", "Validation"],
      },
    ],
  },
  {
    title: "M4 — Studio exercices",
    description: "Création des cinq types d'exercices, réutilisation et attribution.",
    epic: {
      title: "EPIC M4 — Studio exercices",
      labels: ["type:epic", "area:studio", "priority:p1"],
      summary:
        "Permettre de créer, valider et prévisualiser les cinq types d'exercices, avec indices, feedback et solution.",
      acceptance: [
        "Les cinq types sont créables.",
        "La validation bloque les exercices incohérents.",
        "Les indices, feedbacks et solutions sont éditables.",
        "Un challenge peut être réutilisé dans plusieurs cours.",
      ],
    },
    tasks: [
      {
        title: "Studio exercices : shell, sélection de type et validation commune",
        labels: ["type:feature", "area:studio", "priority:p0"],
        summary:
          "Créer le formulaire commun, le sélecteur de type, la validation et la prévisualisation.",
        acceptance: [
          "Le type est choisi avant le formulaire spécifique.",
          "Les champs communs sont validés.",
          "La prévisualisation est accessible.",
          "Les erreurs sont affichées par champ.",
        ],
        tests: ["Création", "Validation", "Prévisualisation"],
      },
      {
        title: "Studio exercices : builders quiz et predict",
        labels: ["type:feature", "area:studio", "priority:p1"],
        summary:
          "Créer les formulaires d'édition des options, réponses correctes et explications pour quiz et predict.",
        acceptance: [
          "Les options peuvent être ajoutées et réordonnées.",
          "La bonne réponse est explicitement marquée.",
          "Le feedback par option est éditable.",
          "La validation empêche une réponse ambiguë.",
        ],
        tests: ["Quiz", "Predict", "Validation"],
      },
      {
        title: "Studio exercices : builders Parsons et fill",
        labels: ["type:feature", "area:studio", "priority:p1"],
        summary:
          "Créer les formulaires des lignes Parsons, distracteurs et trous avec réponses acceptées.",
        acceptance: [
          "Les lignes Parsons peuvent être éditées et ordonnées.",
          "Les distracteurs sont optionnels.",
          "Les réponses acceptées sont explicites.",
          "La normalisation est configurable.",
        ],
        tests: ["Parsons", "Fill", "Normalisation"],
      },
      {
        title: "Studio exercices : builder debug",
        labels: ["type:feature", "area:studio", "priority:p1"],
        summary:
          "Créer le formulaire du type debug avec code, ligne fautive, corrections et explication.",
        acceptance: [
          "Le code buggé est éditable.",
          "La correction correcte est marquée.",
          "L'explication est obligatoire.",
          "La validation vérifie la cohérence.",
        ],
        tests: ["Debug", "Validation"],
      },
      {
        title: "Studio exercices : indices, feedback, solution et licence",
        labels: ["type:feature", "area:studio", "priority:p1"],
        summary:
          "Ajouter l'édition des indices progressifs, feedbacks, solution et attribution de licence.",
        acceptance: [
          "Les indices sont ordonnés et limités.",
          "Le feedback correct et incorrect est obligatoire.",
          "La solution est éditable.",
          "La licence CC BY-SA et l'attribution sont affichées.",
        ],
        tests: ["Indices", "Feedback", "Licence"],
      },
      {
        title: "Studio exercices : réutilisation multi-cours, attribution et tests",
        labels: ["type:feature", "area:studio", "priority:p2"],
        summary:
          "Permettre de réutiliser un challenge dans plusieurs cours et couvrir la validation des cinq types.",
        acceptance: [
          "Un challenge peut être référencé dans plusieurs cours.",
          "L'auteur d'origine est affiché.",
          "La mise à jour d'un challenge ne modifie pas les versions épinglées.",
          "Les tests couvrent les cinq builders.",
        ],
        tests: ["Réutilisation", "Attribution", "Tests des builders"],
      },
    ],
  },
  {
    title: "M5 — Modération et administration",
    description: "Signalements, masquage, rôles, audit et quotas.",
    epic: {
      title: "EPIC M5 — Modération et administration",
      labels: ["type:epic", "area:moderation", "priority:p1"],
      summary:
        "Protéger le catalogue et les apprenants avec des signalements, des actions admin tracées et des quotas.",
      acceptance: [
        "Un contenu peut être signalé.",
        "Un admin peut masquer ou dépublier avec un motif.",
        "Les actions sont journalisées.",
        "La revue du premier contenu fonctionne.",
      ],
    },
    tasks: [
      {
        title: "Implémenter les signalements contenu, utilisateur et image",
        labels: ["type:feature", "area:moderation", "priority:p0"],
        summary:
          "Créer le formulaire de signalement, les motifs, le stockage et l'interface de suivi.",
        acceptance: [
          "Un utilisateur authentifié peut signaler.",
          "Les motifs sont structurés.",
          "Un signalement ne peut pas être spammé.",
          "L'auteur du signalement reste privé.",
        ],
        tests: ["Signalement", "Rate limit", "Confidentialité"],
      },
      {
        title: "Implémenter le masquage, la dépublication et la suspension",
        labels: ["type:feature", "area:moderation", "priority:p0"],
        summary:
          "Ajouter les actions admin de masquage, dépublication et suspension avec motif et effet immédiat.",
        acceptance: [
          "Un contenu masqué n'est plus accessible publiquement.",
          "Un utilisateur suspendu ne peut plus se connecter.",
          "Le motif est enregistré.",
          "Les tentatives existantes ne sont pas supprimées.",
        ],
        tests: ["Masquage", "Suspension", "Accès public"],
      },
      {
        title: "Admin : gestion des utilisateurs, rôles, créateurs vérifiés et audit",
        labels: ["type:feature", "area:admin", "priority:p1"],
        summary:
          "Créer l'interface admin des utilisateurs, rôles, créateurs vérifiés et journal d'audit.",
        acceptance: [
          "Un admin peut changer un rôle.",
          "Un créateur approuvé devient vérifié.",
          "Les actions sont dans audit_log.",
          "L'interface est protégée côté serveur.",
        ],
        tests: ["Rôles", "Vérification créateur", "Audit"],
      },
      {
        title: "Ajouter les quotas et rate limits de publication",
        labels: ["type:security", "area:infra", "priority:p1"],
        summary:
          "Limiter la création et la publication de contenus, les signalements et les uploads.",
        acceptance: [
          "Les limites sont configurables.",
          "Les dépassements renvoient une erreur claire.",
          "Les limites sont appliquées côté serveur.",
          "Les compteurs sont nettoyés périodiquement.",
        ],
        tests: ["Dépassement", "Nettoyage", "Erreur"],
      },
      {
        title: "Tester le parcours de modération et la revue du premier contenu",
        labels: ["type:test", "area:moderation", "priority:p1"],
        summary:
          "Couvrir le premier contenu en revue, l'approbation, le signalement, le masquage et l'audit.",
        acceptance: [
          "Le premier contenu ne peut pas publier sans revue.",
          "Après approbation, le créateur est vérifié.",
          "Le signalement mène à un masquage tracé.",
          "Le parcours passe en E2E.",
        ],
        tests: ["E2E modération", "Revue", "Audit"],
      },
    ],
  },
  {
    title: "M6 — Conformité et qualité",
    description: "RGPD, WCAG, E2E, performance, revue sécurité et passage en public.",
    epic: {
      title: "EPIC M6 — Conformité et qualité",
      labels: ["type:epic", "area:privacy", "priority:p1"],
      summary:
        "Rendre le produit lançable publiquement : droits des personnes, accessibilité, tests, performance et sécurité.",
      acceptance: [
        "L'export et la suppression de compte fonctionnent.",
        "Les pages légales sont publiées.",
        "L'accessibilité est vérifiée.",
        "Le dépôt peut passer en public de façon sûre.",
      ],
    },
    tasks: [
      {
        title: "Implémenter l'export JSON et la suppression de compte",
        labels: ["type:feature", "area:privacy", "priority:p0"],
        summary:
          "Permettre à un utilisateur d'exporter ses données et de supprimer son compte avec les conséquences documentées.",
        acceptance: [
          "L'export contient les données personnelles et la progression.",
          "La suppression est confirmée explicitement.",
          "Les sessions sont révoquées.",
          "Les données sont supprimées ou anonymisées selon la politique.",
        ],
        tests: ["Export", "Suppression", "Révocation"],
      },
      {
        title: "Rédiger les pages légales et la politique de conservation",
        labels: ["type:docs", "area:privacy", "priority:p1", "good first issue"],
        summary:
          "Rédiger la politique de confidentialité, les CGU, la politique de modération et la conservation des données.",
        acceptance: [
          "Les pages sont accessibles publiquement.",
          "Elles décrivent les données collectées et les droits.",
          "La conservation des logs et tentatives est documentée.",
          "Les licences sont rappelées.",
        ],
        tests: ["Revue de contenu", "Liens accessibles"],
      },
      {
        title: "Auditer et corriger l'accessibilité WCAG 2.2 AA",
        labels: ["type:chore", "area:ui", "priority:p1"],
        summary:
          "Passer axe-core sur les pages principales et corriger les problèmes clavier, contraste, labels et focus.",
        acceptance: [
          "Aucune erreur critique ou sérieuse axe.",
          "Les parcours sont utilisables au clavier.",
          "Les contrastes sont conformes.",
          "Les résultats de l'audit sont documentés.",
        ],
        tests: ["axe-core", "Navigation clavier", "Contrastes"],
      },
      {
        title: "Ajouter les E2E Playwright des parcours critiques",
        labels: ["type:test", "area:infra", "priority:p1"],
        summary: "Couvrir connexion, catalogue, leçon, exercice, studio, modération et compte.",
        acceptance: [
          "Les parcours critiques sont couverts.",
          "Les tests utilisent des sélecteurs accessibles.",
          "Les tests sont stables et reproductibles.",
          "Ils tournent sur la preview.",
        ],
        tests: ["pnpm test:e2e"],
      },
      {
        title: "Mettre en place le cache ISR, la revalidation et la recherche PostgreSQL",
        labels: ["type:feature", "area:catalog", "priority:p2"],
        summary:
          "Mettre en cache les pages publiques, invalider à la publication et finaliser la recherche plein texte.",
        acceptance: [
          "Les pages publiques sont mises en cache.",
          "La publication invalide les bons tags.",
          "La recherche utilise un index PostgreSQL.",
          "Les pages privées restent dynamiques.",
        ],
        tests: ["Revalidation", "Recherche", "Cache"],
      },
      {
        title: "Revue sécurité, sauvegarde/restauration, déploiement et passage en public",
        labels: ["type:security", "area:infra", "priority:p0"],
        summary:
          "Exécuter la revue de sécurité, tester la sauvegarde/restauration, documenter le déploiement et préparer le passage en public.",
        acceptance: [
          "gitleaks ne trouve aucun secret dans l'historique.",
          "La sauvegarde et la restauration sont testées.",
          "La procédure de rollback est documentée.",
          "Protection de branche, CodeQL et secret scanning sont activés.",
        ],
        tests: ["gitleaks", "Restauration", "Smoke tests"],
      },
    ],
  },
  {
    title: "M7 — Extensions et contrats",
    description: "Contrat runner, guides d'extension et ADRs.",
    epic: {
      title: "EPIC M7 — Extensions et contrats",
      labels: ["type:epic", "area:runner", "priority:p2"],
      summary:
        "Préparer l'ajout futur de runtimes et de types d'exercices sans construire l'exécution en v1.",
      acceptance: [
        "Le contrat runner est versionné et documenté.",
        "Les guides d'extension sont publiés.",
        "Les ADRs couvrent les décisions structurantes.",
      ],
    },
    tasks: [
      {
        title: "Définir le contrat runner v1, OpenAPI et adaptateur stub",
        labels: ["type:feature", "area:runner", "priority:p1"],
        summary:
          "Définir le protocole versionné entre la plateforme et un futur runner, avec un adaptateur stub inactif.",
        acceptance: [
          "Le contrat déclare availability, pairing, runtimes, execute, cancel et status.",
          "La spec est versionnée.",
          "Le stub échoue explicitement quand l'exécution n'est pas disponible.",
          "Aucun code n'est exécuté en v1.",
        ],
        tests: ["Validation du contrat", "Stub indisponible"],
      },
      {
        title: "Documenter l'ajout d'un type d'exercice et d'un langage/runtime",
        labels: ["type:docs", "area:content", "priority:p2", "good first issue"],
        summary:
          "Écrire les procédures complètes d'ajout d'un type d'exercice et d'un langage/runtime.",
        acceptance: [
          "La procédure de type couvre schéma, évaluateur, UI et tests.",
          "La procédure de langage couvre registre, coloration et adaptateur.",
          "Les documents sont liés depuis AGENTS.md.",
        ],
        tests: ["Relecture", "Liens"],
      },
      {
        title: "Rédiger les ADRs manquants et mettre à jour la documentation",
        labels: ["type:docs", "area:infra", "priority:p2", "good first issue"],
        summary:
          "Compléter les ADRs sur le rendu BlockNote, les uploads, le rate limiting et le passage en public.",
        acceptance: [
          "Chaque décision structurante a un ADR.",
          "Les ADRs sont indexés.",
          "Les alternatives et conséquences sont documentées.",
        ],
        tests: ["Relecture", "Cohérence des liens"],
      },
    ],
  },
];

function runGh(args, options = {}) {
  return execFileSync("gh", args, {
    encoding: "utf8",
    stdio: options.stdio ?? ["ignore", "pipe", "pipe"],
    ...options,
  }).trim();
}

function ensureRepo() {
  try {
    runGh(["repo", "view", FULL_REPO, "--json", "name"]);
  } catch {
    throw new Error(`Le dépôt ${FULL_REPO} est introuvable. Créez-le avant de lancer ce script.`);
  }
}

function ensureLabels() {
  for (const [name, color, description] of labels) {
    runGh(["label", "create", name, "--color", color, "--description", description, "--force"]);
    console.log(`label: ${name}`);
  }
}

function getMilestones() {
  const output = runGh([
    "api",
    `repos/${FULL_REPO}/milestones?state=all&per_page=100`,
    "--jq",
    ".",
  ]);

  return JSON.parse(output);
}

function ensureMilestone(title, description, existing) {
  const found = existing.find((milestone) => milestone.title === title);

  if (found) {
    console.log(`milestone: ${title} (#${found.number})`);
    return found.number;
  }

  const output = runGh([
    "api",
    `repos/${FULL_REPO}/milestones`,
    "-f",
    `title=${title}`,
    "-f",
    `description=${description}`,
    "--jq",
    ".number",
  ]);

  const number = Number(output);
  console.log(`milestone: ${title} (#${number})`);
  return number;
}

function getIssues() {
  const output = runGh([
    "issue",
    "list",
    "--repo",
    FULL_REPO,
    "--state",
    "all",
    "--limit",
    "500",
    "--json",
    "number,title",
  ]);

  return JSON.parse(output);
}

function buildBody({
  summary,
  acceptance,
  tests = [],
  depends = [],
  epicNumber,
  milestoneTitle,
  taskLinks = [],
}) {
  const sections = [
    "## Contexte",
    summary,
    "## Critères d'acceptation",
    acceptance.map((item) => `- [ ] ${item}`).join("\n"),
  ];

  if (tests.length > 0) {
    sections.push("## Tests", tests.map((item) => `- [ ] ${item}`).join("\n"));
  }

  if (depends.length > 0) {
    sections.push("## Dépendances", depends.map((item) => `- ${item}`).join("\n"));
  }

  if (epicNumber) {
    sections.push("## Epic", `#${epicNumber}`);
  }

  if (taskLinks.length > 0) {
    sections.push("## Tâches", taskLinks.map((item) => `- [ ] ${item}`).join("\n"));
  }

  sections.push(
    "## Références",
    [`- Milestone : ${milestoneTitle}`, "- `AGENTS.md`", "- `docs/roadmap.md`"].join("\n"),
  );

  return sections.join("\n\n");
}

function createIssue({ title, body, labels: issueLabels, milestone }, tempDir) {
  const file = path.join(tempDir, `${title.replace(/[^a-z0-9]+/gi, "-").slice(0, 80)}.md`);
  writeFileSync(file, body, "utf8");

  const args = [
    "issue",
    "create",
    "--repo",
    FULL_REPO,
    "--title",
    title,
    "--body-file",
    file,
    "--milestone",
    milestone,
  ];

  for (const label of issueLabels) {
    args.push("--label", label);
  }

  const output = runGh(args);
  const match = output.match(/\/issues\/(\d+)/);

  if (!match) {
    throw new Error(`Impossible de lire le numéro de l'issue créée : ${output}`);
  }

  return Number(match[1]);
}

function main() {
  ensureRepo();
  ensureLabels();

  const existingMilestones = getMilestones();
  const milestoneNumbers = new Map();

  for (const milestone of milestones) {
    milestoneNumbers.set(
      milestone.title,
      ensureMilestone(milestone.title, milestone.description, existingMilestones),
    );
  }

  const existingIssues = getIssues();
  const issueByTitle = new Map(existingIssues.map((issue) => [issue.title, issue.number]));
  const tempDir = mkdtempSync(path.join(tmpdir(), "tmc-github-"));

  try {
    for (const milestone of milestones) {
      const milestoneNumber = milestoneNumbers.get(milestone.title);
      const epicExistingNumber = issueByTitle.get(milestone.epic.title);

      let epicNumber = epicExistingNumber;

      if (!epicNumber) {
        const body = buildBody({
          ...milestone.epic,
          milestoneTitle: milestone.title,
        });
        epicNumber = createIssue(
          {
            title: milestone.epic.title,
            body,
            labels: milestone.epic.labels,
            milestone: milestone.title,
          },
          tempDir,
        );
        issueByTitle.set(milestone.epic.title, epicNumber);
        console.log(`issue: ${milestone.epic.title} (#${epicNumber})`);
      } else {
        console.log(`issue: ${milestone.epic.title} (#${epicNumber}) déjà présente`);
      }

      const taskLinks = [];

      for (const task of milestone.tasks) {
        const existingNumber = issueByTitle.get(task.title);

        if (existingNumber) {
          console.log(`issue: ${task.title} (#${existingNumber}) déjà présente`);
          taskLinks.push(`#${existingNumber} ${task.title}`);
          continue;
        }

        const body = buildBody({
          ...task,
          epicNumber,
          milestoneTitle: milestone.title,
        });

        const number = createIssue(
          {
            title: task.title,
            body,
            labels: task.labels,
            milestone: milestone.title,
          },
          tempDir,
        );

        issueByTitle.set(task.title, number);
        taskLinks.push(`#${number} ${task.title}`);
        console.log(`issue: ${task.title} (#${number})`);
      }

      const epicBody = buildBody({
        ...milestone.epic,
        milestoneTitle: milestone.title,
        taskLinks,
      });

      const file = path.join(tempDir, `epic-${milestoneNumber}.md`);
      writeFileSync(file, epicBody, "utf8");

      runGh(["issue", "edit", String(epicNumber), "--repo", FULL_REPO, "--body-file", file]);
    }
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }

  console.log("Synchronisation terminée.");
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
