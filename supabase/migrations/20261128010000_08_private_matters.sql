create table public.matters (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  category text not null default 'other' check (category in ('housing', 'employment', 'family', 'criminal', 'traffic', 'consumer', 'other')),
  summary text not null default '' check (char_length(summary) <= 4000),
  evidence_notes text not null default '' check (char_length(evidence_notes) <= 4000),
  deadline date check (deadline between date '1900-01-01' and date '9999-12-31'),
  time_sensitive boolean not null default false,
  has_papers boolean not null default false,
  status text not null default 'open' check (status in ('open', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  revision bigint not null default 1
);

create index matters_owner_updated_idx on public.matters (owner_id, updated_at desc, id);

alter table public.matters enable row level security;

revoke all on public.matters from public, anon, authenticated;
grant select, delete on public.matters to authenticated;
grant insert (id, owner_id, title, category, summary, evidence_notes, deadline, time_sensitive, has_papers, status)
  on public.matters to authenticated;
grant update (title, category, summary, evidence_notes, deadline, time_sensitive, has_papers, status)
  on public.matters to authenticated;

create policy "Owners can read their matters" on public.matters for select to authenticated
  using (owner_id = (select auth.uid()));
create policy "Owners can create matters" on public.matters for insert to authenticated
  with check (owner_id = (select auth.uid()));
create policy "Owners can edit their matters" on public.matters for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "Owners can delete their matters" on public.matters for delete to authenticated
  using (owner_id = (select auth.uid()));

create function public.stamp_matter_update() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at := clock_timestamp();
  new.revision := old.revision + 1;
  return new;
end;
$$;

create trigger stamp_matter_update before update on public.matters
  for each row execute function public.stamp_matter_update();
revoke execute on function public.stamp_matter_update() from public, anon, authenticated;
