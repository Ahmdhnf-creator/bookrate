# Novel Series per-category full covers Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Novel Series hapus gambar statis Bumi Series dan tampilkan cover buku nyata per tab dengan cover tak terpotong.

**Architecture:** `NovelSeries` sudah mengambil `searchBooksServer(info.query)` + fallback `info.title`; render `OpenBookCard`. Tambah opsional `coverFit='contain'` diteruskan ke `BookCard`; hapus `<img /bumi series.png>`.

**Tech Stack:** Next.js 16, React, Tailwind, bun test, native Windows PowerShell + `bun.exe`.

**Spec:** `docs/superpowers/specs/2026-12-02-novel-series-category-covers-design.md`

## Global Constraints
- **A** user-approved; no B/C.
- Goal: no static `/bumi series.png` in Novel Series; per-tab category books; full cover not cropped; clickable `OpenBookCard`; honest empty state.
- `NovelSeries` tab keys `bumi`, `harry-potter`, `percy-jackson`, `hunger-games`; `?series=`.
- Real Open Library results; existing fallback `searchBooksServer(info.title)`; no fake books/ratings; Open Library only.
- `15 Books`/`7 Books` pre-existing copy retained but not verified; no new fake counts.
- `coverFit?: 'cover' | 'contain'` default `'cover'`; Novel Series `contain`; `BookCard` `aspect-[2/3]` + `Image fill`; no other callers break.
- `bumi-series.tsx` legacy unrendered untouched; `apps/web/public/bumi series.png` file stays; no new asset.
- No DB/schema/`@bookrate/db`, action, RLS, `openBook`, `BumiSeries`, `/books`, layout changes; no new dep.
- TDD RED→GREEN; native `bun run lint/typecheck/test`, `apps/web NODE_ENV=production bun run build`; `git checkout -- apps/web/next-env.d.ts`; tree clean.

## Review Focus
1. **Kategori tanpa hasil** — `books.length===0` → `Belum ada buku untuk seri ini.`, no dummy; existing `searchBooksServer` returns `[]`.
2. **Open Library gagal** — try/catch `books=[]`, no throw UI, no Google fallback.
3. **Cover hilang** — `BookCard` no-cover fallback; `coverFit=contain` doesn't require `cover_url`; no crop for existing covers.
4. **Tab tak dikenal** — `keyParam && keyParam in SERIES ? keyParam : 'bumi'`; `?series=harry-potter` etc per category; invalid→`bumi`.
5. **Default callers** — `OpenBookCard`/`BookCard` without `coverFit` remain `object-cover`; no global change; `/books`, `BumiSeries`, home other cards unaffected.
---

### Task 1: Novel Series + optional coverFit

**Files:** Modify `apps/web/src/components/novel-series.tsx`, `apps/web/src/components/open-book-card.tsx`, `apps/web/src/components/book-card.tsx`; Create `apps/web/tests/novel-series.test.ts`. NOT `apps/web/src/components/bumi-series.tsx`, NOT `apps/web/public/bumi series.png`, NOT `apps/web/app/books/*`, NOT `@bookrate/db`.

**Interfaces:** `BookCardData.coverFit?: 'cover' | 'contain'`; `BookCard` `object-contain` iff `coverFit==='contain'`; `OpenBookCard({candidate, coverFit='cover'})`; `NovelSeries` `<OpenBookCard candidate={b} coverFit="contain" />`; no static `/bumi series.png` in `novel-series.tsx`.

- [ ] **Step 1: RED test `novel-series.test.ts`:** Novel no `/bumi series.png`, `/bumi%20series.png`, `<img`; per-tab `?series=`, keys; `searchBooksServer`, `OpenBookCard`, `coverFit="contain"`, honest empty; `open-book-card.tsx` default + pass; `book-card.tsx` `coverFit` + `object-contain` + `object-cover`; legacy `bumi-series.tsx` still has `bumi series.png`; public asset exists.
- [ ] **Step 2:** Run `bun test tests/novel-series.test.ts --env-file=.env.local`; expect FAIL.
- [ ] **Step 3:** remove static image; add `coverFit` optional default `cover`; pass through; `contain` in Novel; no DB/API change.
- [ ] **Step 4:** targeted + full `bun run test`; `lint`; `typecheck`.
- [ ] **Step 5:** `NODE_ENV=production bun run build`; `git checkout -- apps/web/next-env.d.ts`; commit `feat(web): Novel Series per-category full covers`.
- [ ] **Step 6:** request review/finishing if chosen.

## Reviewer commands
`bun test tests/novel-series.test.ts tests/bumi-series.test.ts tests/book-card-design.test.ts tests/no-google-books.test.ts --env-file=.env.local`; `bun run lint`; `bun run typecheck`; `bun run test`; `(apps/web) NODE_ENV=production bun run build`.
