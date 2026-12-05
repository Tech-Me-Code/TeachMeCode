# Brief produit et fonctionnel — Plateforme communautaire d’apprentissage du développement

> **Document de cadrage destiné à un agent IA de conception et de développement.**  
> Ce document décrit la vision, les besoins, les fonctionnalités et les contraintes du produit. Il ne prescrit pas la stack technique. Les langages, frameworks, bases de données, services d’hébergement et outils d’exécution cités sont uniquement des pistes à évaluer, pas des décisions acquises.

---

## 1. Résumé du projet

Créer une plateforme web gratuite et open source permettant d’apprendre le développement informatique en pratiquant réellement le code, avec une expérience ludique inspirée des applications d’apprentissage par parcours (ex. Duolingo), des plateformes de challenges (ex. Codewars) et des plateformes de cours interactifs (ex. Exercism, Stepik, freeCodeCamp).

La plateforme doit permettre :

1. Aux apprenants de suivre des parcours, découvrir des notions, résoudre des exercices et construire de petits projets.
2. À tout utilisateur autorisé de créer et publier ses propres cours, leçons, modules et challenges directement depuis la plateforme.
3. À la communauté de partager, réutiliser, noter, commenter et améliorer les contenus pédagogiques.
4. D’apprendre avec du **vrai code**, du pseudocode, de la lecture de code, du débogage et des projets pratiques — pas uniquement avec des QCM.
5. De prendre en charge à terme un grand nombre de langages et de technologies, sans rendre l’exécution de chacun dépendante d’un serveur coûteux.
6. De fonctionner sans dépendance à des API d’IA payantes ou à des appels de modèles génératifs.
7. De proposer un **Local Runner facultatif** installé sur l’ordinateur de l’apprenant pour exécuter/compiler localement les langages et projets qui ne peuvent pas raisonnablement fonctionner dans le navigateur.

### Proposition de positionnement

**Une plateforme communautaire et gamifiée pour apprendre le développement en pratiquant réellement le code.**

Idée directrice : **Learn. Code. Build. Share.**

- **Learn** : comprendre des notions grâce à de courtes leçons et des exemples.
- **Code** : manipuler, écrire, exécuter, corriger et analyser du code.
- **Build** : réaliser des mini-projets et des challenges de synthèse.
- **Share** : créer des cours, publier des challenges et aider les autres apprenants.

---

## 2. Vision, principes et contraintes fondamentales

### 2.1 Vision produit

La plateforme ne doit pas être un simple catalogue de vidéos ou de cours suivis de quiz. L’apprentissage doit être interactif et centré sur l’activité de l’apprenant : observer du code, prédire son résultat, l’exécuter, l’expliquer, le modifier, le déboguer, puis produire une solution de manière autonome.

Le contenu doit être extensible par la communauté. Un cours officiel ne doit pas être le seul moyen d’apprendre : les créateurs doivent pouvoir développer leurs propres parcours et challenges, et les apprenants doivent pouvoir composer des parcours à partir de contenus réutilisables.

### 2.2 Principes non négociables

- **Gratuité** : le produit doit être utilisable gratuitement. Pas de fonctionnalités pédagogiques essentielles réservées à un abonnement payant.
- **Open source** : le code de la plateforme doit être publié sous une licence open source choisie explicitement. Les contenus pédagogiques doivent avoir une politique de licence distincte et claire.
- **IA non obligatoire** : aucune fonction centrale ne doit nécessiter un modèle génératif ou un appel API payant.
- **Budget d’infrastructure minimal** : privilégier les traitements côté navigateur et les ressources statiques mises en cache. Ne pas exécuter systématiquement le code sur le serveur de la plateforme.
- **Création intégrée** : les cours et challenges doivent pouvoir être créés depuis l’interface de la plateforme, sans obliger les créateurs à utiliser GitHub, JSON brut ou un outil externe.
- **Progressivité pédagogique** : les exercices doivent pouvoir évoluer d’une activité guidée vers une activité autonome.
- **Modularité** : les types d’exercices et les runtimes doivent être extensibles sans réécrire le cœur de l’application.
- **Sécurité** : tout code fourni par un utilisateur ou par un contenu communautaire doit être considéré comme non fiable.
- **Accessibilité et ergonomie** : l’apprentissage doit rester compréhensible pour des débutants, avec des interfaces et des explications adaptées.
- **Pas de promesse artificielle** : ne jamais présenter un langage comme « exécutable » si la plateforme ne dispose que de coloration syntaxique ou d’exercices statiques pour ce langage.

### 2.3 Contraintes déjà exprimées

| Sujet | Orientation retenue |
|---|---|
| Hébergement | Une plateforme officielle centralisée, accessible à tous via le web |
| Public | Débutants, autodidactes, apprenants intermédiaires et contributeurs |
| Langages | Ambition de prendre en charge un grand nombre de langages, progressivement |
| Création communautaire | Création des cours et challenges directement dans la plateforme |
| Infrastructure | Coût aussi faible que possible, en particulier pour l’exécution de code |
| IA | Aucun coût de tokens pour les parcours essentiels ; l’IA ne doit pas être une dépendance |
| Runner local | Installation facultative sur le poste de l’utilisateur pour exécuter localement certains codes |
| Modèle économique | Projet 100 % gratuit pour les utilisateurs et open source |

---

## 3. Publics et rôles utilisateurs

### 3.1 Visiteur non connecté

Peut :
- consulter la présentation de la plateforme ;
- parcourir les cours et challenges publics ;
- consulter les profils publics et les classements publics, si activés ;
- voir les technologies, niveaux et prérequis d’un contenu ;
- accéder à la documentation d’installation du Local Runner.

Doit être invité à créer un compte pour sauvegarder sa progression, publier du contenu ou participer à certaines interactions communautaires.

### 3.2 Apprenant

Peut :
- créer et gérer son profil ;
- suivre des parcours et cours ;
- réaliser des leçons et challenges ;
- utiliser l’éditeur de code intégré ;
- utiliser l’exécution dans le navigateur lorsqu’elle est disponible ;
- connecter un Local Runner s’il le souhaite ;
- sauvegarder sa progression et ses brouillons ;
- consulter son historique de tentatives et ses compétences ;
- ajouter des cours à ses favoris ou à sa bibliothèque ;
- noter ou signaler un contenu ;
- commenter ou demander de l’aide si la fonctionnalité est activée ;
- créer ses propres contenus selon les règles de publication.

### 3.3 Créateur de contenu

Tout utilisateur doit pouvoir devenir créateur, sans devoir obtenir un statut d’enseignant professionnel.

Peut :
- créer des cours, parcours, modules, leçons et challenges ;
- organiser les contenus ;
- définir des prérequis, objectifs et niveaux ;
- créer plusieurs types d’exercices ;
- fournir du code de départ, des tests, des indices et des solutions ;
- tester les exercices dans une prévisualisation ;
- publier, dépublier et mettre à jour ses contenus ;
- consulter les statistiques d’utilisation et les retours ;
- gérer les versions publiées ;
- réutiliser ses propres challenges dans plusieurs cours.

### 3.4 Contributeur / mentor communautaire

Peut, selon les permissions accordées :
- commenter les solutions ;
- suggérer des corrections ;
- proposer une amélioration à un cours ;
- aider des apprenants ;
- participer à la revue de contenus ;
- gagner une réputation de contributeur.

### 3.5 Modérateur

Peut :
- traiter les signalements ;
- masquer ou dépublier un contenu ;
- avertir ou suspendre un utilisateur selon une politique claire ;
- examiner l’historique de modération ;
- traiter les abus, spams, contenus malveillants ou plagiats ;
- protéger les apprenants et la qualité du catalogue.

### 3.6 Administrateur

Peut :
- gérer les utilisateurs, rôles et permissions ;
- gérer les catégories, technologies et référentiels de compétences ;
- gérer les contenus officiels ;
- configurer les règles de gamification ;
- gérer les signalements et paramètres globaux ;
- consulter les métriques techniques et produit ;
- gérer la disponibilité des runtimes et des types d’exercices ;
- afficher les coûts, quotas et limites d’infrastructure.

---

## 4. Expérience apprenant

### 4.1 Inscription et profil

Fonctionnalités attendues :
- inscription et connexion ;
- récupération et changement de mot de passe, ou mécanisme équivalent ;
- profil avec pseudonyme, avatar et courte présentation facultative ;
- préférences de langue de l’interface ;
- préférences d’accessibilité et d’éditeur ;
- choix du niveau ou parcours de démarrage ;
- possibilité de garder un profil privé ou de rendre certaines informations publiques ;
- export et suppression du compte et des données personnelles conformément aux obligations applicables.

Ne pas demander d’informations personnelles non nécessaires.

### 4.2 Tableau de bord

Le tableau de bord doit présenter :
- reprendre le dernier cours ou challenge ;
- progression globale ;
- parcours en cours ;
- objectifs ou quêtes du jour/semaine ;
- activité récente ;
- compétences travaillées et compétences à revoir ;
- recommandations de contenu fondées sur la progression, sans IA obligatoire ;
- challenges communautaires en cours ;
- état du Local Runner (non installé, déconnecté, connecté, runtimes disponibles), sans bloquer l’utilisation du site.

### 4.3 Catalogue de cours et recherche

Le catalogue doit permettre de rechercher et filtrer les contenus selon :
- langage ou technologie ;
- catégorie (frontend, backend, algorithmique, bases de données, outils, etc.) ;
- niveau ;
- durée estimée ;
- format (cours, parcours, challenge isolé, projet) ;
- prérequis ;
- langue du contenu ;
- popularité, nouveauté et qualité/validation communautaire.

Une fiche de cours doit afficher :
- titre et description ;
- auteur(s) ;
- technologies ;
- niveau et prérequis ;
- objectifs pédagogiques ;
- structure des modules ;
- durée indicative ;
- nombre d’apprenants ou statistiques publiques choisies ;
- note et avis ;
- version publiée ;
- statut de validation/modération ;
- bouton pour commencer ou reprendre.

### 4.4 Parcours et progression

Un parcours est une suite structurée de cours, modules, leçons et challenges. Il peut être officiel, communautaire ou personnalisé par un utilisateur.

Fonctionnalités :
- afficher une progression visuelle ;
- afficher les éléments terminés, en cours et à découvrir ;
- définir des prérequis ou conditions de déverrouillage ;
- permettre de reprendre au dernier point atteint ;
- permettre de refaire une leçon ou un challenge ;
- suivre les compétences plutôt que seulement le nombre d’exercices terminés ;
- proposer des révisions ciblées ;
- éviter de bloquer excessivement l’apprenant : les prérequis doivent pouvoir être informatifs ou stricts selon le choix du créateur.

### 4.5 Structure d’une leçon

Une leçon peut contenir :
- texte explicatif en Markdown ;
- exemples de code ;
- blocs de pseudocode ;
- images ou schémas ;
- démonstration ou aperçu interactif ;
- avertissements et notes ;
- liens vers les ressources ;
- un ou plusieurs exercices intégrés ;
- un résumé et des objectifs à retenir.

Les explications doivent être courtes, lisibles et découpées. La plateforme ne doit pas imposer un long texte avant toute pratique.

### 4.6 Types de challenges

Le moteur doit être extensible et permettre d’ajouter des types de challenges sans reconstruire tous les cours.

Types envisagés :

1. **Quiz / QCM** : question à choix unique ou multiple, réponse courte, vrai/faux.
2. **Predict** : lire du code et prédire sa sortie, la valeur d’une variable ou le comportement d’une fonction.
3. **Run / Observe** : exécuter un exemple et observer le résultat.
4. **Parsons / Reorder** : réorganiser des lignes ou blocs de code.
5. **Fill in the blanks** : compléter des éléments manquants dans un code.
6. **Debug** : identifier et corriger une erreur.
7. **Modify** : modifier un programme existant pour ajouter ou changer un comportement.
8. **Code** : écrire un programme à partir d’une consigne et d’un éditeur.
9. **Pseudocode** : écrire, compléter ou organiser un algorithme sans exiger un runtime précis.
10. **Code review** : lire une solution, identifier des problèmes ou proposer des améliorations.
11. **SQL query** : écrire une requête et observer le résultat sur une base d’exercice.
12. **Web project** : réaliser une page ou une interface HTML/CSS/JavaScript avec aperçu.
13. **Mini-project** : réaliser une tâche comportant plusieurs étapes et plusieurs critères de réussite.
14. **Boss challenge** : challenge de synthèse mobilisant plusieurs compétences d’un module ou parcours.

Chaque type doit définir son propre rendu, son mode d’évaluation et ses possibilités de feedback. Tous les exercices ne nécessitent pas l’exécution d’un programme.

### 4.7 Éditeur de code apprenant

Fonctionnalités souhaitées :
- coloration syntaxique ;
- numéros de lignes ;
- indentation et formatage selon les possibilités ;
- affichage du code de départ ;
- plusieurs fichiers pour les exercices qui le nécessitent ;
- console de sortie ;
- affichage stdout/stderr et erreurs ;
- boutons Exécuter, Vérifier, Réinitialiser et éventuellement Indice ;
- tests visibles ou non selon le mode d’évaluation ;
- aperçu HTML/CSS/DOM pour les projets web ;
- sauvegarde locale automatique des brouillons ;
- restauration du code initial ;
- raccourcis clavier ;
- thème clair/sombre et taille de police réglable ;
- gestion de l’exécution longue ou bloquée ;
- affichage clair du mode d’exécution utilisé : navigateur, WebAssembly ou Local Runner.

L’éditeur ne doit pas être un IDE généraliste complet au départ. Il doit être suffisant pour réaliser les activités pédagogiques.

### 4.8 Feedback pédagogique

La correction doit fonctionner sans IA.

Le moteur doit pouvoir renvoyer plusieurs niveaux de feedback :
- syntaxe invalide ;
- code qui ne s’exécute pas ;
- test(s) échoué(s) ;
- cas particulier non traité ;
- réponse partiellement correcte ;
- solution validée ;
- conseils de lisibilité ou de qualité si ces contrôles sont disponibles.

Le feedback doit être précis, utile et progressif. Il ne doit pas seulement dire « faux » ou « bonne réponse ».

Exemple de progression d’indices :
1. indice général sur le concept ;
2. indice sur la partie du code à examiner ;
3. indice plus direct ;
4. explication complète ou solution, selon le choix pédagogique du créateur.

Le créateur doit pouvoir rédiger des feedbacks associés à des conditions ou à des erreurs identifiées.

### 4.9 Historique et reprise

L’apprenant doit pouvoir consulter :
- les challenges réalisés ;
- ses réponses ou soumissions, selon la politique de conservation ;
- le résultat de chaque tentative ;
- les tests réussis/échoués ;
- les indices utilisés ;
- les solutions consultées ;
- les dates et temps indicatifs ;
- les compétences démontrées.

La sauvegarde doit être raisonnable : ne pas envoyer chaque frappe au serveur. Les brouillons sont gardés localement, et les événements importants sont synchronisés.

---

## 5. Pédagogie et système de compétences

### 5.1 Progression guidée

La plateforme doit encourager une progression allant du guidage vers l’autonomie. Une séquence pédagogique typique peut suivre :

1. **Observer** : lire un exemple de code complet.
2. **Prédire** : anticiper le résultat ou le comportement.
3. **Exécuter** : vérifier sa prédiction.
4. **Investiguer** : comprendre les étapes et les variables.
5. **Modifier** : adapter un code existant.
6. **Compléter** : remplir les parties manquantes.
7. **Créer** : écrire une solution de manière autonome.
8. **Réinvestir** : utiliser la compétence dans un mini-projet.

Cette approche s’inspire notamment de PRIMM (Predict, Run, Investigate, Modify, Make), des Parsons Problems et des exemples progressivement incomplets. Ces références sont des inspirations pédagogiques, pas des fonctionnalités à implémenter littéralement dans tous les cas.

### 5.2 Graphe de compétences

Prévoir un référentiel de compétences indépendant des cours.

Exemple :
- JavaScript
  - variables et types ;
  - opérateurs ;
  - conditions ;
  - boucles ;
  - fonctions ;
  - tableaux ;
  - objets ;
  - DOM ;
  - événements ;
  - asynchronisme ;
  - modules ;
  - tests.

Un challenge peut contribuer à une ou plusieurs compétences. Un cours peut référencer les compétences travaillées.

La plateforme doit pouvoir afficher :
- compétences découvertes ;
- compétences en cours d’acquisition ;
- compétences maîtrisées selon un seuil défini ;
- compétences à réviser ;
- dernières preuves de maîtrise.

La maîtrise ne doit pas être calculée uniquement à partir du nombre de tentatives ou de l’XP. Elle doit prendre en compte la réussite sur différents exercices et, si possible, la répétition dans le temps.

### 5.3 Révisions et répétition espacée

Prévoir un système de révision qui peut :
- sélectionner des compétences précédemment travaillées ;
- proposer un exercice différent sur une compétence fragile ;
- reprogrammer une révision après un délai ;
- éviter de faire refaire toujours exactement le même exercice ;
- rester compréhensible et configurable.

Le système initial peut être basé sur des règles simples et explicites. Aucun modèle d’IA n’est requis.

---

## 6. Gamification

La gamification doit encourager la régularité et la maîtrise réelle, sans réduire l’apprentissage à l’accumulation de points.

### 6.1 XP et niveaux

- attribuer des XP pour des activités pédagogiques significatives ;
- distinguer réussite, effort, progression et contribution ;
- définir des niveaux et des seuils de progression ;
- limiter les abus et les répétitions artificielles ;
- ne pas permettre de gagner davantage uniquement en répétant indéfiniment le même exercice facile.

Les niveaux doivent représenter une progression globale ou des jalons, tandis que les compétences représentent la maîtrise d’un sujet.

### 6.2 Streaks et objectifs

- série de jours d’apprentissage ;
- objectifs journaliers ou hebdomadaires configurables ;
- quêtes thématiques ;
- encouragements à reprendre sans sanction excessive après une interruption ;
- possibilité de désactiver certaines mécaniques de rappel.

### 6.3 Succès et collections

Exemples :
- première fonction écrite ;
- premier bug corrigé ;
- premier challenge créé ;
- premier cours publié ;
- première revue de code utile ;
- premier projet terminé ;
- maîtrise d’un ensemble de compétences.

### 6.4 Boss challenges

À la fin d’un module ou d’un parcours, proposer un challenge de synthèse qui mobilise plusieurs compétences. Exemple : construire une petite To-do List avec HTML, CSS et JavaScript, valider un formulaire ou réaliser une requête SQL complète.

### 6.5 Challenges communautaires

- challenge du jour ou de la semaine ;
- thème commun ;
- plusieurs niveaux de difficulté ;
- soumission de solutions ;
- possibilité de consulter différentes approches ;
- participation collective et commentaires.

### 6.6 Classements

Prévoir éventuellement des classements hebdomadaires ou thématiques, mais ne pas en faire le cœur de l’expérience. Ils doivent éviter de récompenser exclusivement la vitesse ou le volume de clics. L’utilisateur doit pouvoir masquer sa participation publique.

---

## 7. Création de contenu communautaire

La création intégrée est une fonctionnalité centrale du produit, pas une fonction secondaire.

### 7.1 Course Builder

L’éditeur de cours doit permettre :
- créer un cours ;
- saisir titre, description, langue, niveau, catégories et technologies ;
- définir les objectifs pédagogiques ;
- préciser les prérequis ;
- ajouter et ordonner des modules ;
- ajouter des leçons ;
- intégrer des challenges réutilisables ;
- ajouter des ressources externes ;
- définir une durée indicative ;
- enregistrer automatiquement les brouillons ;
- prévisualiser le rendu comme un apprenant ;
- gérer les versions ;
- publier, dépublier ou archiver le cours.

### 7.2 Challenge Builder

Il doit être possible de créer un challenge indépendamment d’un cours, puis de l’utiliser dans plusieurs cours.

Champs et paramètres possibles :
- titre ;
- description et consignes ;
- type d’exercice ;
- langage ou technologie ;
- niveau de difficulté ;
- compétences associées ;
- prérequis ;
- durée indicative ;
- code de départ et fichiers ;
- configuration de l’éditeur ;
- moteur ou mode d’exécution requis ;
- tests et critères de réussite ;
- feedbacks associés aux erreurs ;
- indices progressifs ;
- solution de référence ;
- licence de réutilisation ;
- version et historique des modifications.

### 7.3 Tests et prévisualisation du contenu

Avant publication, le créateur doit pouvoir :
- exécuter ou simuler le challenge ;
- vérifier que les tests fonctionnent ;
- contrôler que la solution de référence passe les tests ;
- vérifier les indices et feedbacks ;
- vérifier les fichiers et dépendances ;
- voir le rendu apprenant ;
- recevoir des erreurs de validation compréhensibles.

Un challenge incomplet ou dont la solution de référence échoue ne devrait pas être publié comme contenu vérifié. Une publication non vérifiée peut éventuellement être autorisée avec un statut explicite.

### 7.4 Contenus réutilisables

- un challenge peut être référencé depuis plusieurs cours ;
- la réutilisation doit conserver l’attribution à l’auteur d’origine ;
- les conditions de licence doivent être visibles ;
- les mises à jour d’un challenge ne doivent pas modifier silencieusement les anciennes tentatives ;
- chaque publication doit avoir une version immuable ;
- un cours doit préciser s’il suit automatiquement les mises à jour ou s’il épingle une version.

### 7.5 Workflow de publication

États possibles :
- brouillon ;
- prêt à tester ;
- en validation automatique ;
- publié non vérifié ;
- publié vérifié ;
- signalé ;
- masqué / dépublié ;
- archivé.

La validation automatique porte au minimum sur : schéma du contenu, champs obligatoires, taille, références, types permis, cohérence des fichiers et vérification des tests lorsque c’est possible.

### 7.6 Qualité communautaire

Prévoir :
- notation et avis ;
- commentaires ;
- signalement ;
- suggestions d’amélioration ;
- statut de contenu vérifié ;
- réputation des créateurs ;
- historique de modération ;
- mécanismes contre le spam et les abus ;
- éventuellement un processus de revue communautaire.

Ne pas confondre popularité et qualité pédagogique. Les critères de qualité doivent être explicités.

---

## 8. Architecture multilangage et registre des runtimes

### 8.1 Objectif

La plateforme doit pouvoir accueillir de nombreux langages sans coder une intégration spécifique dans chaque écran ou chaque type d’exercice.

Le système doit distinguer plusieurs capacités :
- coloration syntaxique ;
- édition ;
- exécution ;
- compilation ;
- débogage ;
- gestion de plusieurs fichiers ;
- entrée standard (stdin) ;
- tests automatisés ;
- aperçu visuel ;
- gestion de dépendances.

La simple prise en charge de la coloration syntaxique ne signifie pas que le langage est exécutable.

### 8.2 Language Registry

Prévoir un registre central de langages/runtimes contenant, au minimum :
- identifiant stable ;
- nom et icône éventuelle ;
- extension(s) de fichier ;
- mode de coloration ;
- mode d’exécution disponible ;
- runtime et version ;
- capacités prises en charge ;
- statut : expérimental, stable, déprécié, indisponible ;
- taille indicative du téléchargement si applicable ;
- contraintes connues ;
- documentation associée.

Le registre doit être extensible et versionné.

### 8.3 Modes d’exécution

Le moteur doit prévoir plusieurs modes interchangeables :

1. **Static** : exercice non exécutable, par exemple lecture, prédiction, réorganisation ou pseudocode.
2. **Native browser** : HTML, CSS et JavaScript exécutés dans des environnements contrôlés du navigateur.
3. **WebAssembly** : runtime compilé en WASM et exécuté localement dans le navigateur.
4. **Local Runner** : exécution sur l’ordinateur de l’apprenant, avec un runtime local.
5. **Server runner** : exécution isolée sur un service serveur, uniquement si nécessaire et si le budget le permet.

Chaque challenge doit déclarer les capacités nécessaires. Le moteur sélectionne un mode compatible et explique clairement si un runtime ou une installation manque.

### 8.4 Langages envisagés

La cible à long terme peut couvrir notamment :
- HTML et CSS ;
- JavaScript et TypeScript ;
- Python ;
- SQL ;
- PHP ;
- Ruby ;
- Lua ;
- C et C++ ;
- Rust ;
- Go ;
- Java ;
- C# ;
- Kotlin ;
- Swift ;
- Dart ;
- autres langages selon la demande et les runtimes disponibles.

Cette liste est une ambition et non une exigence de livraison initiale. La plateforme doit afficher précisément le niveau de support de chaque langage.

---

## 9. Local Runner facultatif

### 9.1 Objectif

Proposer un petit programme compagnon installé sur le poste de l’apprenant, qui permet à la plateforme web de demander l’exécution ou la compilation du code sur la machine de l’utilisateur.

Le Local Runner doit :
- être facultatif ;
- être open source ;
- être indépendant de la plateforme web ;
- ne pas nécessiter de compte payant ;
- fonctionner sur les principaux systèmes d’exploitation ciblés ;
- permettre l’ajout de runtimes à la demande ;
- réutiliser les outils déjà installés lorsque c’est possible ;
- déclarer précisément ses capacités ;
- ne pas transmettre automatiquement le code source à un serveur tiers.

### 9.2 Parcours utilisateur

1. L’apprenant ouvre un challenge nécessitant un runtime local.
2. La plateforme détecte ou propose de connecter le Local Runner.
3. Si aucun runner n’est connecté, l’apprenant peut continuer avec un mode alternatif si disponible.
4. Le runner est installé et lancé par l’utilisateur.
5. L’utilisateur effectue un appairage explicite avec la plateforme.
6. Le runner communique les langages et capacités disponibles.
7. L’utilisateur exécute son challenge.
8. Le code est envoyé au runner local ; il est exécuté/compilé sur la machine.
9. Le résultat est renvoyé à l’interface web.
10. L’utilisateur peut arrêter une exécution et gérer les runtimes installés.

### 9.3 Fonctionnalités du runner

- démarrage/arrêt ;
- statut de connexion ;
- appairage et révocation ;
- inventaire des runtimes disponibles ;
- installation ou téléchargement de runtimes compatibles, si cette fonction est retenue ;
- détection de compilateurs déjà installés ;
- exécution de programmes ;
- compilation ;
- gestion de plusieurs fichiers ;
- stdin, stdout et stderr ;
- statut et code de sortie ;
- durée d’exécution ;
- limites de temps et de mémoire ;
- annulation d’une exécution ;
- nettoyage des dossiers temporaires ;
- logs de diagnostic non sensibles ;
- mise à jour du runner et des runtimes ;
- paramètres et permissions visibles par l’utilisateur.

### 9.4 Interface entre la plateforme et le runner

Le contrat doit être indépendant de la technologie choisie. Une API locale ou un protocole local sécurisé peut exposer des opérations telles que :
- vérifier la disponibilité ;
- appairer/désappairer ;
- lister les runtimes ;
- lire les capacités ;
- créer une exécution ;
- récupérer les résultats ;
- annuler une exécution ;
- récupérer l’état d’un environnement.

Les demandes d’exécution doivent comporter un identifiant de challenge/tentative, un runtime, les fichiers nécessaires, les entrées et les limites demandées. Le runner doit appliquer ses propres limites de sécurité : il ne doit pas faire confiance aux limites envoyées par la page web.

### 9.5 Sécurité du Local Runner — exigence critique

Tout code de challenge doit être considéré comme non fiable, même si le contenu est publié sur la plateforme.

Le runner ne doit jamais exécuter du code communautaire avec un accès illimité aux fichiers, secrets, processus, réseau ou ressources de l’utilisateur.

Principes requis :
- écoute locale uniquement par défaut ;
- pas d’exposition publique ou LAN par défaut ;
- appairage explicite et secret temporaire ;
- contrôle strict des origines et protection contre les requêtes provenant de sites tiers ;
- protection contre les attaques de type DNS rebinding et accès non autorisé aux services localhost ;
- permissions minimales ;
- répertoire de travail temporaire dédié ;
- aucune lecture des dossiers personnels par défaut ;
- aucun accès aux clés SSH, cookies, tokens ou variables d’environnement sensibles ;
- accès réseau désactivé par défaut ;
- limites CPU, mémoire, durée, taille de sortie, processus et stockage temporaire ;
- arrêt forcé possible ;
- nettoyage des fichiers après exécution ;
- téléchargement des runtimes depuis des sources de confiance et vérification cryptographique ;
- pas d’exécution automatique à l’ouverture d’un cours ;
- confirmation utilisateur pour toute permission élargie ;
- distinction visible entre exécution sandboxée et exécution avec permissions élargies.

Un simple sous-processus lancé sans confinement n’est pas considéré comme une sandbox. Évaluer les mécanismes adaptés à chaque système : WebAssembly/WASI, conteneurs rootless, sandbox système ou autre approche documentée. Ne pas promettre une sécurité identique sur Windows, macOS et Linux sans vérification.

### 9.6 Permissions avancées

Pour des projets plus proches du développement réel, l’utilisateur peut éventuellement autoriser explicitement :
- l’accès à un dossier de travail choisi ;
- l’utilisation d’outils locaux ;
- l’installation de dépendances ;
- l’accès réseau ;
- l’ouverture d’un projet dans un IDE externe.

Ces permissions ne doivent jamais être activées implicitement par un challenge communautaire. Elles sont distinctes du mode d’exécution sandboxé.

---

## 10. Communauté et collaboration

Fonctionnalités souhaitées, à prioriser après le cœur pédagogique :
- profils publics ;
- bibliothèque de cours favoris ;
- avis et notation ;
- commentaires sous les cours et challenges ;
- discussions ou demandes d’aide ;
- partage de solutions si l’auteur l’autorise ;
- comparaison de plusieurs solutions ;
- revue de code entre apprenants ;
- suggestions de corrections aux créateurs ;
- défis collectifs ;
- réputation de contributeur ;
- badges de création et de contribution ;
- signalement et modération.

### 10.1 Code Review communautaire

Un apprenant peut soumettre une solution et recevoir des retours d’autres membres. Les retours peuvent porter sur :
- correction ;
- lisibilité ;
- structure ;
- maintenabilité ;
- bonnes pratiques ;
- accessibilité ou performance selon le contexte.

La revue de code doit rester pédagogique et respectueuse. Elle ne doit pas imposer un classement unique entre les solutions qui sont toutes valides.

### 10.2 Code Battle / challenges compétitifs

Fonctionnalité facultative à envisager plus tard : deux utilisateurs reçoivent le même défi.

Éviter que seule la vitesse soit récompensée. La correction, la qualité de la solution et la compréhension doivent être valorisées. Les scores compétitifs ne doivent pas être considérés comme des preuves de maîtrise si les tests peuvent être inspectés ou falsifiés côté client.

---

## 11. IA : politique produit

L’objectif est de minimiser les coûts de tokens et de ne pas faire dépendre la plateforme de fournisseurs d’IA.

### 11.1 Fonctions qui doivent fonctionner sans IA

- création de cours ;
- création de challenges ;
- exécution du code ;
- correction des exercices ;
- tests automatiques ;
- feedback ;
- indices ;
- progression ;
- recommandations simples ;
- recherche et filtres ;
- révisions ;
- modération de base ;
- statistiques.

Ces fonctions doivent être réalisées par des règles déterministes, des tests, des contenus rédigés par les créateurs et des algorithmes classiques.

### 11.2 Extensions éventuelles

Une assistance IA pourra être étudiée ultérieurement, mais uniquement comme fonction facultative et désactivée par défaut. Exemples : aide à la rédaction d’une consigne ou proposition d’indices pour un créateur.

Modèles envisageables :
- modèle local installé par l’utilisateur ;
- clé API personnelle, si une fonction externe est proposée ;
- serveur IA communautaire explicitement financé et limité.

Aucune clé API ou aucun coût d’IA ne doit être nécessaire pour suivre les cours ou créer manuellement un challenge.

---

## 12. Performance, coûts et sobriété d’infrastructure

### 12.1 Principes d’économie

- servir le frontend et les contenus publics comme assets statiques lorsque possible ;
- mettre les cours publiés en cache ;
- éviter les appels API pour chaque interaction dans l’éditeur ;
- exécuter les exercices dans le navigateur ou sur le Local Runner quand cela convient ;
- ne pas sauvegarder chaque frappe ;
- conserver les brouillons localement ;
- synchroniser par lots les événements importants ;
- limiter la quantité de données conservées pour chaque tentative ;
- compresser et limiter les uploads ;
- éviter l’hébergement vidéo au départ ;
- limiter les logs et métriques coûteux ;
- éviter les connexions temps réel permanentes si elles ne sont pas indispensables ;
- mettre en place des quotas et protections contre les abus.

### 12.2 Politique de sauvegarde

- brouillon de code : stockage local en priorité ;
- progression : synchronisation au moment d’une validation ou d’un événement significatif ;
- cours communautaire : brouillon puis publication versionnée ;
- contenu officiel : possibilité de le versionner avec le dépôt source ;
- soumissions : conserver uniquement ce qui est utile au suivi et à l’apprentissage, avec une politique de rétention claire.

### 12.3 Limites et transparence

Le projet vise un coût initial très faible, pas une garantie irréaliste de coût nul à toute échelle. Les quotas gratuits des fournisseurs peuvent changer et une instance populaire peut dépasser les limites. La plateforme doit être conçue pour pouvoir changer de fournisseur ou être auto-hébergée sans réécriture complète du produit.

Prévoir :
- suivi de la consommation ;
- alertes de quotas ;
- limites d’utilisation ;
- mode dégradé si un service est indisponible ;
- export des données ;
- documentation de déploiement.

---

## 13. Sécurité, confidentialité et modération

Exigences transversales :
- authentification robuste ;
- permissions côté serveur ;
- validation des entrées ;
- protection contre XSS, CSRF, injection SQL et abus d’API ;
- nettoyage ou assainissement des contenus Markdown/HTML ;
- isolation des previews HTML ;
- isolation de tout code exécuté ;
- limites contre le déni de service ;
- rate limiting ;
- journalisation des actions administratives ;
- stockage minimal des données personnelles ;
- suppression et export des données ;
- politique de conservation ;
- mécanisme de signalement ;
- gestion des contenus interdits ou dangereux.

### 13.1 Code et contenus communautaires

- ne jamais exécuter du code soumis au serveur applicatif principal ;
- ne jamais considérer les tests client comme secrets ou inviolables ;
- ne jamais stocker de secrets dans les runtimes d’exercice ;
- ne pas autoriser par défaut le réseau dans les environnements d’exécution ;
- ne pas rendre la preview HTML directement sur l’origine de l’application ;
- contrôler les ressources externes et les fichiers uploadés ;
- limiter les tailles de documents, codes, sorties et archives.

### 13.2 Résultats et scores

Les résultats calculés côté navigateur sont utiles pour l’apprentissage, mais peuvent être falsifiés par l’utilisateur. Ils conviennent à la progression personnelle et aux exercices sans enjeu de certification. Toute certification, classement à enjeu ou validation nécessitant une confiance élevée doit utiliser une vérification serveur ou un autre mécanisme vérifiable.

---

## 14. Contenus officiels et contenus communautaires

Deux sources de contenus sont prévues.

### 14.1 Contenus officiels

- parcours d’introduction maintenus par le projet ;
- cours de référence ;
- challenges de démonstration ;
- modèles de cours et exemples de bonnes pratiques ;
- contenus versionnés avec le code source si pertinent.

### 14.2 Contenus communautaires

- créés dans l’application ;
- stockés et publiés par la plateforme ;
- modifiables par leurs auteurs ;
- versionnés ;
- réutilisables en fonction de leur licence ;
- soumis à validation technique et modération.

### 14.3 Licences

Choisir une licence open source pour le code de la plateforme et une licence de contenu distincte. Pistes à examiner : MIT ou AGPL pour le logiciel ; CC BY ou CC BY-SA pour les contenus pédagogiques. Le choix final doit être explicite, cohérent avec les objectifs de réutilisation et validé avant les premières contributions externes.

---

## 15. Administration et pilotage

Back-office à prévoir :
- gestion des utilisateurs ;
- gestion des rôles et droits ;
- gestion des cours et challenges ;
- gestion des contenus signalés ;
- gestion des technologies et runtimes ;
- gestion des catégories et compétences ;
- mise en avant des parcours ;
- gestion des challenges communautaires ;
- paramétrage de l’XP et des succès ;
- suivi des erreurs d’exécution et incidents ;
- suivi des quotas d’infrastructure ;
- statistiques d’usage globales, respectueuses de la vie privée.

Métriques produit envisageables :
- nombre d’apprenants actifs ;
- taux de démarrage et de complétion des cours ;
- taux de réussite par challenge ;
- nombre de tentatives ;
- taux d’utilisation des indices ;
- nombre de contenus créés et publiés ;
- taux de contenus signalés ;
- temps de réponse et erreurs techniques ;
- consommation de stockage et de requêtes.

Ne pas collecter de télémétrie détaillée ou de contenu de code sans nécessité et information claire de l’utilisateur.

---

## 16. Architecture technique : exigences, pas prescriptions

L’agent de développement est chargé de comparer les options et de choisir la stack finale. Les éléments ci-dessous sont des pistes à évaluer, non des choix imposés.

### 16.1 Pistes déjà évoquées

| Besoin | Pistes possibles | Statut |
|---|---|---|
| Frontend | React, Vite, Next.js ou autre | À choisir |
| Langage de développement | TypeScript ou autre | À choisir |
| Backend/serverless | Cloudflare Workers ou autre | À comparer |
| Base de données | Cloudflare D1, PostgreSQL, SQLite ou autre | À comparer |
| Stockage objet | Vercel Blob (retenu) | Intégré à Vercel, privé, inclus Hobby |
| Éditeur | CodeMirror, Monaco ou autre | À comparer |
| Authentification | Better Auth ou solution équivalente | À comparer |
| ORM / accès données | Drizzle, Prisma ou SQL direct | À choisir |
| Exécution web | Web Workers, iframe sandboxée | À concevoir et sécuriser |
| Exécution WASM | Pyodide, Wasmtime, autres runtimes WASM | À évaluer par langage |
| Runner local | Application native légère, éventuellement Rust/Tauri | À étudier |
| Exécution distante | Judge0 auto-hébergé ou autre runner | Option non prioritaire |
| CI/CD | GitHub Actions ou équivalent | À choisir |

### 16.2 Exigences d’architecture

- séparer les domaines fonctionnels ;
- séparer le contenu pédagogique de l’interface ;
- séparer le rendu d’un exercice de son évaluation ;
- séparer l’évaluation du feedback ;
- séparer la plateforme web du Local Runner ;
- utiliser des contrats versionnés entre le site et le runner ;
- définir un registre de langages et runtimes ;
- rendre les moteurs d’exécution interchangeables ;
- prévoir le versionnement des contenus ;
- permettre de remplacer le fournisseur d’hébergement ;
- fournir une stratégie de sauvegarde et de migration.

### 16.3 Pas de microservices prématurés

Pour le début, préférer une application modulaire et un nombre réduit de services. Les composants peuvent être séparés logiquement sans être déployés chacun dans une infrastructure indépendante.

---

## 17. Périmètre MVP proposé

Le MVP doit démontrer que l’expérience d’apprentissage, la correction et la création communautaire fonctionnent. Il ne doit pas chercher à couvrir immédiatement tous les langages ni toutes les fonctions sociales.

### 17.1 Périmètre apprenant MVP

- inscription et profil ;
- catalogue de cours ;
- un ou plusieurs parcours de démarrage ;
- modules et leçons ;
- progression sauvegardée ;
- éditeur de code ;
- exécution navigateur pour les cas compatibles ;
- aperçu HTML/CSS/JavaScript ;
- types d’exercices : quiz, predict, Parsons/reorder, fill-in, debug, code ;
- tests automatiques locaux ;
- feedback déterministe et indices ;
- XP et niveaux simples ;
- historique des challenges.

### 17.2 Périmètre créateur MVP

- création d’un cours ;
- création de modules et de leçons ;
- création d’un challenge indépendant ;
- ajout d’un challenge à un cours ;
- édition du code de départ ;
- définition de tests et critères de réussite ;
- rédaction d’indices et d’une solution ;
- prévisualisation ;
- validation de structure ;
- publication et dépublication ;
- édition en brouillon ;
- version publiée simple.

### 17.3 Périmètre communautaire MVP

- pages publiques de cours et challenges ;
- profil public facultatif ;
- notation ou avis simple ;
- signalement de contenu ;
- modération administrative minimale.

### 17.4 Ce qui peut attendre

- Local Runner complet multilangage ;
- exécution serveur multilangage ;
- compétitions temps réel ;
- marketplace ;
- monétisation des créateurs ;
- système avancé de mentorat ;
- génération de cours par IA ;
- assistant IA personnel ;
- IDE complet de type VS Code dans le navigateur ;
- collaboration synchrone en direct ;
- certifications à enjeu ;
- support garanti de dizaines de runtimes dès la première version.

Le Local Runner doit toutefois être pris en compte dans les contrats d’architecture dès le départ, même si son implémentation complète vient après le MVP.

---

## 18. Critères d’acceptation transversaux

Le produit peut être considéré comme fonctionnel sur son socle initial lorsque :

1. Un visiteur peut explorer les cours publics.
2. Un utilisateur peut créer un compte et se connecter.
3. Un apprenant peut commencer un parcours, réaliser une leçon et terminer un challenge.
4. Un challenge pris en charge peut s’exécuter et être corrigé sans API d’IA.
5. Un apprenant peut obtenir un feedback utile après une erreur.
6. La progression importante est sauvegardée et retrouvable après reconnexion.
7. Un utilisateur peut créer un cours depuis l’interface.
8. Il peut créer un challenge avec consigne, code de départ, tests, indices et solution.
9. Il peut prévisualiser et publier le contenu.
10. Un challenge peut être réutilisé dans plusieurs cours sans dupliquer sa définition.
11. Le système garde une version stable des contenus publiés.
12. Les contenus communautaires ne sont pas exécutés avec les privilèges du serveur principal.
13. Les brouillons de code ne sont pas envoyés au serveur à chaque frappe.
14. Le produit reste utilisable même lorsqu’aucune fonction d’IA n’est configurée.
15. Le système affiche explicitement les capacités d’exécution réellement disponibles pour chaque langage.

---

## 19. Questions que l’agent de développement doit résoudre

L’agent ne doit pas choisir une technologie uniquement parce qu’elle est connue ou à la mode. Il doit comparer les options en fonction du coût, de la sécurité, de la simplicité, de la maintenabilité et de la capacité à évoluer.

Avant de figer l’architecture, il doit notamment répondre à ces questions :

1. Quel hébergement centralisé offre le meilleur compromis coût, quotas, disponibilité et portabilité ?
2. Quelle base de données convient au modèle relationnel, au versionnement des contenus et au coût minimal ?
3. Quelle solution d’authentification est sécurisée et peu coûteuse à exploiter ?
4. Quel éditeur de code offre les fonctionnalités nécessaires sans alourdir excessivement le frontend ?
5. Quels langages peuvent réellement être exécutés dans le navigateur avec une expérience acceptable ?
6. Quels runtimes WASM sont suffisamment matures pour être intégrés ?
7. Quel protocole de communication entre navigateur et Local Runner fonctionne sur les navigateurs et systèmes ciblés ?
8. Quelles protections sont réellement disponibles sur Windows, macOS et Linux pour exécuter du code non fiable ?
9. Comment distribuer et mettre à jour le runner et ses runtimes en vérifiant l’intégrité des binaires ?
10. Comment versionner les cours, challenges, tests et solutions sans casser l’historique des apprenants ?
11. Comment mettre en cache les contenus publics et réduire le nombre de lectures/écritures ?
12. Quels mécanismes de modération et de prévention des abus sont nécessaires dès le lancement ?
13. Quelle licence logicielle et quelle licence de contenu servent le mieux le projet open source ?
14. Quelles métriques permettent de suivre la qualité pédagogique sans collecter trop de données personnelles ?

L’agent doit présenter les avantages, inconvénients, coûts éventuels, risques et limites des options retenues. Il doit distinguer les fonctionnalités réalisables dans le MVP des évolutions futures.

---

## 20. Consignes de travail pour l’agent IA de développement

Tu es chargé de transformer ce brief en un projet logiciel réel. Respecte les consignes suivantes :

1. **Ne commence pas par coder immédiatement.** Commence par analyser le besoin, identifier les inconnues, proposer une architecture fonctionnelle et technique, puis la justifier.
2. **Ne considère aucune stack comme imposée.** Les technologies citées dans ce document sont des pistes. Fais tes propres comparaisons et recommande une stack adaptée au budget et aux fonctionnalités.
3. **Priorise le coût total de fonctionnement**, et pas uniquement la facilité de développement. Évite les services payants récurrents et les appels IA inutiles.
4. **Ne fais pas de l’IA une dépendance.** Le cœur pédagogique doit être déterministe et fonctionner sans clé API.
5. **Conçois le multilangage de manière modulaire.** Prévois le registre des langages, les capacités et les adaptateurs de runtimes.
6. **Anticipe le Local Runner dès la conception**, mais ne développe pas nécessairement toutes ses capacités dans le MVP.
7. **Traite tout code fourni par les utilisateurs comme non fiable.** La sécurité d’exécution est prioritaire sur la facilité d’intégration.
8. **Ne promets pas un support d’exécution non implémenté.** Distingue clairement syntaxe, édition, exécution locale, WASM et exécution distante.
9. **Évite la sur-ingénierie.** Commence avec une architecture modulaire simple ; ne multiplie pas les microservices et services externes sans besoin réel.
10. **Fais des choix explicites et documentés.** Toute décision importante doit être accompagnée de son raisonnement et de ses compromis.
11. **Conçois d’abord les contrats et modèles de données.** Les interfaces entre le frontend, le moteur d’exercices, les runtimes et le runner doivent être versionnables.
12. **Prévois tests, validation et documentation** dès le départ.
13. **Ne publie jamais de secret dans le frontend ou dans un dépôt public.**
14. **Ne modifie pas silencieusement les contenus publiés.** Prévois des versions.
15. **Garde l’expérience débutant au centre.** Les fonctionnalités avancées ne doivent pas rendre l’interface intimidante.

### Livrables attendus de la phase de conception

Avant l’implémentation, produire :

- une synthèse des besoins ;
- une architecture fonctionnelle ;
- une comparaison argumentée des stacks possibles ;
- une proposition de stack retenue, avec alternatives et raisons ;
- un diagramme des composants ;
- un modèle de données initial ;
- les contrats du moteur d’exercices ;
- le modèle de contenu des cours et challenges ;
- une stratégie d’exécution et de sécurité ;
- une stratégie de Local Runner ;
- une estimation des coûts et limites des offres retenues ;
- un découpage du MVP en lots de développement ;
- les principaux risques et leurs mesures de réduction.

### Livrables attendus de l’implémentation

- dépôt structuré ;
- application exécutable localement ;
- instructions de développement et de déploiement ;
- migrations et données de démonstration ;
- parcours et challenges de démonstration ;
- tests automatisés ;
- documentation des contrats et formats de contenu ;
- documentation de sécurité ;
- procédure de publication d’un cours ;
- procédure de création d’un nouveau type d’exercice ;
- procédure d’ajout d’un nouveau langage/runtime.

---

## 21. Résumé final à garder en tête

Le projet est une plateforme d’apprentissage du développement, communautaire, gamifiée, gratuite et open source.

Sa valeur principale repose sur quatre piliers :

1. **Apprendre par la pratique** : du vrai code, des exercices variés, des projets et des feedbacks utiles.
2. **Créer et partager** : chaque membre peut construire des cours et challenges depuis la plateforme.
3. **Étendre les langages** : un système de runtimes modulaires permet de proposer progressivement de nombreux langages.
4. **Rester économiquement soutenable** : exécution côté navigateur ou sur le poste de l’apprenant dès que possible, backend léger, pas de dépendance à l’IA payante.

Le Local Runner est une extension importante : il permet aux utilisateurs qui le souhaitent d’utiliser leur propre machine pour compiler et exécuter des langages et projets plus complexes. Il doit rester facultatif, sécurisé, indépendant de la plateforme web et compatible avec une expérience d’apprentissage qui fonctionne aussi sans lui.

**Priorité absolue : construire un excellent moteur pédagogique et de création de contenu.** La gamification, le nombre de langages et les fonctions communautaires avancées viennent renforcer ce cœur, pas le remplacer.
