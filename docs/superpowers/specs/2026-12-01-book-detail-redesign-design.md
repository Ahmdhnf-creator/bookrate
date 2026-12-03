# Book detail redesign — design

## Intent & why
User memberikan HTML detail buku dan menyetujui **A**: redesign `/books/[id]` saja. HTML jadi acuan struktur/token; data & aksi BookRate tetap dipakai.

## Approaches
- **A (dipilih):** /books/[id] saja — showcase mint band + Your Evaluation + Reader Reviews + footer.
- B: juga /books katalog — ditolak.
- C: semua halaman buku — ditolak.

## Goals / non-goals / anti-goals
- Goal: 3 band sesuai HTML; cover/judul/penulis/rating/description; status baca + progres; favorit; rating + review; daftar ulasan dengan like/komentar/follow/hapus.
- Non-goal: mengubah DB/schema/Supabase/backend; gambar lh3.*; angka halaman total (tidak ada di DB).
- Anti-goal: dummy data, fake link, dep baru, rating statis.

## Constraints & keputusan
- Token `home-*`, Playfair/DM Sans, Material Symbols sudah ada.
- Cover dari `books.cover_url` (DB); kategori dari `books.categories` (array).
- `avgRating`/`ratingCount` dari agregat review nyata; `yourRating`, `yourStatus`, `favorited` sudah di-page.
- `library_entries.progress` (Int) dipakai untuk **halaman yang dibaca**; server action baru `updateProgress(bookId, page)` di `review-actions.ts` (`'use server'`, cek claims, clamp 0..100000). Tanpa total halaman → UI menampilkan "Halaman {n}", bukan persentase/487 palsu.
- BookActions & FavoriteButton direstyle memakai `home-*`; aksi `rateBook`, `setLibraryStatus`, `toggleFavorite` tetap.
- ReviewsSection direstyle: kartu putih, avatar inisial (tanpa lh3), ★, like ♥, komentar bersarang, Follow, Hapus (pemilik) — aksi existing.
- Footer profil sederhana (`ProfileFooter`) dipakai.
- Test source-scan RED→GREEN; lint/typecheck/test/build hijau.

## Left to builder
Jumlah bintang 5 (bukan 9), warna badge kategori blue/coral, lebar grid 4/8.
