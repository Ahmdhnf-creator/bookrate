# Google Books (Approach B) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add book search via Google Books (keyless + Open Library fallback) that saves `public.books` with `INSERT ON CONFLICT DO NOTHING`, and make `/books` read `public.books` — NOT `book_tags` — per PRD FR-03/FR-04.

**Architecture:** Frontend search (client) → Google Books `volumes` keyless; if empty/weak → Open Library `search`; pick a result → server action/route uses `withUserContext` (`SET LOCAL ROLE authenticated`, `auth.uid()`) → `INSERT public.books ... ON CONFLICT DO NOTHING`. `/books` lists `public.books`. `book_tags` left as separate tag/activity.

**Tech Stack:** Next.js 16 App Router, `@bookrate/db` Prisma 7 (+ `withUserContext`), `@supabase/ssr`, Bun test, Biome.

**Spec:** docs/PRD.md FR-03/FR-04 + db/README + approved short design (Approach B).

## Scope Check (pisahkan!)

This is several independent subsystems. Recommend **separate plans**, in order:

1. **`2026-11-27-gate-v2-finish.md`** — Finish Gate V2 (sisa 6: A16+A17-A19+P05+S01).
2. **`2026-11-27-schema-reconcile-books.md`** — Add `public.books` to Prisma `@bookrate/db` (this plan = **schema-reconcile** prerequisite + schema note; inkonsensi `book_tags` vs `public.books`; db/scripts vs Prisma).
3. **`2026-11-27-google-books-approach-b.md`** — **this plan**: Google Books + `public.books`.

**Prerequisites:** Task 1 & 2 complete; Gate V2 `006 76/76 + 007 31/31`; login + `withUserContext`. 

## Global Constraints

- **`public.books`** insert-only for clients; `SELECT` public; no `UPDATE`/`DELETE`; `INSERT ON CONFLICT DO NOTHING`. `books_has_identifier`: `google_books_id` OR `openlibrary_id` OR `isbn10` OR `isbn13`.
- **Google Books keyless; no API secret in client; no proxy for MVP.** **Open Library fallback.** `google_books_id` + `openlibrary_id` + `isbn10` + `isbn13` text unique; `published_date` text; `authors text[]`; `categories text[]`.
- **`withUserContext`** `SET LOCAL ROLE authenticated` + `request.jwt.claims`; `books_insert_authenticated` `auth.uid() is not null`.
- **Prisma `_t006...`; `tsc` clean; Biome clean; tests first (TDD).** No `UPDATE`/`DELETE` book. No `book_tags`→book conflation. No `DIRECT_URL` invention.
- `DATABASE_URL` not committed.

## Review Focus

1. **No matching identifier:** result lacking `google_books_id`/`openlibrary_id`/isbn → cannot satisfy `books_has_identifier`; **must not save**; keep searching. 
2. **Duplicate/upsert:** same `google_books_id` twice → `ON CONFLICT DO NOTHING`, first-writer-wins, **no 23505**; second user no overwrite. 
3. **Empty/weak Google Books:** no results or HTTP failure/quota → **Open Library fallback**, not empty silent. 
4. **Unauthenticated:** saving when not logged in → rejected; `books_insert_authenticated` needs `auth.uid()`. 
5. **Partial metadata:** missing authors/description/cover/published_date/partial date → `authors`/`categories` `{}`, `published_date` text; **not** crash.

---

### Task 1: Add `public.books` to Prisma

**Files:** Modify `packages/db/schema.prisma`; Create `packages/db/migrations/..._books/` (hybrid; public.books already in db/scripts 002); `prisma.config.ts`.
**Interfaces:** Produces `books` model `{ id, google_books_id, openlibrary_id, isbn10, isbn13, title, authors string[], description, publisher, published_date, cover_url, categories string[], created_at, updated_at }`. Consumes `public.books` already in DB.

- [ ] **Step 1:** failing test `prisma.$transaction(tx=>tx.books.findMany...)` typechecks.
- [ ] **Step 2:** verify fails.
- [ ] **Step 3:** add `model books`; `prisma generate`; hybrid `migrate resolve`/`migrate deploy` (public.books exists).
- [ ] **Step 4:** `tsc --noEmit` + test pass. **Commit.**

### Task 2: Google Books client (keyless) + Open Library fallback

**Files:** Create `apps/web/src/lib/google-books.ts`, `apps/web/src/lib/openlibrary.ts`, `apps/web/src/lib/book-search.ts`; tests `apps/web/tests/book-search.test.ts`.
**Interfaces:** `searchBooks(q: string): Promise<BookCandidate[]>`; `BookCandidate { source, google_books_id?, openlibrary_id?, isbn10?, isbn13?, title, authors[], description?, publisher?, published_date?, cover_url?, categories[] }`.
**Review focus 1,3,5.** Google `https://www.googleapis.com/books/v1/volumes?q=...&maxResults=...` no key; map `volumeInfo`. fallback Open Library `https://openlibrary.org/search.json?q=...`. Drop candidates without any identifier.

- [ ] **Step 1:** failing test keyless URL no key + maps `google_books_id`/isbn + partial. **Step 2** verify fail. **Step 3** implement. **Step 4** `searchBooks` prefers Google, **falls back Open Library** when empty/error; test. **Step 5** commit.

### Task 3: Save `public.books` server action `INSERT ON CONFLICT DO NOTHING`

**Files:** Create `apps/web/app/books/new/actions.ts` (`createBookFromCandidate`); tests.
**Interfaces:** Consumes `BookCandidate`. `createBookFromCandidate(c): Promise<{status:'saved'|'duplicate'|'invalid'|'unauthenticated'}>`. `withUserContext` `tx.books.create` → on conflict... 

**NOTE:** Prisma `create` cannot `ON CONFLICT DO NOTHING`. **Use `tx.$executeRaw` `INSERT ... ON CONFLICT DO NOTHING`** inside `withUserContext` (or `skipDuplicates` where supported). Map `books_has_identifier`.
**Review focus 2,4.**

- [ ] **Step 1:** failing test duplicate `google_books_id` → `duplicate`, no `23505`, no overwrite; invalid no-id → `invalid`; logged-out → `unauthenticated`. **Step 2** verify fail. **Step 3** implement raw `INSERT ... ON CONFLICT DO NOTHING`. **Step 4** test. **Step 5** commit.

### Task 4: `/books` read `public.books` (+ search UI)

**Files:** Modify `apps/web/app/books/page.tsx`, `apps/web/app/books/new/page.tsx`; (`books/[id]` reads `books` by id in separate plan); tests.
**Interfaces:** `/books` `withUserContext(tx=>tx.books.findMany orderBy created_at desc)`; show `title/authors/cover`; search input → `searchBooks`; save → `createBookFromCandidate`.
**`book_tags`** NOT read on `/books` (kept separate).
- [ ] **Step 1:** failing test `/books` uses `tx.books`, not `tx.book_tags`. **Step 2** verify fail. **Step 3** implement. **Step 4** test + `tsc`/lint. **Step 5** commit.

---

## Self-Review

1. **Spec coverage:** keyless Google Books (T2) + Open Library (T2) + `public.books` `ON CONFLICT DO NOTHING` (T3) + insert-only (T1+constraints) + `/books` `public.books` (T4) + FR-04 partial + `books_has_identifier`. Gap noted: `books/[id]` `book_tags`→`books` in **separate `schema-reconcile`**; Gate V2 separate. 
2. **Step scan:** each step one action; no `TBD`; raw `INSERT ON CONFLICT DO NOTHING` flagged (Prisma `create` can't). 
3. **Type consistency:** `BookCandidate`, `books`, `createBookFromCandidate`, `searchBooks` match. 
4. **Review focus:** 1 no-id, 2 duplicate, 3 empty fallback, 4 unauth, 5 partial — each pinned in T2/T3/T4. 
5. **Proportion:** trimmed.

## Execution Handoff

**Suggest breaking into the 3 separate plans above.** 

**Order:** `gate-v2-finish` → `schema-reconcile-books` → **`google-books-approach-b`.**
