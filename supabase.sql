-- Rode no SQL Editor do Supabase. Cria uma tabela nova, separada do app antigo.
create table if not exists public.planner_data (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at bigint not null
);
alter table public.planner_data enable row level security;
-- cada pessoa só lê e grava a própria linha
drop policy if exists "planner_proprio" on public.planner_data;
create policy "planner_proprio" on public.planner_data
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
grant select, insert, update, delete on public.planner_data to authenticated;
revoke all on public.planner_data from anon;
