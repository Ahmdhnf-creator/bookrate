-- Lihat nilai pg_proc.proconfig MENTAH + beberapa varian cek search_path kosong.
-- Jalankan SETELAH 001..005. Read-only.
select
  p.proname,
  p.prosecdef,
  p.proconfig as proconfig_raw,
  pg_get_userbyid(p.proowner) as owner,
  (p.proconfig @> array['search_path='])   as match_searchpath_eq,        -- check 007 sekarang
  (p.proconfig @> array['search_path=""']) as match_searchpath_dquote,    -- varian kosong-quote
  (p.proconfig @> array['search_path=']) is true as match_eq_true,
  coalesce(array_length(p.proconfig,1),0) as jumlah_konfig
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in ('set_updated_at','handle_new_user','library_entry_notes',
                    'trg_review_activity','trg_library_activity',
                    'trg_like_notification','trg_comment_notification','trg_follow_notification')
order by p.proname;

-- Contoh: apa yang disimpan Postgres untuk search_path kosong?
create or replace function public._probe_searchpath() returns void
language sql security definer as $$ select null $$;
alter function public._probe_searchpath() set search_path = '';
select p.proname, p.proconfig,
       (p.proconfig @> array['search_path='])    as eq_match,
       (p.proconfig @> array['search_path=""'])  as dquote_match
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname='_probe_searchpath';
drop function public._probe_searchpath();
