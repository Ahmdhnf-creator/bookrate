# Notification Center Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (user "langsung").

**Goal:** Gabungkan notifikasi + aktivitas teman dalam dropdown ikon bell di navbar; hapus section Aktivitas Teman dari homepage.

**Architecture:** Komponen server `NotificationCenter` mengambil dua query raw SQL (notifications milik user + activities self/following) via `withUserContext`; navbar merender ikon bell + badge unread + `<details>` dropdown; homepage tak lagi merender `ActivityFeed`.

**Tech Stack:** Next.js 16, React 19, SVG inline, Tailwind v4 kalem, bun test, Prisma `$queryRawUnsafe`.

**Spec:** `docs/superpowers/specs/2026-12-01-notification-center-design.md`

## Global Constraints
- Tabel di luar Prisma schema → `$queryRawUnsafe` dalam withUserContext (RLS), bukan `tx.notifications`.
- Tanpa dep baru; tanpa backend/DB/schema/Supabase change; tanpa dummy/fake link.
- Ikon SVG inline `IconNotifikasi` dengan aria-label; pola `icons.tsx`.
- Navbar brand `readora`; CSS-only `<details>/<summary>`.
- `lint/typecheck/test/build` hijau; `git checkout -- apps/web/next-env.d.ts`.
- Test source-scan RED→GREEN.

## Review Focus
1. Hanya data user sendiri (notifications) + self/following (activities); parameterized `$1`.
2. Badge unread = `read=false`; failsafe 0.
3. Bell di kanan navbar, Profil tak ada badge lagi, logout tetap.
4. Link nyata (`/books/...`, `/users/...`); empty state; tanpa halaman baru.
5. Section Aktivitas Teman hilang dari homepage tanpa merusak urutan section lain.

## Task 1: IconNotifikasi + NotificationCenter
Files: Modify `apps/web/src/components/icons.tsx`; Create `apps/web/src/components/notification-center.tsx`; Test `apps/web/tests/notification-center.test.ts`.
- [ ] RED: test `IconNotifikasi` (svg, aria-label) + `NotificationCenter` (exports; `$queryRawUnsafe`×2; `public.notifications`; `public.activities`; `follows`; `read = false`; `order by created_at desc`; `limit 10`; `/books/`; `/users/`; empty state; no BookRate).
- [ ] GREEN implement; verify; commit.

## Task 2: Navbar bell + dropdown + Profil badge removal
Files: Modify `apps/web/src/components/navbar.tsx`; Test `apps/web/tests/notification-center.test.ts` (tambah).
- [ ] RED: test navbar contains `IconNotifikasi`, `<NotificationCenter`, `<details`, unread badge on bell (`{unread > 0 ?`), `Profil>` (tanpa unread), `read = false`.
- [ ] GREEN implement; verify; commit.

## Task 3: Remove ActivityFeed from homepage
Files: Modify `apps/web/app/page.tsx`, `apps/web/tests/homepage-assembly.test.ts`, `apps/web/tests/activity-feed.test.ts`; Test keduanya.
- [ ] RED: test page **no** `<ActivityFeed`, **no** `src/components/activity-feed`; urutan Hero→Most Popular→Last Evaluated→BumiSeries→Persuasive→Koleksi→Footer.
- [ ] GREEN hapus import + render; update test; verify full; commit.

**Self-review:** spec tertutup; types konsisten; review focus → test; proportion OK.
