# Changelog

Toutes les modifications notables de ce projet seront documentées ici.

Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/)
et le projet adhère au [Semantic Versioning](https://semver.org/lang/fr/).

## [Unreleased]

### Added

- Initialisation du dépôt TeachMeCode.
- `AGENTS.md` et skills projet pour les agents.
- Documentation d'architecture, de contenu, de sécurité et roadmap.
- Templates GitHub, labels, milestones et backlog initial.
- Squelette Next.js 16, TypeScript strict, Tailwind CSS 4.
- Configuration Drizzle, Vitest, Playwright, Prettier.
- PostgreSQL local via Docker Compose, client `pg` + Drizzle.
- Schéma Better Auth (core, plugin admin, champs applicatifs) et migration initiale.
- CI avec service PostgreSQL, vérification des migrations et seed.
- Better Auth OAuth GitHub/Google, session serveur, pages connexion et tableau de bord.
- Proxy Next.js pour la redirection optimiste des routes protégées.
- Rôles `user`, `moderator`, `admin`, permissions explicites et bootstrap via `ADMIN_EMAILS`.
- Pages protégées `/studio` et `/admin`.
- CSP hybride (publique statique / privée à nonce) et en-têtes de sécurité HTTP.

### Removed

- Script de bootstrap GitHub `scripts/github/sync.mjs`, devenu inutile : GitHub est la source de vérité pour les labels, milestones et issues.
