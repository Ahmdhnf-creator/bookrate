# Profile redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: executing-plans (Native, user pilih B).

**Goal:** Redesign `/account` dan `/users/[username]` sesuai HTML full-color, data/aksi tetap asli.

**Architecture:** Komponen profile bersama (header band, tabs, section, empty, footer) dipakai dua halaman; server component mengambil data via `withUserContext`; tab via `?section=` (Next16 await searchParams); publik filter PUBLIC.

**Tech Stack:** Next.js 16, Tailwind v4 token `home-*`, bun test, Prisma/raw SQL.

**Spec:** `docs/superpowers/specs/2026-12-01-profile-redesign-design.md`

## Global Constraints
- No DB/backend/schema/Supabase change; no new dep; no dummy data/lh3 images/href "#".
- Token `home-*` existing; Material Symbols via font link; BookCard w-full.
- `/account` 5 tab, `/users` 3 tab; section-only; sticky top-16 z-30.
- lint/typecheck/test/build hijau; `git checkout -- apps/web/next-env.d.ts`.

## Review Focus
1. Data próprio vs publik (PUBLIC filter only on /users).
2. Semua aksi (follow, edit, stat links) ke route nyata; tidak ada Preview Empty.
3. Komentar menampilkan judul buku (join reviews→books) & link nyata.
4. Layout token sesuai HTML (band, ribbon, kartu, tab ikon, empty, footer).
5. Tidak merusak home/nav/footer/buku; test lama di-update jujur.

## Task 1: Shared profile components
Files: Create `apps/web/src/components/profile-{header,tabs,section,empty,footer}.tsx`; Test `apps/web/tests/profile-components.test.ts`.
- [ ] RED: header band gradasi + ribbon + kartu identitas + 3 stat; tabs 5/3 ikon-only + `?section=`; section wrapper judul + subtitle + count badge; empty per section; footer sederhana; no Preview Empty.
- [ ] GREEN implement; verify; commit.

## Task 2: /account redesign
Files: Modify `apps/web/app/account/page.tsx`; Test `apps/web/tests/account-redesign.test.ts`.
- [ ] RED: imports shared components; 5 tab; section default dibaca; stat links /account/followers|following; Edit Profile /account/edit; comments join book title/href; all 5 sections; no gray old classes.
- [ ] GREEN implement; verify; commit.

## Task 3: /users/[username] redesign
Files: Modify `apps/web/app/users/[username]/page.tsx`; Test `apps/web/tests/public-profile-redesign.test.ts`.
- [ ] RED: shared components; 3 tab; visibility PUBLIC; followForm; isMe edit; stat links; no favorites/comments tabs; section-only.
- [ ] GREEN implement; verify; commit.

## Task 4: /account/edit restyle
Files: Modify `apps/web/app/account/edit/page.tsx`, `profile-form.tsx`; Test `apps/web/tests/profile-edit-redesign.test.ts`.
- [ ] RED: PageHeader diganti heading font-home-display; form input token home-*; updateProfile action tetap.
- [ ] GREEN implement; verify; commit.

## Task 5: Full verification
- [ ] lint/typecheck/test/build; update stale tests honestly; commit; final review.

**Self-review:** spec tertutup; types konsisten; review focus → test; proportion OK.
