create or replace function public.handle_new_user() returns trigger
language plpgsql security definer as $$
declare
  v_username text;
begin
  v_username := coalesce(nullif(new.raw_user_meta_data ->> 'username', ''), 'user_' || substr(new.id::text, 1, 8));
  begin
    insert into public.profiles (id, username, display_name, avatar_url)
    values (
      new.id, v_username,
      coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), v_username),
      nullif(new.raw_user_meta_data ->> 'avatar_url', '')
    );
  exception when unique_violation then
    insert into public.profiles (id, username, display_name, avatar_url)
    values (
      new.id, v_username || '_' || substr(gen_random_uuid()::text, 1, 4),
      coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), v_username),
      nullif(new.raw_user_meta_data ->> 'avatar_url', '')
    );
  end;
  return new;
end $$;
alter function public.handle_new_user() set search_path = '';
