-- profile_stats + trg_library_activity. Read-only + rollback.
begin;
select pg_get_viewdef('public.profile_stats'::regclass, true) as profile_stats_def;
select pg_get_functiondef('public.trg_library_activity()'::regprocedure) as trg_library_activity_def;
reset role; reset request.jwt.claims; rollback;
