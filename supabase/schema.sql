-- Tablas
create table if not exists roadmaps (
  id bigserial primary key,
  user_id uuid references auth.users(id) on delete cascade,
  nombre text not null,
  estructura jsonb not null,
  created_at timestamptz default now()
);

create table if not exists roadmap_progress (
  id bigserial primary key,
  roadmap_id bigint references roadmaps(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  paso_id text not null,
  completado boolean default false,
  updated_at timestamptz default now(),
  unique (roadmap_id, paso_id, user_id)
);

-- RLS
alter table roadmaps enable row level security;
alter table roadmap_progress enable row level security;

create policy "Usuario solo accede a sus rutas" on roadmaps
for select using (user_id = auth.uid());

create policy "Usuario crea sus rutas" on roadmaps
for insert with check (user_id = auth.uid());

create policy "Usuario actualiza/borra sus rutas" on roadmaps
for all using (user_id = auth.uid());

create policy "Usuario solo gestiona su progreso" on roadmap_progress
for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- trigger updated_at
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_progress_updated on roadmap_progress;
create trigger trg_progress_updated
before update on roadmap_progress
for each row execute procedure set_updated_at();
