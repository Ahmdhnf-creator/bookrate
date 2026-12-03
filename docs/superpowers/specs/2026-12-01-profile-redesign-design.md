# Profile redesign (My Akun + Profil Publik) — design

## Intent & why
User memberikan HTML/Tailwind profil full-color dan memilih **B**: `/account` dan `/users/[username]` keduanya diredeadain sesuai desain. Data & aksi existing tetap dipakai; HTML dipakai sebagai layout/token.

## Approaches
- A (ditolak user): hanya /account.
- **B (dipilih):** /account + /users/[username] pakai layout serupa; /account 5 tab + Edit Profile; publik 3 tab + Follow/Unfollow + filter PUBLIC.

## Goals / non-goals / anti-goals
- Goal: header band gradasi + ribbon, kartu identitas, 3 statistik, tab ikon (5/3) dengan `?section=`, grid buku, kartu ulasan, komentar dengan judul buku, empty state, footer profil sederhana.
- Non-goal: mengubah data/DB/schema/Supabase; tombol "Preview Empty" (demo-only) tidak dibuat; modal followers/following (pakai route nyata).
- Anti-goal: dummy data, gambar lh3.*, href="#", dependency baru, mengubah home/header/footer global.

## Constraints & keputusan
- Token `home-*` + font Playfair/DM Sans + Material Symbols sudah ada → pakai ulang.
- `BookCard` sudah `w-full`, caller atur lebar → aman untuk grid 2/3 kolom profil.
- Komponen bersama baru: `src/components/profile-header.tsx`, `profile-tabs.tsx`, `profile-section.tsx`, `profile-empty.tsx`, `profile-footer.tsx`.
- `/account`: 5 tab (`dibaca|booklist|ulasan|favorit|komentar`), default `dibaca`, section-only; data dari `profiles`, `follows`, `library_entries`, `reviews`, `book_favorites`, `comments`; **komentar perlu join ke `reviews` → `books`** untuk judul + href (raw SQL dalam `withUserContext`).
- `/account`: stat books read = FINISHED+READING; followers/following → link `/account/followers|following`; Edit Profile → `/account/edit`.
- `/users/[username]`: 3 tab (`dibaca|booklist|ulasan`), default `dibaca`, section-only; `visibility='PUBLIC'`; Follow/Unfollow via `followForm`; if isMe → Edit profil; stat → `/users/<username>/followers|following`.
- Tab sticky `top-16 z-30`; header global `z-50`.
- `/account/edit` + `profile-form` + `AvatarUpload` direstyle ringan dengan token `home-*` (tetap server action `updateProfile` + Storage `avatars`).
- Test source-scan RED→GREEN; update test lama jujur; lint/typecheck/test/build hijau.

## Left to builder
Jumlah komentar/ulasan maks 30 (sudah); empty copy dari HTML; warna per tab: blue/coral/yellow/pink/turquoise.
