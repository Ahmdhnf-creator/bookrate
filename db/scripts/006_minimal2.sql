-- PROBE MINIMAL #2: sub dari public.profiles (TANPA temp table).
-- probe_authuid membuktikan ini bekerja. Bandingkan dengan 006_minimal (_tm_ids).
begin;
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub": "' || (select id::text from public.profiles order by join_date, id limit 1) || '", "role": "authenticated"}',
  true);
select
  (auth.uid() is not null)                                           as uid_not_null,
  (auth.uid() = (select id from public.profiles order by join_date, id limit 1)) as uid_matches_profile,
  current_setting('request.jwt.claims', true)                        as claims_raw;
reset role; reset request.jwt.claims;
rollback;
