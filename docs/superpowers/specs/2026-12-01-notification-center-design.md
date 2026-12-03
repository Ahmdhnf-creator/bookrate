# Notification center (gabung notifikasi + aktivitas) — design

## Intent & why
User meminta **Aktivitas Teman digabung ke fitur notifikasi**, dan **ikon notifikasi di kelompok kanan navbar**. Saat ini badge `unread` nempel di link Profil, dan `ActivityFeed` berdiri sendiri sebagai section homepage.

## Approaches
- **A (dipilih):** dropdown CSS-only dari ikon bell di navbar, berisi **Notifikasi** (tabel `notifications`) + **Aktivitas Teman** (tabel `activities` self+following); badge pindah ke bell; section ActivityFeed di home dihapus.
- B: halaman `/notifications` + tab — butuh route baru, di luar permintaan.
- C: bell shortcut saja, ActivityFeed tetap di home — bukan "gabung".

User bilang "langsung" → opt out; A dipakai.

## Goals / non-goals / anti-goals
- Goal: bell + badge unread di navbar kanan; klik → dropdown berisi notifikasi & aktivitas dengan link nyata; homepage tak lagi punya section Aktivitas Teman terpisah.
- Non-goal: tandai-sudah-dibaca, halaman notifikasi, filter/tab interaktif, realtime.
- Anti-goal: backend/DB/schema/Supabase change, dep baru, dummy data, fake link, fake icon.

## Constraints
- `notifications`/`activities` di luar Prisma schema → **`$queryRawUnsafe` dalam `withUserContext`** (RLS), bukan `tx.notifications`.
- Ikon: SVG inline `IconNotifikasi` (`aria-label`), pola `icons.tsx`; tanpa dep.
- Next16 server component; navbar='server'; dropdown `<details>/<summary>` CSS-only.
- Brand `readora`; kalem; `lint/typecheck/test/build` hijau; `git checkout -- apps/web/next-env.d.ts`.
- Test source-scan bun; RED→GREEN.

## How (builder calls)
1. `icons.tsx`: `IconNotifikasi` (bell SVG, label "Notifikasi").
2. Baru `apps/web/src/components/notification-center.tsx` (server): `getUserClaims`; `withUserContext`:
   - `select id, notification_type, actor_id, review_id, read, created_at from public.notifications where user_id=$1 order by created_at desc limit 10`
   - `select a.id, p.username, p.display_name, a.book_id, b.title, a.activity_type, a.created_at from public.activities a join public.profiles p on p.id=a.actor_id left join public.books b on b.id=a.book_id where a.actor_id=$1 or a.actor_id in (select following_id from public.follows where follower_id=$1) order by a.created_at desc limit 10`
   - map tipe → copy Indonesia; link `/books/...` & `/users/...`; empty state; `.catch(() => ({notifs:[],activities:[]}))`.
   - badge count `read=false` tetap di navbar (query sudah ada).
3. `navbar.tsx`: ganti badge dari Profil ke `<details>` bell; render `<NotificationCenter/>` di dalam dropdown; **hapus** `Profil{unread...}` → `Profil`.
4. `page.tsx`: hapus `<ActivityFeed/>` + import; test `homepage-assembly` di-update.
5. Verifikasi penuh + commit.

## Left to builder
Jumlah item 10; lebar dropdown 20rem; urutan Notifikasi dulu lalu Aktivitas.
