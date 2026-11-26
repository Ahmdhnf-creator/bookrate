-- PROBE MINIMAL (Gate V2 debug): tanpa seluruh harness 006.
-- Tujuan: konfirmasi `_t006_ids`-style tabel temp readable sbg authenticated
-- + auth.uid() mapping, dengan grant EARLY. Jalankan SETELAH 001..005.
begin;

create table public._tm_ids(k text primary key, v uuid not null);
insert into public._tm_ids values
  ('a', (select id from public.profiles order by join_date, id limit 1)),
  ('b', (select id from public.profiles order by join_date, id offset 1 limit 1));

-- grant EARLY (seperti perbaikan di 006)
grant select on public._tm_ids to authenticated;

set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub": "' || (select v::text from public._tm_ids where k = 'a') || '", "role": "authenticated"}',
  true);

select
  (select v::text from public._tm_ids where k = 'a')                 as tmp_value_readable,
  ((select v from public._tm_ids where k = 'a') is not null)         as tmp_not_null,
  (auth.uid() is not null)                                           as uid_not_null,
  (auth.uid() = (select v from public._tm_ids where k = 'a'))        as uid_matches_tmp,
  (auth.uid() = (select id from public.profiles order by join_date, id limit 1)) as uid_matches_profile,
  current_setting('request.jwt.claims', true)                        as claims_raw;

reset role; reset request.jwt.claims;
rollback;
