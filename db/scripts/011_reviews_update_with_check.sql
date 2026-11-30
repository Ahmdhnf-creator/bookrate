-- ================================================================ 011
-- PATCH: reviews_update_own tanpa WITH CHECK (penyebab A16 gagal 42501)
--
-- Masalah: policy di DB dibuat oleh versi lama skrip TANPA klausul WITH CHECK.
-- Dalam PostgreSQL, jika UPDATE policy tidak punya WITH CHECK, klausul USING
-- juga diterapkan ke baris HASIL (new row). Klausul USING mensyaratkan
-- "deleted_at IS NULL", sehingga soft-delete (UPDATE yang MENGISI deleted_at)
-- selalu ditolak:
--   42501: new row violates row-level security policy for table "reviews"
-- Ini menjatuhkan A16 beserta cascade A17, A18, A19, P05.
--
-- Perbaikan: buat ulang policy dengan WITH CHECK eksplisit — baris baru hanya
-- wajib milik pemilik; deleted_at bebas diisi (soft-delete diizinkan).
-- USING tetap membatasi baris LAMA: hanya review aktif milik sendiri.

drop policy if exists "reviews_update_own" on public.reviews;

create policy "reviews_update_own"
on public.reviews
for update
using (
  user_id = (select auth.uid())
  and deleted_at is null
)
with check (user_id = (select auth.uid()));
