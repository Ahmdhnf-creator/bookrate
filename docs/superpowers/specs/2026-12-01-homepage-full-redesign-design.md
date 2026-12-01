# Homepage full redesign (Readora full-color) — design

## Intent & why
User memberikan HTML/Tailwind lengkap dan meminta **ubah total**: homepage + navbar + footer mengikuti desain itu. Sumber: kode HTML yang ditempel di chat (stitch-style). Data/integrasi BookRate tetap dipakai — HTML dipakai sebagai **layout & token**, bukan pengganti logika.

## Approaches
- **A (dipilih user "ubah total"):** implement penuh — token warna/tipografi baru, header & footer di root layout, 7 section home. Token lama kalem tetap ada untuk halaman lain; komponen home/header/footer memakai token `home-*` atau nilai eksplisit. Font Playfair Display + DM Sans via `<link>` Google Fonts (bukan npm dep). Ikon Material Symbols via font link (bukan npm dep), fallback SVG bila perlu.
- B: home saja — ditolak (header/footer tak serasi).
- C: tanpa font eksternal — ditolak (tipografi jadi tidak sesuai).

## Goals / non-goals / anti-goals
- Goal: struktur, warna, spacing, tipografi, dan komponen persis sesuai HTML: header sticky h-16, hero navy+search kuning+chips, Most Popular, Last Evaluated (turquoise-soft), Book Categories (8 kartu), Novel Series (sapphire + 4 tab), Community (yellow-soft), Footer navy.
- Non-goal: mengubah data/DB/schema/Supabase, mengubah halaman lain (kecuali header/footer global), menambah npm dependency, pagination.
- Anti-goal: dummy data, rating/jumlah review palsu, link kosong (`#`), gambar remote `lh3.googleusercontent.com` (tidak di remotePatterns), pakai Tailwind CDN script.

## Constraints & keputusan builder
- Warna dari HTML → `@theme` token baru bernama `home-*`: purple #8957D8, pink #F078A8, blue #4D9DE0, yellow #F5C542, orange #F28C45, red #E85D75, mint #50BFA5, green #75B84A, lavender #B69AE8, coral #FF796C, turquoise #35BFC4, cream #FFF5E6, deep-navy #1D243B, deep-sapphire #1B3A5C, sapphire-container #274F7A, soft variants + on-* text, dark-text #1F2233, secondary-text #5A5F75, outline #E6DCCB, surface-container-* .
- Font: `font-display`/`font-headline` = Playfair Display; `font-title`/`font-body`/`font-label` = DM Sans; `<link>` di `layout.tsx`. Material Symbols Outlined via Google Fonts link + CSS rule `.material-symbols-outlined`.
- Ukuran: max-w-7xl, h-16 header, py-16 section, py-20 hero/series/community, card w-56 sm:w-60, rounded-md 12px, gap-6, border-t-4 warna.
- Data nyata: Most Popular/Last Evaluated dari query DB yang ada + **tambah avg(rating) & count(rating)** dari `reviews`; kartu menampilkan ★ + angka + "(N ulasan)" dari DB. Kategori → `/books?q=<genre>` (route nyata). Serial → `searchBooksServer` per judul serial + tab via `?series=` (server navigation, tanpa JS kustom); teks editorial serial (judul/penulis/desc) dari spec, **tanpa angka rating statis**.
- Aset lokal: `baner hero.png`, `bumi series.png`, `logo.png` — tidak pakai URL gambar dari HTML.
- Header: nav 3 link, bell + badge unread + popover (NotificationCenter), Friends dropdown, profil pill avatar+username, Logout form, mobile drawer. z-50 (bug lama).
- Footer: grid 12 kolom, 4 grup, bawah "© {tahun} Readora. All rights reserved." + "A joyful, full-color home for readers."
- Test source-scan RED→GREEN; update test lama yang berubah (jujur); lint/typecheck/test/build hijau; `git checkout -- apps/web/next-env.d.ts`.

## Left to builder
Jumlah kartu 12, serial 4 tab, kategori 8 kartu; warna border kartu popular dirotasi dari palet; badge genre tidak dibuat (tidak ada data genre per buku) — diganti jumlah ulasan nyata.
