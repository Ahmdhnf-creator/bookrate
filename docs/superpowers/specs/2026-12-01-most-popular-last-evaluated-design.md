# Most Popular + Last Evaluated di homepage — design

## Intent & why
User melaporkan homepage masih menampilkan `Booming`/`Recommend` (proxy Google Books) padahal layout yang dikirim meminta **Most Popular** + **Last Evaluated**. Root cause: `apps/web/app/page.tsx` memakai `searchBooksServer('subject:fiction')` & `('bestseller')`, bukan data penilaian BookRate.

## Approaches
- **A (dipilih):** dua section dari `public.reviews` aktif (DB) — `count(*)` untuk Most Popular, `max(updated_at)` untuk Last Evaluated — dirender `BookCard` dalam kontainer putih rounded + carousel panah. Tanpa halaman baru/dependency.
- B: cukup rename label Booming→Most Popular (sumber tetap Google Books) — **ditolak**: data tidak sesuai makna, user ingin layout & isi sesuai referensi.
- C: pindahkan logika `/books?sort=...` ke komponen bersama — lebih DRY tapi mengubah halaman katalog (di luar scope perbaikan ini).

User sudah memberi spesifikasi layout di awal + mengoreksi hasil → desain ini saya anggap disetujui (opt-out implisit dari tanya jawab).

## Goals / non-goals / anti-goals
- Goal: `Most Popular` & `Last Evaluated` tampil di home dengan data nyata, carousel horizontal + panah, judul + cover + penulis, link See All.
- Non-goal: mengubah `/books`, backend/DB/schema/Supabase, rating/review, carousel library.
- Anti-goal: dummy data, label palsu, hardcode judul, link kosong, dependency baru, gambar baru.

## Constraints
- `activities` issue sebelumnya selesai; fokus hanya 2 section ini.
- Akses DB via `withUserContext` + `$queryRawUnsafe` dengan **public viewer context** (UUID konstan) — tetap tunduk RLS (`reviews_select_active`, `books_select_public`), **bukan** `prisma` owner bypass.
- `reviews.deleted_at is null`; batasi 12 buku; urutan deterministik.
- Next16 server components; `BookCard` existing; kalem `readora`; `apps/web/AGENTS.md`.
- Verifikasi lint/typecheck/test/build apps-web.

## How (keputusan builder)
1. `apps/web/src/lib/public-context.ts` — `PUBLIC_VIEWER` (`sub` UUID nol, `role: 'anon'`) + helper `withPublicContext`.
2. `apps/web/src/components/book-carousel.tsx` (`'use client'`) — props `{title, href?, children}`; kontainer `bg-white rounded-2xl`; `<button type="button">` panah kiri/kanan (`scrollBy` smooth); area `flex overflow-x-auto snap-x`; `aria-label`.
3. `apps/web/app/page.tsx` — hapus query `subject:fiction`/`bestseller` + `picks`/`recommend`; query `mostPopular` & `lastEvaluated` via raw SQL; render dua `<BookCarousel>` dengan `BookCard` (book DB, `href: /books/{id}`), See All → `/books?sort=popular|evaluated`; empty state.
4. Test: `apps/web/tests/home-most-popular-evaluated.test.ts` + `apps/web/tests/book-carousel.test.ts`.

## Left to builder
Jumlah kartu 12, lebar kartu 40–48 (komponen carousel), fallback empty state.
