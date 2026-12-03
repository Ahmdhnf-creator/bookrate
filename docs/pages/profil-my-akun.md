# Halaman Profil / My Akun — penjelasan detail

Dokumen ini menjelaskan **secara teks** apa yang ada di halaman profil, dari kode yang benar-benar berjalan. Sumber: `apps/web/app/account/page.tsx`, `apps/web/app/account/edit/page.tsx`, `apps/web/app/account/actions.ts`, `apps/web/src/components/{avatar-upload,book-card,icons}.tsx`, `apps/web/app/users/[username]/page.tsx`, `packages/db/schema.prisma`.

---

## 1. Dua halaman profil

| Route | Siapa | Page | Filter data |
|---|---|---|---|
| `/account` | **Diri sendiri** (My Akun) | `apps/web/app/account/page.tsx` | **semua data milik sendiri**, tanpa filter `PUBLIC` |
| `/users/[username]` | **Orang lain / publik** | `apps/web/app/users/[username]/page.tsx` | **hanya entri `visibility='PUBLIC'`** |

Keduanya memakai layout serupa (header + nav ikon + section), tapi beda pada data yang terlihat dan adanya tombol Follow/Edit.

---

## 2. `/account` — My Akun (profil sendiri)

### 2.1 Akses
- Server component. `const session = await getUserClaims()`; kalau **tidak ada session → `return null`** (halaman kosong, tidak redirect).
- Semua query dijalankan di dalam `withUserContext(session, async (tx) => ...)` dengan peran `authenticated` + JWT claims (RLS aktif).

### 2.2 Header (bagian atas)
- **Avatar**: bulat, `h-24 w-24` di mobile → `h-36 w-36` di desktop (`sm:`). Kalau `profile.avatar_url` ada → `<img src=...>`; kalau tidak → placeholder abu-abu (`bg-gray-200`) dengan `aria-hidden="true"`.
- **Username** (`profile.username`, fallback teks "My Akun"), font besar, font-weight normal.
- Tombol **"Edit profil"** → `/account/edit` (abu-abu muda, rounded-2xl).
- **Statistik** 3 angka (font 14px):
  - `<b>{read.length}</b> dibaca` — jumlah entri `library_entries` dengan status `FINISHED` **atau** `READING`.
  - `<a href="/account/followers"><b>{followers}</b> pengikut</a>` — `follows.count` dengan `following_id = saya` (jumlah orang yang mengikuti saya).
  - `<a href="/account/following"><b>{following}</b> diikuti</a>` — `follows.count` dengan `follower_id = saya` (jumlah orang yang saya ikuti).
- **Nama tampilan** (`profile.display_name`, fallback username) + **bio** (`profile.bio`, hanya dirender kalau tidak null).

### 2.3 Nav kategori (ikon, tanpa teks)
Baris horizontal di bawah header, center, `gap-6`, border atas tipis. Lima tautan, tiapnya SVG inline `h-6 w-6` dengan `aria-label` + `title` (aksesibilitas) — **warna abu-abu muda (`text-gray-400`) kalau tidak aktif, hitam (`text-gray-900`) kalau aktif**:

| Ikon | Fungsi | `aria-label` | Tujuan |
|---|---|---|---|
| Book open | Buku dibaca | Buku Dibaca | `/account?section=dibaca` |
| List + centang | Book List | Book List | `/account?section=booklist` |
| Bintang | Ulasan | Ulasan | `/account?section=ulasan` |
| Hati | Favorit | Favorit | `/account?section=favorit` |
| Gelembung bicara | Komentar | Komentar | `/account?section=komentar` |

Komponen: `IconDibaca`, `IconBookList`, `IconUlasan`, `IconFavorit`, `IconKomentar` di `src/components/icons.tsx` (SVG `viewBox 0 0 24 24`, stroke currentColor, 1.8px, ujung bulat).

### 2.4 Cara kerja section-only (`?section=`)
- `searchParams: Promise<{ section?: string }>` (Next 16 → **di-await**).
- `const section = sectionParam ?? 'dibaca'` → **default = Dibaca**.
- Setiap section dirender hanya jika `(section === nama)` — jadi **selalu satu section yang tampil penuh**, tidak pernah semua sekaligus. (Baris kode masih memakai pola `(!section || section === 'x')`, tapi karena `section` selalu terisi default, cabang `!section` tidak pernah aktif.)
- Klik ikon = navigasi ke URL dengan `?section=...`, halaman render ulang, section lain hilang.

### 2.5 Isi tiap section

**A. Buku Dibaca (`?section=dibaca`)**
- Sumber: `library_entries.findMany({ where: { user_id: saya }, orderBy: { updated_at: 'desc' } })`, lalu difilter `status === 'FINISHED' || status === 'READING'`.
- Judul: **"Buku Dibaca (n)"**, `n = read.length`.
- Grid **3 kolom** (`grid-cols-3`, gap 1 mobile / 3 desktop) berisi `BookCard`: cover, judul, penulis, klik → `/books/<id>`.
- Kosong → teks abu-abu **"Kosong."**

**B. Book List (`?section=booklist`)**
- Sumber: entri `library_entries` yang sama, difilter `status === 'WANT_TO_READ'`.
- Judul **"Book List (n)"**, grid 3 kolom `BookCard`, empty state "Kosong."
- Artinya "Book List" di sini = **daftar buku yang mau dibaca**, bukan list kurasi bertag (list kurasi ada di `/books/lists`).

**C. Ulasan (`?section=ulasan`)**
- Sumber: `reviews.findMany({ where: { user_id: saya, deleted_at: null }, orderBy: { created_at: 'desc' }, take: 30 })`.
- Judul **"Ulasan (n)"**.
- Grid 1 kolom (2 di desktop) kartu putih rounded: **★ rating** warna amber (`toFixed(1)`), judul ulasan (kalau ada), isi dibatasi 2 baris (`line-clamp-2`), seluruh kartu = link ke `/books/<book_id>`.
- Kosong → **"Belum ada ulasan."**

**D. Favorit (`?section=favorit`)**
- Sumber: `book_favorites.findMany({ where: { user_id: saya } })` — dibungkus `try/catch` agar gagalnya tidak menggagalkan halaman.
- Judul **"Favorit (n)"**, grid 3 kolom `BookCard` (book_id dipetakan ke `{id, book_id}`).
- Kosong → "Kosong."

**E. Komentar (`?section=komentar`)**
- Sumber: `comments.findMany({ where: { user_id: saya }, orderBy: { created_at: 'desc' }, take: 30 })`.
- Judul **"Komentar (n)"**, tiap komentar = paragraf dalam kartu putih rounded, teks abu-abu 14px.
- Kosong → "Belum ada komentar."

### 2.6 Pengambilan data buku (shared)
Semua `book_id` dari library + review + favorit digabung dalam `Set`, lalu `Promise.all(t x.books.findUnique({id}))` — hasilnya disimpan di `Map<id, book>`. `BookCard` hanya dirender kalau bukunya ketemu. Ini menghindari N+1 query per kartu.

Failsafe: kalau seluruh `withUserContext` gagal (misalnya RLS/DB error), komponen memakai data kosong `{profile:null, followers:0, ..., books: new Map()}` sehingga halaman tetap dirender (tidak crash).

---

## 3. `/account/edit` — Edit profil

- Server component: `getUserClaims` → `withUserContext` → `profiles.findUnique({id: saya})`, lalu merender `PageHeader` (judul "Edit Profil", subtitle "Nickname + foto profil") + `<ProfileForm display_name username avatar_url />`.
- `ProfileForm` (client) berisi input:
  - **Nickname / display name** (`display_name`),
  - **Username**,
  - **Avatar** via `AvatarUpload` (lihat bawah).
- Submit → server action **`updateProfile(formData)`** (`app/account/actions.ts`, `'use server'`):
  - `getUserClaims()`; kalau null → `{status:'unauthenticated'}`.
  - `display_name` → trim + `slice(0,100)`; `username` → trim; `avatar_url` → trim atau `null`.
  - Validasi: username **3–30 karakter** (mengikuti constraint DB `profiles_username_len`) → kalau tidak valid `{status:'invalid'}`.
  - `withUserContext`: `profiles.update({ where: { id: claims.sub }, data: { display_name: display_name||null, username, avatar_url, updated_at: new Date() } })`.
  - `revalidatePath('/account')` + `revalidatePath('/account/edit')`, return `{status:'saved'}`.

### 3.1 AvatarUpload (client component)
Dua jalur upload:
1. **Kamera in-app**: `navigator.mediaDevices.getUserMedia` → `<video>` live → tombol jepret → `<canvas>` → `File/Blob`. Ada fallback `<input type="file" capture>` di mobile. Perlu izin kamera.
2. **Galeri**: `<input type="file" accept="image/*">` (tanpa `capture`).

Alur upload: file/Blob → pratinjau lokal (`URL.createObjectURL`) → **Supabase Storage bucket `avatars`** (browser client dengan `NEXT_PUBLIC_SUPABASE_URL` + publishable key) → URL publik disimpan ke `avatar_url` lewat `updateProfile`. State: `busy`, `error`, `preview`, `cameraOn`; stream dimatikan saat selesai.

---

## 4. `/users/[username]` — Profil publik (orang lain)

**Bedanya dengan `/account`:**
- Query profile: `profiles.findFirst({ where: { username } })` — kalau tidak ada → teks **"Pengguna tidak ditemukan."**
- Tombol di header: **Follow / Unfollow** (`followForm` server action; cek `iFollow` dari `follows.findUnique({follower_id_following_id})`), atau **Edit profil** kalau yang dibuka adalah diri sendiri. Follow **langsung**, tanpa permintaan/accept.
- Statistik dibaca/pengikut/diikuti sama seperti `/account`, tapi link ke `/users/<username>/followers|following`.
- Nav kategori & section hanya **3**: Buku Dibaca, Book List, Ulasan.
- **Filter privasi**: `library_entries.findMany({ where: { user_id: id, visibility: 'PUBLIC' } })` — entri PRIVATE tidak terlihat siapa pun selain pemiliknya (dan pemilik melihatnya di `/account`).
- Ulasan tetap difilter `deleted_at: null`.
- Default section juga `dibaca`, klik header → `?section=...` → hanya section itu.

---

## 5. Halaman terkait profil

- `/account/followers` — daftar **pengikut** saya.
- `/account/following` — daftar orang yang **saya ikuti**.
- `/users/[username]/followers`, `/users/[username]/following` — versi publik untuk profil orang lain.
- Komponen `UserList` dipakai untuk merender daftar user (avatar, username, nickname, link profil).
- `/users` — pencarian user (query `profiles` OR username/display_name `contains`, case-insensitive, maks 20).
- `/friends` — daftar teman (dari `follows` milik sendiri) + pencarian user lain.

---

## 6. Ringkasan alur data (1 kalimat per bagian)
- Header & statistik: `profiles` + 2x `follows.count` + `library_entries`.
- Dibaca/Book List: `library_entries` (status) → `books` lewat Map.
- Ulasan: `reviews` aktif (`deleted_at: null`, maks 30).
- Favorit: `book_favorites` (max 30 tidak ada; semua).
- Komentar: `comments` (maks 30).
- Edit: `updateProfile` → `profiles.update` → `revalidatePath`.
- Avatar: kamera/galeri → Supabase Storage `avatars` → `avatar_url`.
- Publik: `visibility='PUBLIC'` + tombol follow.

---

## 7. Yang **tidak** ada di profil
- Tidak ada tab "Semua" —.section-only, satu kategori per tampilan.
- Tidak ada halaman edit review (kecuali hapus ulasan di halaman buku).
- Tidak ada notifikasi di dalam profil (notifikasi ada di navbar/`/notifications`).
- Tidak ada "Koleksi Kamu" di homepage — sekarang hanya di profil ini.
