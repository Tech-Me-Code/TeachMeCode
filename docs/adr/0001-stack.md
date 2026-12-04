# ADR 0001 — Stack Next.js + PostgreSQL + Vercel/Neon

- Statut : accepté
- Date : 2026-12-04

## Contexte

Le projet doit être gratuit, open source, maintenable par une petite équipe, sécurisé et peu coûteux. La v1 n'exécute pas de code. Le brief laisse la stack ouverte.

## Décision

- Next.js 16 App Router, React 19, TypeScript strict.
- Tailwind CSS 4 + shadcn/ui + BlockNote `@blocknote/shadcn`.
- PostgreSQL (Neon) + Drizzle ORM.
- Better Auth avec OAuth GitHub/Google.
- Vercel pour l'hébergement.
- Cloudflare R2 pour les médias.
- Vitest, Playwright, axe-core, GitHub Actions.

## Alternatives

| Alternative             | Avantage                           | Inconvénient                                                                 |
| ----------------------- | ---------------------------------- | ---------------------------------------------------------------------------- |
| Cloudflare Workers + D1 | coût quasi nul, edge               | SQLite/D1, Next.js via OpenNext plus complexe, migration PostgreSQL coûteuse |
| SvelteKit               | plus léger                         | écosystème plus petit, moins de retours                                      |
| Java/Spring Boot        | cohérence avec le langage enseigné | deux langages, empreinte opérationnelle plus lourde                          |
| Python/FastAPI          | rapide à développer                | deux langages, typage moins homogène                                         |

## Conséquences

- Un seul langage de bout en bout.
- PostgreSQL portable vers un VPS.
- Vercel Hobby est non commercial : prévoir Vercel Pro ou un VPS si le projet évolue.
- Éviter les API spécifiques Vercel pour conserver la portabilité.
