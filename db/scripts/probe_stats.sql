-- profile_stats def (LAST result). Read-only + rollback.
begin;
select pg_get_viewdef('public.profile_stats'::regclass, true) as profile_stats_def;
reset role; reset request.jwt.claims; rollback;
