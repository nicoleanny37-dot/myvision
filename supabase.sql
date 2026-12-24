-- Cole no SQL Editor do Supabase e clique em Run.
create table public.user_data (
  user_id uuid primary key references auth.users on delete cascade,
  data jsonb not null,
  updated_at bigint not null
);
create table public.user_images (
  user_id uuid not null references auth.users on delete cascade,
  ref text not null,
  data text not null,
  primary key (user_id, ref)
);
-- Cada pessoa só enxerga e altera as próprias linhas.
alter table public.user_data enable row level security;
alter table public.user_images enable row level security;
create policy "dono" on public.user_data for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "dono" on public.user_images for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update, delete on public.user_data, public.user_images to authenticated;
