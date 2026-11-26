-- Konfirmasi policy reviews_update_own + trigger trg_reviews_activity + skenario A16.
-- Jalankan SETELAH 001..005. Butuh >=1 profile. Read-only + rollback.
begin;

-- 1) policy reviews_update_own APA YANG ADA DI DB sekarang
select policyname, cmd, qual as using_qual, with_check
from pg_policies where schemaname='public' and tablename='reviews'
order by policyname;

-- 2) trigger trg_reviews_activity ada?
select tgname, pg_get_triggerdef(oid) as def
from pg_trigger where tgrelid='public.reviews'::regclass and not tgisinternal;

reset role; reset request.jwt.claims; rollback;
