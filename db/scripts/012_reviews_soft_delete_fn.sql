-- ================================================================ 012
-- Soft-delete review sendiri via fungsi SECURITY DEFINER.
--
-- LATAR (ditemukan empiris + dokumentasi PG 17, Table 308 "Policies Applied
-- by Command Type", UPDATE baris: SELECT/ALL policy USING = "filter existing
-- row & check new row" ketika read access diperlukan — mis. WHERE yang
-- merefer kolom; "check" = ERROR 42501, bukan silent):
--
--   Tabel reviews memiliki SELECT policy `deleted_at IS NULL`. UPDATE biasa
--   `update reviews set deleted_at = now() where id = ...` oleh pemilik
--   DITOLAK (42501 "new row violates row-level security policy for table
--   reviews"), karena new row (deleted_at terisi) GAGAL di-check terhadap
--   SELECT policy. Syarat "SELECT=tersembunyi-kalau-terhapus" (A17) dan
--   "pemilik boleh soft-delete" (A16) KONTRADIKTIF untuk UPDATE mentah.
--
--   Keamanan tidak diturunkan: fungsi di bawah ber-owner, SECURITY DEFINER,
--   menolak kalau bukan pemilik (user_id = auth.uid()), search_path kosong,
--   execute ditarik dari anon. (Meniru pola public.library_entry_notes.)
--
--   007: reviews tetap TANPA policy DELETE & TANPA grant DELETE
--   (hanya soft-delete); kriteria itu tidak berubah.

create or replace function public.soft_delete_review(p_review_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.reviews
  set deleted_at = now()
  where id = p_review_id
    and user_id = (select auth.uid())
    and deleted_at is null;
end;
$$;

revoke all on function public.soft_delete_review(uuid) from public;
revoke execute on function public.soft_delete_review(uuid) from anon;
grant execute on function public.soft_delete_review(uuid) to authenticated;
