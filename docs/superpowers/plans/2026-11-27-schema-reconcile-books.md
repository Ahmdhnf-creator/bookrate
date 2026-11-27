# Schema Reconcile (public.books ↔ Prisma) Implementation Plan
> **For agentic workers:** executing-plans or subagent-driven. Checkbox.
**Goal:** Reconcile `book_tags`-only Prisma app vs `public.books` Gate V2; add `books` to Prisma; document hybrid.
**Architecture:** `public.books` already in db/scripts 002 (insert-only+RLS); add `model books`, `prisma generate`, hybrid `migrate resolve`; app `/books`→`books` (ties google-books plan). Keep `book_tags` separate.
**Tech Stack:** Prisma 7, `prisma.config.ts`, hybrid SQL.
**Spec:** ADR 0002; `db/README`; approved `book_tags` vs `public.books` note.
## Global Constraints
- `public.books` insert-only; no `UPDATE`/`DELETE`; `books_has_identifier`; not commit secrets. no app restructure unrelated.
## Tasks
### Task 1: inventory `@bookrate/db` vs db/scripts
- [ ] diff `packages/db/schema.prisma` vs `db/scripts/001-005`; document inkonsensi `book_tags` vs `public.books`, db/scripts vs Prisma. 
### Task 2: add `model books`
**Interfaces:** `books { id, google_books_id?, openlibrary_id?, isbn10?, isbn13?, title, authors string[], description?, publisher?, published_date?, cover_url?, categories string[], created_at, updated_at }`.
- [ ] failing typecheck test; add model; `prisma generate`; hybrid migrate; `tsc`. commit.
### Task 3: `book_tags` separate
- [ ] no renaming `book_tags`; no app `/books`→`books` here (owned by google-books plan). 
## Self-Review
- `public.books` source-of-truth; `books_has_identifier`; `book_tags` kept; ordered before google-books. 
