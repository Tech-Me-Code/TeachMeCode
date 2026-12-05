# Roadmap — TeachMeCode v1

Le suivi opérationnel vit dans les **milestones et issues GitHub** :
<https://github.com/Tech-Me-Code/TeachMeCode/milestones>

## M0 — Socle technique

**Objectif** : application déployable, authentifiée, connectée à PostgreSQL, avec CI et socle de sécurité.

- [x] Dépôt, Next.js, TypeScript strict, Tailwind, shadcn.
- [x] PostgreSQL/Neon, Drizzle, migrations.
- [x] Better Auth, OAuth GitHub/Google, liaison de comptes.
- [x] Rôles, plugin admin, bootstrap admin.
- [x] Design system, layout, navigation.
- [x] CSP, en-têtes de sécurité.
- [x] CI, Dependabot, documentation, licences.

**Sortie** : connexion fonctionnelle, rôles, migrations, CI verte.

## M1 — Contenu et catalogue

**Objectif** : catalogue public et cours Java seedé.

- [x] Schémas Zod du cours et des exercices.
- [x] Tables de contenu versionné.
- [x] Seed des 2 modules de démonstration.
- [x] Registre des langages et capacités.
- [x] Catalogue, recherche, filtres.
- [x] Page cours et rendu des leçons BlockNote.
- [x] Route média protégée ; upload Vercel Blob prévu avec le studio (M3).
- [x] Vérification Java en CI.
- [x] Fondation i18n `next-intl` et textes de l’interface migrés.

**Sortie** : un visiteur parcourt un cours et lit une leçon ; Java est affiché comme non exécutable.

## M2 — Apprentissage et exercices

**Objectif** : parcours complet jouable.

- [x] Contrat du moteur d'exercices.
- [x] Quiz, predict, Parsons, fill, debug.
- [x] Tentatives, feedback, indices, solution.
- [x] Inscription, progression, reprise.
- [x] XP, niveaux, anti-farming.
- [x] Dashboard apprenant.
- [x] Tests des évaluateurs et réévaluation serveur.

**Sortie** : un apprenant termine une leçon, reçoit du feedback, gagne de l'XP et retrouve sa progression.

## M3 — Studio cours

**Objectif** : créer un cours depuis l'interface.

- [ ] Liste et création de cours.
- [ ] BlockNote et blocs personnalisés.
- [x] Arborescence modules/leçons.
- [x] Sélecteur et référence d'exercices.
- [ ] Upload d'images Vercel Blob et route média.
- [ ] Aperçu apprenant et validation.
- [ ] Brouillon, publication, version suivante et progression conservée.
- [ ] E2E de création.

**Sortie** : un créateur vérifié compose, prévisualise et publie un cours ; les autres créent des brouillons.

## M4 — Studio exercices

**Objectif** : créer les cinq types d'exercices.

- [ ] Shell de builder et validation commune.
- [ ] Quiz + predict.
- [ ] Parsons + fill.
- [ ] Debug.
- [ ] Indices, feedback, solution, licence.
- [ ] Réutilisation multi-cours et attribution.
- [ ] Tests de validation et prévisualisation.

**Sortie** : les cinq types sont créables, validés, prévisualisables et jouables.

## M5 — Modération et administration

**Objectif** : protéger la communauté et le catalogue.

- [ ] Signalements contenu/utilisateur/image.
- [ ] Masquage, dépublication, suspension.
- [ ] Gestion utilisateurs, rôles, créateurs vérifiés.
- [ ] File de revue du premier contenu et vérification du créateur.
- [ ] Journal d'audit.
- [ ] Quotas et rate limits.
- [ ] E2E de modération.

**Sortie** : un signalement mène à un masquage tracé ; le premier contenu est approuvé.

## M6 — Conformité et qualité

**Objectif** : lancer publiquement dans de bonnes conditions.

- [ ] Export JSON et suppression de compte.
- [ ] Pages légales et politique de conservation.
- [ ] Audit WCAG 2.2 AA.
- [ ] E2E des parcours critiques.
- [ ] Cache ISR, revalidation, recherche PostgreSQL.
- [ ] Revue sécurité, sauvegarde/restauration.
- [x] Passage en public : protection de branche, CodeQL, secret scanning, Dependabot et Actions épinglées.
- [ ] Documentation de déploiement et rollback.

**Sortie** : parcours critique stable, accessibilité vérifiée, dépôt public et sécurisé.

## M7 — Extensions et contrats

**Objectif** : préparer la suite sans la construire.

- [ ] Contrat runner v1, OpenAPI, adaptateur stub.
- [ ] Guide d'ajout d'un type d'exercice.
- [ ] Guide d'ajout d'un langage/runtime.
- [ ] ADRs.

**Sortie** : les contrats et procédures sont documentés et testés.

## Contenu Java v1

- Module 0 — Découvrir un programme Java (4 leçons).
- Module 1 — Variables et expressions (4 leçons).
- Boss challenge de synthèse.
- 20 exercices : 5 quiz, 4 predict, 4 Parsons, 4 fill, 3 debug.

## Après la v1

- Plus de modules Java.
- Commentaires, avis et revue de code communautaire.
- Exécution Java via runner serveur sandboxé ou Local Runner.
- Autres langages et registre étendu.
- Compétences, révisions espacées, streaks.
- Email transactionnel et notifications.
