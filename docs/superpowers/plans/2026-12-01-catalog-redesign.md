# Catalog redesign Implementation Plan

> REQUIRED SUB-SKILL: executing-plans (Native).

**Goal:** Redesign `/books` sesuai HTML full-color dengan data nyata.

**Tech Stack:** Next.js 16, Tailwind `home-*`, bun test.

**Spec:** `docs/superpowers/specs/2026-12-01-catalog-redesign-design.md`

## Global Constraints
- No DB/schema/backend change; no new dep; no dummy/lh3; no fake link.
- Sort/filter/search existing; BookCard reusable; lint/typecheck/test/build hijau.

## Review Focus
1. Data nyata (rating agregat, kategori, cover DB/Google).
2. Filter & search tetap berfungsi; empty state jujur.
3. Token HTML (band gradasi, pills, grid 2/3/4, badge, footer).
4. Tidak merusak detail buku/home/profil.
5. Test lama di-update jujur.

## Task 1: CatalogHeader + CatalogFilters + restyle SearchBar
Files: Create `apps/web/src/components/catalog-header.tsx`, `catalog-filters.tsx`; Modify `apps/web/src/components/search-bar.tsx`; Test `apps/web/tests/catalog-redesign.test.ts`.
- [ ] RED: header gradasi + Add Book → /books/new; filter 3 pills with active state via ?sort=; SearchBar token home-*; no Loading/Empty demo.
- [ ] GREEN; verify; commit.

## Task 2: page.tsx assembly + real ratings + empty state
Files: Modify `apps/web/app/books/page.tsx`; Test lanjutan.
- [ ] RED: renders CatalogHeader/CatalogFilters; grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4; rating agregat query; kategori badge; empty state jujur; ProfileFooter; no gray classes.
- [ ] GREEN; full lint/typecheck/test/build; update stale tests honestly; commit; review.
