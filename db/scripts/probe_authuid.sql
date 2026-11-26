-- Konfirmasi auth.uid() di bawah pola sesi persis seperti 006.
-- Jalankan SETELAH 001..005. Butuh >=1 baris public.profiles.
begin;
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub": "' || (select id::text from public.profiles order by join_date, id limit 1) || '", "role": "authenticated"}',
  true);

select
  current_setting('request.jwt.claims', true)            as jwt_claims_raw,
  current_setting('request.jwt.claim.sub', true)         as jwt_sub_legacy,
  (select id::text from public.profiles order by join_date, id limit 1) as profile_sub,
  auth.uid()                                             as auth_uid_value,
  (auth.uid() is null)                                   as auth_uid_is_null,
  (auth.uid() = (select id from public.profiles order by join_date, id limit 1)) as auth_uid_matches;

reset role; reset request.jwt.claims;
rollback;
