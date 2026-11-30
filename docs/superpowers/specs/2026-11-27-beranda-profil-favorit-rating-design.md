# Design: Restruktur Beranda + Profil + Favorit + Rating utama

Tanggal 2026-11-27. Approach (a) `book_favorites`. Rating tetap fitur utama.

## Intent / why
Beranda murni temukan buku; data pribadi di Profil; konsep berbeda jangan dicampur. Rating buku fitur utama.

## Grounding (kode nyata)
- `public.books` insert-only (INSERT+SELECT only). `reviews`. `library_entries` (WANT_TO_READ/READING/FINISHED). `book_tags`. `likes`(review). `comments`. `follows`. `public.profiles`. 
- Rating `/books/[id]`. My Library `/books/library`. Book Lists `/books/lists`. **Belum** halaman profil, **belum** favorit buku.

## Navbar
`BookRate`→`/` · `My Akun`→`/account` · `Logout`. Hapus Daftar Buku/Tambah/lists/Kategori/Goal/Kutipan. Tambah via pencarian Beranda. 

## Beranda `/`
hero + search + Booming/Terpopuler + Recommend(tren&ramai). Bukan data pribadi. 

## `/books/[id]`
detail + **RATING (kamu+rata-rata+ulasan)** + like/komentar + simpan BookList/MyLibrary/Favorit. 

## Profil `/account`
- **Riwayat dibaca**, 
- **Rating & Ulasan kamu**, 
- **Favorit**, 
- **Book List**, 
- (goals/quotes opsional). 

## Data
- `book_favorites(user_id, book_id, created_at, PK(user_id,book_id))`. `authenticated` SELECT+INSERT+DELETE + RLS own. 
- `library_entries`. 
- `reviews`. 
- `public.books`. 

## Favorit (a) orthogonal
Independen dari `library_entries`; tak mengubah status baca; `toggleFavorite`.

## Non-goals
Tidak ubah `public.books` insert-only; **hapus/edit buku koleksi (rusak 42501) diperbaiki**: hapus UI edit/hapus ATAU `GRANT UPDATE/DELETE+policy`. `/books/lists` kurasi `book_tags` dipindah profil (bukan hilang).

## Tahap
1. Navbar restructure. 
2. `/account`. 
3. `book_favorites`. 
4. Beranda booming/recommend. 
5. fix edit/hapus. 

## Honest
"Booming/tren" = popularity proxy (count reviews + OL/Google), bukan data Google 'trending'. `public.books` kosong. 
