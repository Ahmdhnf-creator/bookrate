# Halaman `/notifications` (riwayat penuh) — design

## Intent & why
Dropdown bell saat ini hanya **10 notifikasi + 10 aktivitas**, tanpa pagination. Untuk riwayat besar, popup tidak cukup. User memilih **A (hybrid)**: popup tetap sebagai preview cepat, plus halaman penuh.

## Approaches
- **A (dipilih user):** popup preview + tombol "Lihat semua" → `/notifications` halaman penuh.
- B: bell langsung ke halaman (dropdown dihapus) — ditolak.
- C: popup dengan pagination — ditolak (sesak, aksesibilitas buruk).

## Goals / non-goals / anti-goals
- Goal: halaman `/notifications` berisi riwayat penuh; dropdown jadi preview ringkas + CTA ke halaman.
- Non-goal: tandai-sudah-dibaca, filter, realtime, backend/DB/schema/Supabase change, dep baru.
- Anti-goal: dummy data, link palsu, mengubah tabel, mengubah fitur existing.

## How (call saya)
- **Tab terpisah** (`?tab=notifikasi` default / `?tab=aktivitas`) — argumen: lebih mudah dipindai saat banyak item. Bisa diubah jadi linimasa gabungan kalau diminta.
- Halaman server component: `getUserClaims`; `withUserContext`; `$queryRawUnsafe`:
  - notifikasi: `where user_id=$1` + `left join profiles` + `left join reviews` → `book_id`, **order created_at desc limit 50**.
  - aktivitas: self+following, **limit 50**.
- Link nyata: notifikasi → `/books/<book_id>` (bukan review_id) + aktor → `/users/<username>`; aktivitas → buku/aktor.
- Empty state per tab.
- Dropdown `NotificationCenter`: 10 → **5 notifikasi + 5 aktivitas**; footer tombol **"Lihat semua notifikasi"** → `/notifications`.
- Navbar bell/badge tidak berubah.
- Test source-scan RED→GREEN; lint/typecheck/test/build.

## Constraints
- Tabel di luar Prisma schema → raw SQL dalam withUserContext (RLS).
- Next16 server component; kalem/readora; `await searchParams`; no fake link; no new dep.

## Left to builder
Jumlah 50 per tab; stylings kartu mengikuti pola dropdown; judul halaman "Notifikasi".
