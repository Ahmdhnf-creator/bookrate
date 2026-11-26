-- A16 debug: grant UPDATE + policy + trigger (read-only + rollback). Result LAST.
begin;
select
  has_table_privilege('authenticated','public.reviews','UPDATE')      as update_grant_table,
  has_table_privilege('authenticated','public.reviews','SELECT')      as select_grant_table,
  has_column_privilege('authenticated','public.reviews','deleted_at','UPDATE') as update_deleted_at_col,
  has_column_privilege('authenticated','public.reviews','user_id','UPDATE')    as update_userid_col,
  has_column_privilege('authenticated','public.reviews','updated_at','UPDATE') as update_updated_at_col;
reset role; reset request.jwt.claims; rollback;
