# Open Library primary Implementation Plan

> REQUIRED SUB-SKILL: executing-plans (Native).

**Goal:** Open Library jadi sumber pertama, Google Books fallback.

**Tech Stack:** TypeScript server-only util, bun test.

**Spec:** `docs/superpowers/specs/2026-12-01-openlibrary-primary-design.md`

## Global Constraints
- Ubah hanya `searchBooks()` di `apps/web/src/lib/book-search.ts` + test.
-Kontrak `BookCandidate` & `searchBooksServer` tetap; no DB/backend/UI/dep change.
- API key server-only tetap; lint/typecheck/test/build hijau.

## Review Focus
1. Urutan: OL dipanggil lebih dulu; Google hanya saat OL kosong/gagal.
2. Fallback tetap bekerja (exception OL → Google).
3. Tidak ada perubahan kontrak/UI/key.
4. Test lama Google-first di-update jujur.

## Task 1: swap order + tests
Files: Modify `apps/web/src/lib/book-search.ts`, `apps/web/tests/book-search.test.ts`; Test `apps/web/tests/openlibrary-primary.test.ts`.
- [ ] RED: test source-scan asserts `searchOpenLibrary(q)` sebelum `searchGoogle(q)` dalam `searchBooks`, try/catch mengelilingi OL, komentar tidak lagi menyebut "Google Books keyless + Open Library fallback" sebagai urutan utama.
- [ ] GREEN: implement swap; run full suite; update stale tests honestly; lint/typecheck/test/build; commit; review.
