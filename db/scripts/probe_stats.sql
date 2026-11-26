-- Konfirmasi profile_stats + trg_library_activity + skenario S01 & V08.
-- Jalankan SETELAH 001..005. Read-only + rollback.
begin;

-- definisi profile_stats
select pg_get_viewdef('public.profile_stats'::regclass, true) as profile_stats_def;

-- trigger trg_library_activity definisi
select pg_get_functiondef('public.trg_library_activity'::regprocedure) as trg_library_activity_def;

reset role; reset request.jwt.claims; rollback;
