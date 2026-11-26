-- auth.uid() DI DALAM fungsi + dynamic execute, pola persis _t006_expect_true.
-- Jalankan SETELAH 001..005. Butuh >=1 baris public.profiles. 
begin;
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub": "' || (select id::text from public.profiles order by join_date, id limit 1) || '", "role": "authenticated"}',
  true);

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

select * from public._probe_inside();
drop function public._probe_inside();

reset role; reset request.jwt.claims;
rollback;
