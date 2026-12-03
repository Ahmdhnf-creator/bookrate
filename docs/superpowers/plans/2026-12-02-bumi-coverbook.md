# Bumi coverbook Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Novel Series `bumi` six local coverbooks + title + `Tere Liye`, clickable, real-id/fallback.

**Architecture:** `NovelSeries` `BUMI_COVERBOOKS`, copy `docs/design/coverbook`→`apps/web/public/coverbook`, merge real OL id/isbn, local `cover_url`, `OpenBookCard coverFit=contain`. `openBook` no-id fallback `/books?q=`. `BookCard` no fake `0 ulasan`.

**Tech Stack:** Next.js 16 React Tailwind bun test native Windows PowerShell `bun.exe`.

**Spec:** `docs/superpowers/specs/2026-12-02-bumi-coverbook-design.md`

## Global Constraints
- A; `bumi` only; six; raw retained; public `/coverbook/...`.
- `source:'openlibrary'`; no Google; no synthetic ids; no `public.books` change; no `@bookrate/db`; insert-only; no fake reviews; no visual claim.
- `authors:['Tere Liye']`; titles `Bumi`,`Bulan`,`Matahari`,`Bintang`,`Ceros dan Bajozar`,`Selena`.
- `Ceros dan Bajozar` actual title; raw `Bajozar`; not `Batozar` (unless separately approved).
- `hasAnyIdentifier`; `openlibrary_id`/`isbn10`/`isbn13`; `/books?q=title` fallback; `ON CONFLICT DO NOTHING`.
- `openBook` insert/OR unchanged except no-id guard/fallback; `hasAnyIdentifier` no `google`.
- other `NovelSeries` tabs; `BumiSeries`; hero; carousel unaffected; no DB/API/schema/dep.
- TDD; native verify; `next-env` restored.

## Review Focus
1. **6 local covers** exact mapping + public + raw; `coverFit=contain`.
2. **title + author** six + `Tere Liye`; no `Bumi Series` extra replacement of `info.title` unless kept section title.
3. **clickable** `OpenBookCard`/`openBook`; no fake id; `hasAnyIdentifier`.
4. **fallback `/books?q=`** no-id/no-match; no `/books` silent; no empty OR; `OR:[]`.
5. **no fake rating** `reviewCount` only if provided; no `??0`.
---

### Task 1: Bumi coverbooks + clickability + no fake count

**Files:** Modify `apps/web/src/components/novel-series.tsx`, `apps/web/app/books/open.ts`, `apps/web/src/components/book-card.tsx`; Copy 6 PNG to `apps/web/public/coverbook/`; Create `apps/web/tests/bumi-coverbook.test.ts`. Source raw `docs/design/coverbook`. NOT `@bookrate/db`, NOT DB, NOT other Novel tabs, NOT `bumi-series.tsx`.

**Interfaces:** `BUMI_COVERBOOKS`; `source:'openlibrary'`, `cover_url`, `title`, `authors`, optional real `openlibrary_id/isbn`; `OpenBookCard candidate coverFit=contain`; `openBook` fallback; `hasAnyIdentifier`; `BookCard.reviewCount` conditional.

- [ ] RED test 6; mapping; title+author; `OpenBookCard`; local covers; no `google`; `hasAnyIdentifier`; no fake `0 ulasan`; `openBook` `/books?q=`, no empty OR; no `BookCandidate` synthetic id. (Can source-scan; no runtime fake.)
- [ ] GREEN copy; implement; no other tab change.
- [ ] verify native; `next-env` restored; commit `feat(web): Bumi Series local coverbooks + clickable`.
- [ ] review/finishing optional.

**No fabricated runtime:** OL search rejection→local card; no id→fallback; no review count→hidden.
