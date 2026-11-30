# Aktivitas sosial + badge notifikasi — design

## Intent & why
Data `activities`/`notifications` sudah diisi trigger DB (`005`) tapi tak pernah dipakai UI. Ini mengisi celah "social reading": pengguna melihat apa yang dibaca/dinilai diri sendiri + orang yang diikuti, dan tahu ada notifikasi baru.

## Approaches
- **A (dipilih):** feed aktivitas di homepage (diri sendiri + following) + badge jumlah notifikasi belum dibaca di navbar. Tanpa halaman baru.
- B: halaman `/activity` penuh + tab notifikasi — lebih lengkap, biaya UI lebih besar.
- C: notifikasi saja — kecil, tapi kurang "feed".

User bilang "langsung" → opt out; rekomendasi A dipakai.

## Goals / non-goals / anti-goals
- Goal: tampilkan ≤10 aktivitas terbaru (self+following) di home; badge `read=false` di navbar.
- Non-goal: halaman notifikasi, tandai-dibaca, filter, infinite scroll, push notif.
- Anti-goal: tabel baru, Prisma model baru, backend/schema/Supabase change, dummy data, link palsu.

## Constraints
- `activities`/`notifications` **tidak ada di `schema.prisma`** → **`$queryRawUnsafe`** di dalam `withUserContext(claims, ...)`.
- RLS: `activities` SELECT authenticated (007 #27); `notifications` SELECT + UPDATE(read).
- `activity_type`: `BOOK_ADDED, BOOK_STARTED, BOOK_FINISHED, REVIEW_CREATED, RATING_CREATED, READING_PROGRESS_UPDATED`.
- `notification_type`: `NEW_FOLLOWER, REVIEW_LIKED, REVIEW_COMMENTED`.
- Tabel SQL `owner=postgres`, **jangan diubah**.
- Next16 server component; kalem tokens; `readora`.
- Verifikasi: lint/typecheck/test/build apps-web.

## How
1. `apps/web/src/components/activity-feed.tsx` (server, props none): `getUserClaims`; `withUserContext` → `$queryRawUnsafe` join `profiles`+`books`; filter `actor_id = claims.sub OR actor_id IN (follows...)`; `order by created_at desc limit 10`; map tipe ke copy Indonesia; link ke `/books/<id>` / `/users/<username>`; state kosong "Belum ada aktivitas.".
2. `apps/web/src/components/navbar.tsx`: `unread` via `$queryRawUnsafe` count; badge di link **Profil** (`Profil (n)`), failsafe 0.
3. `apps/web/app/page.tsx`: render `<ActivityFeed />` setelah Recommend sebelum `<PersuasiveSection />`.
4. Test: `apps/web/tests/activity-feed.test.ts`.

## Left to builder
Mapping label, styling kartu, batas 10. (Saya putuskan: 10, kalem, ringkas.)
