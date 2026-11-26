-- Konfirmasi policy reviews_update_own + trigger. Read-only + rollback.
begin;
select tgname, pg_get_triggerdef(oid) as def
from pg_trigger where tgrelid='public.reviews'::regclass and not tgisinternal;
select policyname, cmd, qual as using_qual, with_check
from pg_policies where schemaname='public' and tablename='reviews'
order by policyname;
reset role; reset request.jwt.claims; rollback;
