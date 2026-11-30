do $$ begin create type public.friendship_status as enum ('pending','accepted'); exception when duplicate_object then null; end $$;

create table if not exists public.friendships (
  requester_id uuid not null references public.profiles (id) on delete cascade,
  addressee_id uuid not null references public.profiles (id) on delete cascade,
  status public.friendship_status not null default 'pending',
  created_at timestamptz not null default now(),
  primary key (requester_id, addressee_id),
  constraint friendships_no_self check (requester_id <> addressee_id)
);
create index if not exists friendships_addressee_idx on public.friendships (addressee_id);

alter table public.friendships enable row level security;
drop policy if exists friendships_select_own on public.friendships;
drop policy if exists friendships_insert_own on public.friendships;
drop policy if exists friendships_update_own on public.friendships;
drop policy if exists friendships_delete_own on public.friendships;
create policy friendships_select_own on public.friendships for select to authenticated using (requester_id = auth.uid() or addressee_id = auth.uid());
create policy friendships_insert_own on public.friendships for insert to authenticated with check (requester_id = auth.uid());
create policy friendships_update_own on public.friendships for update to authenticated using (addressee_id = auth.uid() or requester_id = auth.uid());
create policy friendships_delete_own on public.friendships for delete to authenticated using (requester_id = auth.uid() or addressee_id = auth.uid());

revoke all on table public.friendships from anon, authenticated;
grant select on table public.friendships to authenticated;
grant insert, update, delete on table public.friendships to authenticated;
