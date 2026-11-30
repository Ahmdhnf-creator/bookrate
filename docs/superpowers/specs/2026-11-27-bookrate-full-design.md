# Design: BookRate-style Full (Approach Google Books + bookrate.net structure)

Tanggal: 2026-11-27. Status: DISETUJUI (user "hajar bertahap"). Referensi: https://bookrate.net/en/

## Intent
App katalog buku + fitur BookRate, data buku dari **Google Books API** (server-side key) + fallback Open Library. Native Windows build. 

## Grounding (sudah ada)
- `public.books` (insert-only) + Prisma `books`; `book_tags`; `book_categories`; `reading_goals`; `book_quotes`.
- `searchBooks` Google keyless+key + OL fallback; `searchBooksServer`; `createBookFromCandidate` ON CONFLICT DO NOTHING.
- Gate V2 DB tables `reviews`,`library_entries`,`likes`,`comments`,`follows`,`activities`,`notifications`,`profiles` (DB, **belum** Prisma app/UI).
- Tailwind v4; NavBar; 9 halaman.

## Principles
- TDD. typecheck/lint/test hijau. commit per tahap. **laporan setiap tahap.**
- Book data dari Google; **interaksi user (rating/review/library) tabel terpisah.** public.books insert-only.
- "Langsung ada display buku": katalog `public.books` **+ seksi live Google Books** (tidak auto-mutasi DB).

## Phases

### Tahap 0 — Katalog terisi + home + search
- `/` home ala bookrate.net: hero + search + seksi **Editor's Picks / Terkini dari Google Books** (`searchBooksServer`) + **Koleksi kamu** (`public.books`).
- `/books`: tidak kosong — `public.books` + jika kosong seksi Google live; **search** di atas daftar. grid cover.
- (opsional `bun run seed` utk isi katalog; tidak dijalankan otomatis.)

### Tahap 1 — BookRate inti
- **Rating** bintang `/books/[id]` → tabel `reviews` (Prisma model + RLS check existing). **Most Popular** sort, **Last Evaluated**.
- **My Library**: `library_entries` status `want_to_read`/`reading`/`read`; halaman `/books/library`. 

### Tahap 2 — Lanjutan
- Book Lists kurasi, Recommend, Quote of the day, sosial (like/komentar/follow), reading goals. 

## Non-goals (sekarang)
- Tidak rebuild total; tidak mengubah public.books; tidak mengekspos key; bukan sosial dulu (Tahap 2).

## Constraints
- `public.books` insert-only; rating/library tabel terpisah. Google kuota; key server-only. Gate V2 + Prisma migration hati-hati (baseline). 

## Approaches considered
1. Katalog + Google source + tahap (DIPILIH). 2. `/books` live Google only (ditolak). 3. Full rebuild (ditolak). Lihat `docs/superpowers/specs/2026-11-27-*`.
