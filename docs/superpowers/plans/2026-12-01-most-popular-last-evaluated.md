# Most Popular + Last Evaluated — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: executing-plans (Native).

**Goal:** Ganti `Booming`/`Recommend` di homepage dengan `Most Popular` (rating terbanyak) + `Last Evaluated` (ulasan terbaru) dari DB, carousel putih rounded + panah.

**Architecture:** Server component home mengambil agregat `public.reviews` via `$queryRawUnsafe` dalam public viewer context (RLS aktif); client component `BookCarousel` hanya menangani scroll panah; `BookCard`existing dipakai ulang.

**Tech Stack:** Next.js 16, React 19, Tailwind v4 kalem, bun test, Prisma raw SQL.

**Spec:** `docs/superpowers/specs/2026-12-01-most-popular-last-evaluated-design.md`

## Global Constraints
- Tidak ubah backend/DB/schema/Supabase; no dummy; no new dep; no fake link.
- `$queryRawUnsafe` parameterized; public viewer via `withUserContext` (RLS), bukan prisma owner.
- Hapus `searchBooksServer('subject:fiction'|'bestseller')` & `picks`/`recommend` dari home.
- `BookCard` untuk buku DB; link `/books/{id}`; See All `/books?sort=popular|evaluated`.
- lint0/typecheck/test/build apps-web; `git checkout -- apps/web/next-env.d.ts`.

## Review Focus
1. Label & sumber sesuai (Most Popular = count review; Last Evaluated = max updated_at).
2. RLS/anon aman (public viewer, deleted_at filter).
3. Carousel panah benar-benar scroll, bukan link `#`.
4. Tidak ada `Booming`/`Recommend` tersisa di home.
5. Empty state + link See All nyata.

## Task 1: BookCarousel + public context
Files: Create `apps/web/src/components/book-carousel.tsx`, `apps/web/src/lib/public-context.ts`; Test `apps/web/tests/book-carousel.test.ts`.
- [ ] RED test: `'use client'`; `useRef`; `scrollBy`; `type="button"`; `aria-label`; `bg-white rounded-2xl`; `overflow-x-auto`; props title/href/children; no `href="#"`.
- [ ] GREEN implement minimal; verify; commit.

## Task 2: Home sections + query
Files: Modify `apps/web/app/page.tsx`; Test `apps/web/tests/home-most-popular-evaluated.test.ts`.
- [ ] RED test: page imports BookCarousel + BookCard; contains `Most Popular`, `Last Evaluated`, `sort=popular`, `sort=evaluated`, `count(`/`max(`, `public.reviews`, `deleted_at is null`, `limit 12`; **no** `Booming`, **no** `Recommend`, **no** `subject:fiction`, **no** `bestseller`; renders 2 `<BookCarousel`.
- [ ] GREEN implement: helper `fetchRankedBooks(kind)` via public viewer + raw SQL; map BookCard; insert di posisi lama Booming/Recommend; verify full; commit.

**Self-review:** spec tertutup; types konsisten; review focus → test; proportion OK.
