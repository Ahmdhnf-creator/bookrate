# Open Library ONLY (hapus Google Books) — design

## Intent & why
User memilih **Open Library sebagai satu-satunya sumber buku**: "pokok aku mau buku buku dari open library gtu aja deh", "apapun yang berkenaan dengan google books hapus aja". Membatalkan pilihan sebelumnya **A (OL utama + Google fallback)** commit `b8be035`. Tidak ada perubahan DB.

## Current state (what exists today)
- `apps/web/src/lib/book-search.ts`: `searchBooks()` OL-first + fallback `searchGoogle()`; `BookCandidate.source:'google'|'openlibrary'`; `google_books_id`; `GOOGLE_BOOKS_API_KEY`; `pickIsbn`; `hasIdentifier`.
- `public.books.google_books_id` **kolom DB** + `openlibrary_id` + `isbn10/13` unique-ish; `@unique` pada `google_books_id`; insert-only; `ON CONFLICT DO NOTHING`.
- `apps/web/app/books/new/actions.ts`: insert `google_books_id`; `apps/web/app/books/open.ts`: OR `google_books_id`; `book-id.ts`; `open-book-card.tsx`; `book-search.tsx`; strings; `scripts/seed-books.ts`; `next.config.mjs` Google Books cover hosts; `apps/web/src/__checks__/books-model.check.ts`.
- `apps/web/app/layout.tsx`: **Google Fonts** `fonts.googleapis.com` — BUKAN Google Books.

## Approaches
1. **Hapus Google Books API + semua pakaiannya di kode; skema DB dibiarkan (dipilih).**
2. Hapus API tapi pertahankan backward-compat data lama — ditolak.
3. Hapus kolom DB `google_books_id` / hapus data Google — **TIDAK BISA**: no DB/schema change, `@bookrate/db` tidak diubah, insert-only no DELETE, no admin/live DB, perlu konfirmasi non-reversible terpisah.

## Goals / non-goals / anti-goals
- Goal: **satu sumber pencarian Open Library**; buang `searchGoogle`, `GOOGLE_BOOKS_API_KEY`, `googleapis.com/books`, `source:'google'`, `google_books_id` di `BookCandidate`, UI string Google Books, seed/test stale.
- Non-goal: mengubah DB/schema; `@bookrate/db`; menghapus data `public.books`; Google Fonts; UI redesign.
- Anti-goal: dummy data; fake fallback; diam-diam menghapus skema/data.

## Constraints & keputusan
- `searchBooks(q)` → **langsung `searchOpenLibrary(q)`**; tidak ada fallback. `BookCandidate.source:'openlibrary'`. `hasIdentifier` = `openlibrary_id || isbn10 || isbn13`.
- **Kolom `public.books.google_books_id` tetap ada** (no schema change; `@bookrate/db` tidak disentuh). Berhenti mengisinya → `NULL`. `ON CONFLICT DO NOTHING`. `openBook` tidak OR `google_books_id`. `hasAnyIdentifier` tidak cek Google. `__checks__` skema DB tetap.
- **Buku lama di `public.books` (termasuk yang awalnya dari Google) tidak dihapus** dan tetap tampil dari katalog sendiri; bukan lagi "sumber Google Books API". Cover lama dari `books.google.com` tetap bisa render → remotePatterns Google Books **dipertahankan** (kecuali kamu konfirmasi tak ada data; Opsi 4 tidak otomatis).
- `GOOGLE_BOOKS_API_KEY` tidak dipakai kode; hapus manual dari `apps/web/.env.local` (agent tidak membaca/mengubah secrets).
- `searchBooksServer`, `OpenBookCard`, `createBookFromCandidate`, `withUserContext`, insert-only, RLS tetap.
- Test RED→GREEN; test Google-spesifik dibuang/ditulis ulang jujur; lint/typecheck/test/build hijau.
- **Google Fonts `fonts.googleapis.com` tidak disentuh.**

## Left to builder
Detail penghapusan string/key/test per file; no new dep.
