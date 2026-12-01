# Open Library ONLY (hapus Google Books) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Satu-satunya sumber buku Open Library; hapus semua referensi Google Books di kode aplikasi tanpa ubah DB.

**Architecture:** `searchBooks()` memanggil `searchOpenLibrary(q)` langsung; `BookCandidate.source:'openlibrary'`; identitas buku = `openlibrary_id`/`isbn10`/`isbn13`; `public.books.google_books_id` kolom DB tetap tapi tidak diisi.

**Tech Stack:** Next.js 16, TypeScript, bun test, native Windows PowerShell + `bun.exe`.

**Spec:** `docs/superpowers/specs/2026-12-01-openlibrary-only-design.md`

## Global Constraints
- **No DB/schema change**; `@bookrate/db` tidak diubah; `public.books` insert-only; no DELETE.
- `public.books.google_books_id` kolom **tetap**, diisi `NULL`; `openlibrary_id`/`isbn10`/`isbn13`; `ON CONFLICT DO NOTHING`.
- Hapus `searchGoogle`, `GOOGLE_BOOKS_API_KEY`, `googleapis.com`, `source:'google'`, `google_books_id` di `BookCandidate`, `hasIdentifier`/`hasAnyIdentifier` Google, `pickIsbn`, fallback Google.
- **Tidak ada Google Books API**; **tidak ada fallback Google**. `GOOGLE_BOOKS_API_KEY` tidak dipakai kode; `.env.local`/secrets tidak dibaca/diubah; `GOOGLE_BOOKS_API_KEY` manual dihapus user.
- **Google Fonts `fonts.googleapis.com` tidak disentuh**; Google Books cover remotePatterns `books.google.com`/`books.googleusercontent.com` **dipertahankan** untuk cover lama; `public.books` lama **tidak dihapus**.
- `searchBooksServer`, `OpenBookCard`, `createBookFromCandidate`, `withUserContext`, RLS, insert-only tetap; no new dep; no dummy/fake.
- TDD RED→GREEN; native `powershell.exe` + `C:\Users\Lenovo\.bun\bin\bun.exe`; `bun run lint`, `typecheck`, `test`, `build`; `git checkout -- apps/web/next-env.d.ts`; tree bersih.
- `google_books_id` tersisa **hanya** kolom DB `@bookrate/db`, `apps/web/src/__checks__/books-model.check.ts`, dokumen historis, `.turbo`/`.next` artifacts.

## Review Focus
1. **Open Library gagal / kosong** — `searchBooks` mengembalikan `[]`, tidak fallback Google, tidak throw UI.
2. **Kandidat tanpa identifier** — drop kandidat; wajib `openlibrary_id`/`isbn10`/`isbn13`.
3. **Cover hilang `cover_i`** — `cover_url` undefined, aman; remotePatterns `covers.openlibrary.org`.
4. **Sumber stored `public.books` lama Google** — tidak dihapus, `google_books_id` DB tetap, cover `books.google.com` tetap render, `ON CONFLICT DO NOTHING`.
5. **API key / secrets** — `GOOGLE_BOOKS_API_KEY` tidak di kode; `.env.local` tidak disentuh; Google Fonts tidak kena sweep.

## File Structure
- `apps/web/src/lib/book-search.ts` — `BookCandidate`, `hasIdentifier`, `searchOpenLibrary`, `searchBooks`.
- `apps/web/src/lib/book-id.ts` — `hasAnyIdentifier`.
- `apps/web/app/books/new/actions.ts` — `createBookFromCandidate` insert tanpa `google_books_id`.
- `apps/web/app/books/open.ts` — `openBook` tanpa Google OR; comment OL-live.
- `apps/web/src/components/open-book-card.tsx` — comment Open Library-live.
- `apps/web/app/books/new/book-search.tsx`, `page.tsx`, `search.ts`, `apps/web/app/books/new/actions.ts` — UI/server string.
- `apps/web/app/books/page.tsx`, `apps/web/src/components/hero-section.tsx`, `novel-series.tsx`, `bumi-series.tsx`, `persuasive-section.tsx`, `apps/web/app/page.tsx`.
- `apps/web/scripts/seed-books.ts`.
- Tests `apps/web/tests/openlibrary-only.test.ts`, `book-search.test.ts`, replace `openlibrary-primary.test.ts`, source-scan no Google in app code.

---

### Task 1: Core `book-search.ts` + `book-id.ts`

**Files:** Modify `apps/web/src/lib/book-search.ts`, `apps/web/src/lib/book-id.ts`; Create `apps/web/tests/openlibrary-only.test.ts`; Modify `apps/web/tests/book-search.test.ts`; Replace `apps/web/tests/openlibrary-primary.test.ts`.

**Interfaces:**
- `BookCandidate`: `source:'openlibrary'`; **no `google_books_id`**; `openlibrary_id?`; `isbn10?`; `isbn13?`; title/authors/description/publisher/published_date/cover_url/categories.
- `searchBooks(q:string):Promise<BookCandidate[]>` direct `searchOpenLibrary(q)`.
- `hasAnyIdentifier(c): boolean` = `openlibrary_id || isbn10 || isbn13`.

- [ ] **Step 1: RED test `openlibrary-only.test.ts`:** no `searchGoogle`, no `GOOGLE_BOOKS_API_KEY`, no `googleapis`, no `source:'google'`, no `google_books_id`, `source:'openlibrary'`; `searchBooks` body has no try/fallback; `hasAnyIdentifier` no Google.
- [ ] **Step 2:** Run `bun test tests/openlibrary-only.test.ts --env-file=.env.local`; expect FAIL (Google refs present).
- [ ] **Step 3: `book-search.ts`:** remove `searchGoogle`, `pickIsbn`, `GOOGLE_BOOKS_API_KEY`, `google_books_id`; `source:'openlibrary'`; `hasIdentifier` OL+ISBN; `searchBooks` direct. `book-id.ts` no Google.
- [ ] **Step 4:** Rewrite `book-search.test.ts` OL-only: OL called once; no Google; empty/error→`[]`; cover `cover_i`; drop no-identifier. Replace `openlibrary-primary.test.ts` (remove old Google assertions) or delete file. Run full `bun run test`; expect green.
- [ ] **Step 5: Commit** `feat(web): Open Library only search, remove Google Books`.

### Task 2: Persistence / open / seed remove Google inserts

**Files:** Modify `apps/web/app/books/new/actions.ts`, `apps/web/app/books/open.ts`, `apps/web/scripts/seed-books.ts`, `apps/web/src/components/open-book-card.tsx`; Test `apps/web/tests/openlibrary-persist.test.ts` (+ update Task1 sweep).

**Interfaces:** `createBookFromCandidate(candidate, claims)` unchanged signature; INSERT `public.books(openlibrary_id,isbn10,isbn13,title,authors,description,publisher,published_date,cover_url,categories) VALUES... ON CONFLICT DO NOTHING`; **no `google_books_id`**; `openBook(candidate)` `OR` = `openlibrary_id`/`isbn10`/`isbn13`; `hasAnyIdentifier` Task1.

- [ ] **Step 1: RED test:** `actions.ts` insert list excludes `google_books_id`; no `candidate.google_books_id`; `open.ts` no `google_books_id`; `seed-books.ts` no `google_books_id`; `open-book-card.tsx` comment no Google; **schema `@bookrate/db` unchanged**.
- [ ] **Step 2:** run targeted; FAIL.
- [ ] **Step 3:** edit files; keep `ON CONFLICT DO NOTHING`; comment OL-live.
- [ ] **Step 4:** `bun run typecheck` + `bun run test`; **4/4**, 0 fail.
- [ ] **Step 5: Commit** `refactor(web): stop populating google_books_id; Open Library inserts`.

### Task 3: UI strings + sweep + verify + review

**Files:** Modify `apps/web/app/books/page.tsx`, `apps/web/app/books/new/page.tsx`, `apps/web/app/books/new/book-search.tsx`, `apps/web/app/books/new/search.ts`, `apps/web/src/components/hero-section.tsx`, `apps/web/src/components/novel-series.tsx`, `apps/web/src/components/bumi-series.tsx`, `apps/web/src/components/persuasive-section.tsx`, `apps/web/app/page.tsx`; `apps/web/app/books/open.ts`. NOT `apps/web/app/layout.tsx`, NOT `apps/web/next.config.mjs`, NOT `@bookrate/db`, NOT `apps/web/.env.local`, NOT `apps/web/src/__checks__/books-model.check.ts`.

- [ ] **Step 1: RED source-scan:** app source has no `GOOGLE_BOOKS_API_KEY`, no `googleapis.com/books`, no `Google Books`, no `source:'google'`, no `candidate.google_books_id`, no `c.google_books_id`, no `b.google_books_id`. But allow `google_books_id` DB column in `@bookrate/db`, `__checks__`, `public.books`; allow `fonts.googleapis.com`; allow `books.google.com`. UI `Cari buku (Open Library)`, `Cari buku via Open Library`, no `Google Books`, `Readora & Open Library`, `Tambah buku dari Open Library`, no `Google Books archives`, no `dari Google Books`.
- [ ] **Step 2:** run targeted; FAIL.
- [ ] **Step 3:** edit strings + keys (`openlibrary_id ?? isbn13 ?? isbn10 ?? title`); seed.
- [ ] **Step 4:** sweep `grep -rniI 'google books\|GOOGLE_BOOKS\|googleapis.com/books\|source.*google' apps/web packages --exclude-dir=node_modules --exclude-dir=.next --exclude-dir=.turbo --exclude='.env*'` (excluding `google_books_id`/`fonts.googleapis.com`/`books.google.com`); no hits.
- [ ] **Step 5:** full verify native; `git checkout -- apps/web/next-env.d.ts`; `NODE_ENV=production bun run build`; tree clean; commit `chore(web): remove Google Books copy, keys, refs`.
- [ ] **Step 6: Review** request `requesting-code-review`/fresh reviewer; **`verification-before-completion`**; fix TDD; ledger; cleanup `.superpowers/sdd`. If reviewer usage-limited, honestly self-review; no claim independent.

## Reviewer commands
- `bun test tests/openlibrary-only.test.ts --env-file=.env.local`
- `bun run lint`, `bun run typecheck`, `bun run test`, `(apps/web) NODE_ENV=production bun run build`
