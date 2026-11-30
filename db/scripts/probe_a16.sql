-- A16 REAL test: update soft-delete sbg authenticated + catch 42501. read-only + rollback.
begin;

-- helper (postgres, bukan security definer; dipanggil sbg authenticated)
create or replace function public._probe_a16_update(p_rev uuid)
returns table(ok boolean, errstate text, msg text, uid_not_null boolean, deleted_was_null boolean, uid_matches_user boolean)
language plpgsql as $$
begin
  ok := false; errstate := null; msg := null; uid_not_null := (auth.uid() is not null); uid_matches_user := null;
  deleted_was_null := (select deleted_at is null from public.reviews where id = p_rev);
  uid_matches_user := (auth.uid() = (select user_id from public.reviews where id = p_rev));
  update public.reviews set deleted_at = now() where id = p_rev;
  ok := true; return next; return;
exception when others then
  errstate := SQLSTATE; msg := SQLERRM; return next; return;
end $$;

-- fixture sbg postgres
create temp table _p16(rev uuid);
insert into _p16
select r.id from public.reviews r limit 0;  -- placeholder no-op

do $$
declare v_user uuid; v_book uuid; v_rev uuid;
begin
  select id into v_user from public.profiles order by join_date, id limit 1;
  insert into public.books (google_books_id, title, authors) values ('probe-a16','p',array['x']) returning id into v_book;
  insert into public.reviews (user_id, book_id, rating) values (v_user, v_book, 4.0) returning id into v_rev;
  perform set_config('t006.review', v_rev::text, true);
end $$;

set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub": "' || (select id::text from public.profiles order by join_date, id limit 1) || '", "role": "authenticated"}', true);

select * from public._probe_a16_update(current_setting('t006.review', true)::uuid);

reset role; reset request.jwt.claims; rollback;
