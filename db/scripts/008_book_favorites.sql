-- Favorit buku (approach a; orthogonal). public.book_favorites PK(user_id,book_id).
create table if not exists public.book_favorites (
  user_id    uuid not null references public.profiles (id) on delete cascade,
  book_id    uuid not null references public.books (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, book_id)
);
create index if not exists book_favorites_book_idx on public.book_favorites (book_id);

alter table public.book_favorites enable row level security;
drop policy if exists book_favorites_select_own on public.book_favorites;
drop policy if exists book_favorites_insert_own on public.book_favorites;
drop policy if exists book_favorites_delete_own on public.book_favorites;
create policy book_favorites_select_own on public.book_favorites for select to authenticated using (user_id = auth.uid());
create policy book_favorites_insert_own on public.book_favorites for insert to authenticated with check (user_id = auth.uid());
create policy book_favorites_delete_own on public.book_favorites for delete to authenticated using (user_id = auth.uid());

revoke all on table public.book_favorites from anon, authenticated;
grant select on table public.book_favorites to anon, authenticated;
grant insert, delete on table public.book_favorites to authenticated;
