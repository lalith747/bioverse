create table public.research_libraries (
  owner_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  revision integer not null default 1 check (revision > 0),
  collections jsonb not null check (
    jsonb_typeof(collections) = 'array' and
    jsonb_array_length(collections) between 1 and 50 and
    octet_length(collections::text) <= 1000000
  )
);
alter table public.research_libraries enable row level security;
revoke all on public.research_libraries from public, anon, authenticated;
grant select, insert, update (revision, collections) on public.research_libraries to authenticated;
create policy own_library on public.research_libraries for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));
