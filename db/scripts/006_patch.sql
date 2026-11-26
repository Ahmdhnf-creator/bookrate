-- Patch Gate V2 tanpa perlu ulang 001..005.
-- Jalankan SETELAH 006_cleanup.sql, sebelum 006. Idempoten.

-- A12: policy `follows_insert_own` lama (dengan follower_id <> following_id)
-- tidak di-update oleh `if not exists` di 004. Drop + recreate tanpa itu,
-- agar self-follow lolos RLS lalu DB constraint `follows_no_self` -> 23514.
drop policy if exists "follows_insert_own" on public.follows;
create policy "follows_insert_own"
  on public.follows
  for insert
  with check (follower_id = (select auth.uid()));

-- pastikan constraint tetap ada
do $$
begin
  if not exists (select 1 from pg_constraint
                 where conname = 'follows_no_self'
                   and connamespace = 'public'::regnamespace) then
    alter table public.follows
      add constraint follows_no_self check (follower_id <> following_id);
  end if;
end $$;
