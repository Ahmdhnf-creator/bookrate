# Open Library sebagai sumber utama pencarian — design

## Intent & why
User memilih **A**: tukar urutan pencarian — **Open Library utama, Google Books fallback**. Alasan user: Open Library lebih up to date. (Ini persepsi user; tidak diverifikasi secara live oleh agent.)

## Approaches
- **A (dipilih):** `searchBooks(q)` mencoba `searchOpenLibrary(q)` dulu; kalau kosong/gagal → `searchGoogle(q)`. Google tetap sebagai jaring pengaman (deskripsi/kategori tetap mungkin didapat).
- B: OL saja, Google dimatikan — ditolak.
- C: Google utama — ditolak.

## Goals / non-goals / anti-goals
- Goal: hasil pencarian OL tampil lebih dulu di home/katalog/detail/series; fallback Google tetap bekerja.
- Non-goal: mengubah DB/schema/Supabase; menghapus API key; mengubah UI.
- Anti-goal: dummy data, kehilangan fallback, mengubah kontrak `BookCandidate`.

## Constraints & keputusan
- `apps/web/src/lib/book-search.ts`: ubah fungsi `searchBooks` saja; `searchOpenLibrary` & `searchGoogle` tidak diubah.
- Kontrak `BookCandidate` tetap (`source`, `openlibrary_id`, `google_books_id`, dll).
- `GOOGLE_BOOKS_API_KEY` tetap server-only opsional — tidak dihapus, tidak diekspos.
- `searchBooksServer` ('use server') tetap memanggil `searchBooks`.
- remotePatterns `covers.openlibrary.org` sudah ada.
- Test source-scan RED→GREEN: urutan OL-then-Google + fallback saat OL gagal; test lama yang mengasumsikan Google-first di-update jujur.
- lint/typecheck/test/build hijau.

## Left to builder
Tidak ada; perubahan kecil satu fungsi + test.
