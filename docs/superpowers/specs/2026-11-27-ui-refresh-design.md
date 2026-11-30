# Design: Percantik Tampilan BookRate (UI Refresh)

Tanggal: 2026-11-27
Status: MENUNGGU APPROVAL
Keputusan: user menyerahkan penuh ke agent.

## Intent / Why

Semua 9 halaman BookRate sudah ditulis dengan class Tailwind
(`flex`, `text-4xl`, `min-h-screen`, `grid`, dst), tetapi **Tailwind tidak
terpasang di project** — tidak ada di `package.json`, tidak ada PostCSS
config, dan CSS hasil build cuma ~1,5 KB (isi `globals.css` saja).
Konsekuensinya semua class itu tidak berefek: halaman tampil polos
tanpa layout. Tujuan: fondasi styling jalan + tampilan rapi sekali jalan.

## Goals

- Tailwind v4 aktif → semua class yang sudah ada di 9 halaman langsung bekerja.
- Tampilan rapi & konsisten: layout terpusat, hierarki jelas, kartu buku dengan cover.
- Navigasi antar-halaman jelas (sekarang tidak ada nav bar).
- `bun run lint` / `typecheck` / `test` tetap hijau; tree bersih sebelum commit.

## Non-goals / Anti-goals

- Bukan redesign total identitas (warna dasar biru-putih tetap).
- Bukan tambah fitur baru (rating, review, dsb. tetap di plan lain).
- Bukan migrasi ke component library (shadcn/dll) — terlalu berat untuk ini.
- Tidak mengubah logika data/API sama sekali (hanya tampilan + import CSS).

## Constraints

- Next.js 16.4.6 + React 19; Tailwind v4 pakai `@tailwindcss/postcss`.
- Tailwind v4: konfigurasi lewat CSS (`@import "tailwindcss"`), tanpa `tailwind.config.js`.
- Biome lint format; test suite `bun run test` (next build penuh).
- `app/globals.css` sekarang punya variabel HSL + kelas manual (`.page`, `.button`)
  yang masih dipakai `login`/`home` — dipertahankan dulu agar tidak ada regresi,
  lalu dipangkas bila sudah tergantikan.

## Approaches (yang dipertimbangkan)

1. **Tailwind v4 via PostCSS (DIPILIH).** Semua class di kode sudah Tailwind —
   install `tailwindcss` + `@tailwindcss/postcss`, tambah `@import "tailwindcss"`
   di `globals.css`. Kode halaman nyaris tidak berubah, efek maksimal.
   Tradeoff: satu dependency baru.
2. **Tulis ulang CSS manual di `globals.css`.** Tanpa dependency, tapi harus
   menulis ratusan utility class secara manual — boros, mudah bentrok dengan
   class yang sudah ada di kode. Ditolak.
3. **Component library (shadcn/ui + Tailwind).** Paling rapi jangka panjang,
   tapi install besar + konvensi baru + banyak halaman ditulis ulang.
   Ditolak: berlebihan untuk kebutuhan sekarang.

**Keputusan: Approach 1.**

## How (yang dikerjakan)

1. Install `tailwindcss@4` + `@tailwindcss/postcss@4` (dev deps, root workspace).
2. Tambah `postcss.config.mjs` di `apps/web` dengan plugin `@tailwindcss/postcss`.
3. `apps/web/app/globals.css`: tambah `@import "tailwindcss';` di baris pertama,
   pertahankan variabel & kelas manual yang masih dipakai.
4. **Nav bar komponen** `apps/web/src/components/nav-bar.tsx` (server component):
   logo "BookRate" + link Daftar Buku / Tambah / Kategori / Goal / Kutipan + tombol
   logout. Dipakai di layout halaman utama (bukan halaman login).
5. Rapikan per halaman (hanya class/struktur JSX, tanpa ubah logika):
   - `/` & `/books`: header + grid kartu buku (cover `next/image`, judul, penulis).
   - `/books/new`: form pencarian tetap, tata letak rapi.
   - `/login`: form rapi, konsisten dengan nav-less layout.
   - `/books/[id]`, `edit`, `categories`, `goals`, `quotes`: konsisten
     (container, judul, jarak) — logika data tidak disentuh.
6. Verifikasi: `bun run lint`, `bun run typecheck`, `bun run test` hijau;
   revert `next-env.d.ts` bila berubah; tree bersih; commit per tahap.

## What's left to the builder

Eksekusi langkah 1–6 di atas dengan TDD untuk komponen baru bila ada
perilaku (nav link aktif), selebihnya perubahan presentasi murni
(cukup lint/typecheck/build sebagai bukti).

## Open questions

Tidak ada — user menyerahkan penuh.
