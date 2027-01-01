-- Zjeb-any Quiz: jednorazowa konfiguracja bazy (wklej całość w Supabase → SQL Editor → Run)
create table if not exists public.docs (
  coll text not null,
  id text not null,
  data jsonb not null,
  updated_at timestamptz default now(),
  primary key (coll, id)
);
alter table public.docs enable row level security;
grant select, insert, update, delete on public.docs to authenticated;
drop policy if exists "zalogowany wszystko" on public.docs;
create policy "zalogowany wszystko" on public.docs for all to authenticated using (true) with check (true);

insert into storage.buckets (id, name, public) values ('images', 'images', true)
  on conflict (id) do update set public = true;
drop policy if exists "zalogowany wgrywa" on storage.objects;
create policy "zalogowany wgrywa" on storage.objects for insert to authenticated with check (bucket_id = 'images');
drop policy if exists "zalogowany usuwa" on storage.objects;
create policy "zalogowany usuwa" on storage.objects for delete to authenticated using (bucket_id = 'images');
drop policy if exists "zalogowany widzi" on storage.objects;
create policy "zalogowany widzi" on storage.objects for select to authenticated using (bucket_id = 'images');
