-- auth.uid() DI DALAM fungsi + dynamic execute, pola persis _t006_expect_true.
-- PERBAIKAN: fungsi dibuat sebagai postgres (sebelum `set local role authenticated`);
-- `authenticated` tidak boleh CREATE di schema public (42501).
-- Jalankan SETELAH 001..005. Butuh >=1 baris public.profiles.
begin;

create or replace function public._probe_inside() returns table(
  direct_matches boolean,
  inside_fn_matches boolean,
  dyn_matches boolean,
  uid_is_null boolean,
  claims_inside text
) language plpgsql as $$
declare v boolean;
begin
  direct_matches := auth.uid() = (select id from public.profiles order by join_date, id limit 1);
  uid_is_null := auth.uid() is null;
  claims_inside := current_setting('request.jwt.claims', true);
  inside_fn_matches := auth.uid() = (select id from public.profiles order by join_date, id limit 1);
  execute 'select auth.uid() = (select id from public.profiles order by join_date, id limit 1)' into v;
  dyn_matches := v;
  return next;
end $$;

set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub": "' || (select id::text from public.profiles order by join_date, id limit 1) || '", "role": "authenticated"}',
  true);

select * from public._probe_inside();

reset role; reset request.jwt.claims;
drop function if exists public._probe_inside();
rollback;
