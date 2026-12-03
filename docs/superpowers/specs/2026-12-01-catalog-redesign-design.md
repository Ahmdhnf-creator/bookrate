# Book Catalog redesign — design

## Intent & why
User memberikan HTML katalog full-color dan menyetujui **A**: redesign `/books` saja. HTML jadi acuan struktur/token; data Google Books + DB tetap dipakai.

## Approaches
- **A (dipilih):** `/books` saja — header band, search + filter pills, grid 4 kolom, empty state, footer.
- B: juga `/books/new` — ditolak.
- C: semua halaman buku — ditolak.

## Goals / non-goals / anti-goals
- Goal: header gradasi coral/yellow/pink + Add Book; search; filter Most Popular/Last Evaluated/Book Lists; grid 2/3/4 kartu dengan badge kategori + rating nyata; empty state; footer.
- Non-goal: mengubah data/DB/schema/Supabase; gambar lh3.*; tombol demo Loading/Empty; rating statis.
- Anti-goal: dummy data, fake link, dep baru.

## Constraints & keputusan
- Token `home-*`, font, Material Symbols sudah ada.
- `\`?q=\`` pencarian via `searchBooksServer` (Google + Open Library fallback) + `OpenBookCard` untuk hasil live; `books.cover_url` untuk DB.
- Sort `popular`/`evaluated` dari agregat `reviews` aktif yang sudah ada; Book Lists → `/books/lists`; Add Book → `/books/new`.
- Rating kartu: agregat `reviews` per buku (`avg`, `count`) via query DB; buku tanpa rating tidak menampilkan angka.
- Kategori badge: `books.categories[0]` atau "Buku".
- Empty state: teks + CTA "Add Book from Google Books" → `/books/new`, hanya saat hasil kosong.
- `BookCard` sudah token home-*; dipakai ulang (w-full, caller atur grid).
- `SearchBar` direstyle `home-*` (tetap client, submit `?q=`).
- Test source-scan RED→GREEN; lint/typecheck/test/build hijau.

## Left to builder
Jumlah kartu 60 (stored) / hasil search; warna badge rotasi 8 palet; subtitle "from Readora & Google Books".
