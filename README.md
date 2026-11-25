# bookrate

Social Reading Platform — Supabase-first foundation. Tagline: **Read. Rate. Connect.**

## Status

Monorepo, skema database, dan web app sudah berjalan. Web menyediakan shell dengan
autentikasi Supabase dan halaman manajemen buku yang membaca/menulis lewat Prisma Client
dalam transaksi berkonteks identitas (RLS).

Yang sudah ada:

- `apps/web` — Next.js, 9 route: `/`, `/login`, `/books`, `/books/new`, `/books/[id]`,
  `/books/[id]/edit`, `/books/categories`, `/books/goals`, `/books/quotes`
- `packages/db` — skema Prisma + migrasi
- `db/scripts/` — file SQL ter-commit (RLS, policies, grants, triggers, functions)

Yang belum ada:

- `apps/mobile` — masih kosong (hanya `.gitkeep`); Expo menyusul di fase setelah MVP
- Fitur MVP lainnya (search, rating/review, follow, feed, notifikasi) — lihat `docs/ROADMAP.md`

`docs/ROADMAP.md` adalah sumber kebenaran untuk urutan task dan quality gate.

## Stack

- Supabase (hosted PostgreSQL, Auth, Storage, RLS as the security boundary)
- Prisma ORM (7.x) — Prisma Client (server-side only) + Prisma Migrate; committed SQL
  (`db/scripts/`) stays in charge of RLS, policies, grants, triggers, functions, views,
  and other PostgreSQL-specific objects (ADR 0002)
- Next.js 16 (web, Vercel); Expo (mobile) deferred to the post-MVP phase — mobile talks to
  Supabase directly and never uses Prisma Client
- Bun + Turborepo, TypeScript, Biome

## Repository Layout

- `apps/web` — Next.js web app (App Router)
- `apps/mobile` — reserved for the Expo app; not scaffolded yet
- `packages/db` — Prisma schema, migrations, and the server-side client wrapper
- `packages/config` — shared TypeScript config
- `db/scripts/` — committed SQL for RLS and other PostgreSQL-specific objects
- `docs/` — PRD, roadmap, architecture, Superpowers specs/plans
- `apps/web/tests/` — Bun tests

## Commands

- `bun install`
- `bun run dev` — start the web app
- `bun run build`
- `bun run test` — Bun tests (includes a full `next build`, so it takes a few minutes)
- `bun run typecheck`
- `bun run lint`
- `bun run format`

## Environment

Use `.env.example` as the reference template. Copy it to `apps/web/.env.local` and fill in
real values:

- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — client-safe; read by
  the web app
- `DATABASE_URL` — server-only connection string used by `packages/db`; never expose it to
  a client

Never commit real values. Per-app env files (`apps/web/.env.local`, `apps/mobile/.env`) are
gitignored. Server-only secrets are never exposed to clients.

`NEXT_PUBLIC_*` variables must be read with a **static** reference
(`process.env.NEXT_PUBLIC_SUPABASE_URL`), never `process.env[key]`. Next.js only inlines
static references into the browser bundle; a dynamic lookup reads from the empty
`process.env` polyfill at runtime and fails in the browser. This is enforced by
`apps/web/tests/env-access.test.ts`.

## Security

RLS policies, least privilege, parameterized database access, input validation, session
handling, and rate limiting remain application responsibilities. Server-side database
access runs through Prisma Client with a per-transaction user identity context
(`SET LOCAL ROLE` + JWT claims, ADR 0002) — never with a superuser, `service_role`, or
`BYPASSRLS` connection. No user data is exposed
to publishable-key clients before default-deny RLS policies and negative authorization
tests exist.
