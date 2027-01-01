-- Planner 2027: rode uma vez no SQL Editor do Supabase. Não mexe na tabela do My Vision.
create table if not exists public.planner_registros (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  colecao text not null,
  id text not null,
  dados jsonb not null,
  apagado boolean not null default false,
  atualizado_em timestamptz not null,
  recebido_em timestamptz not null default now(),
  primary key (user_id, colecao, id)
);

alter table public.planner_registros enable row level security;

drop policy if exists "dona le" on public.planner_registros;
drop policy if exists "dona cria" on public.planner_registros;
drop policy if exists "dona altera" on public.planner_registros;
create policy "dona le" on public.planner_registros for select using (auth.uid() = user_id);
create policy "dona cria" on public.planner_registros for insert with check (auth.uid() = user_id);
create policy "dona altera" on public.planner_registros for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- marca a hora em que o servidor recebeu, para a sincronização não perder nada
create or replace function public.planner_recebido() returns trigger language plpgsql as $$
begin
  -- um aparelho que ficou sem internet não sobrescreve uma alteração mais nova
  if tg_op = 'UPDATE' and new.atualizado_em < old.atualizado_em then return null; end if;
  new.recebido_em := now(); return new;
end $$;
drop trigger if exists planner_recebido on public.planner_registros;
create trigger planner_recebido before insert or update on public.planner_registros
  for each row execute function public.planner_recebido();

create index if not exists planner_sinc on public.planner_registros (user_id, recebido_em);
