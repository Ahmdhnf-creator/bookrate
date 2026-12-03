# Aktivitas sosial + badge notifikasi — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (Native dipilih user "langsung").

**Goal:** Tampilkan feed aktivitas self+following di homepage + badge notifikasi belum dibaca di navbar.

**Architecture:** Server components; raw SQL via `$queryRawUnsafe` dalam `withUserContext` (tabel di luar Prisma schema); tidak ada perubahan DB/backend.

**Tech Stack:** Next.js 16, React 19, Tailwind v4 kalem, bun test, Prisma `$queryRawUnsafe`.

**Spec:** `docs/superpowers/specs/2026-11-30-activity-feed-design.md`

## Global Constraints
- No backend/DB/schema/Supabase change; no dummy; no new dep; no fake links.
- `$queryRawUnsafe`, **bukan** `tx.activities`/`tx.notifications`.
- RLS `activities` SELECT authenticated; `notifications` SELECT.
- Navbar brand `readora`; kalem tokens; no image input (visual diverifikasi user).
- `git checkout -- apps/web/next-env.d.ts`; lint/typecheck/test/build apps-web green.

## Review Focus
1. Raw SQL **parameterized** (`$1`) — no interpolation claims.
2. Feed hanya self+following (tidak semua orang).
3. Tidak login → aman (session gate, tanpa query).
4. Badge hanya `read=false`; failsafe 0 saat error.
5. Link nyata (`/books/...`, `/users/...`) + state kosong.

## Task 1: ActivityFeed
Files: Create `apps/web/src/components/activity-feed.tsx`; Modify `apps/web/app/page.tsx`; Test `apps/web/tests/activity-feed.test.ts`.
- [ ] Step 1: failing test — exports `ActivityFeed`; `$queryRawUnsafe`; `withUserContext`; `getUserClaims`; `follows`; `order by`; `limit 10`; map `activity_type`; link `/books/` & `/users/`; `page.tsx` renders `<ActivityFeed`.
- [ ] Step 2: run test, expect FAIL.
- [ ] Step 3: implement server component + insert di `page.tsx` setelah Recommend sebelum Persuasive.
- [ ] Step 4: test + lint/typecheck/test/build PASS.
- [ ] Step 5: commit.

## Task 2: Badge notifikasi navbar
Files: Modify `apps/web/src/components/navbar.tsx`; Test `apps/web/tests/activity-feed.test.ts` (tambah test).
- [ ] Step 1: failing test — navbar contains `notifications`, `read = false`, `unread`, badge `Profil (`.
- [ ] Step 2: expect FAIL.
- [ ] Step 3: implement count query + badge with `.catch(() => 0)`.
- [ ] Step 4: test + lint/typecheck/test/build PASS.
- [ ] Step 5: commit.

**Self-review:** spec tertutup; types konsisten; 5 review focus → test; proportion OK.
