-- ============================================================
-- Schema Supabase — App Pessoal (AgendaMaria)
-- Substitua 'email-autorizado@exemplo.com' pelo e-mail exclusivo
-- antes de executar no SQL Editor do Supabase.
-- ============================================================

create extension if not exists "pgcrypto";

-- Tabela de Projetos / Áreas
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  context text not null check (context in ('Faculdade', 'Igreja', 'Pessoal', 'Trabalho')),
  description text default '',
  archived boolean not null default false,
  created_at timestamptz not null default now()
);

-- Tabela de Atividades (Tarefas e Compromissos)
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null default 'tarefa' check (type in ('tarefa', 'compromisso')),
  title text not null,
  description text default '',
  due_date date,
  due_time text,
  context text not null default 'Faculdade' check (context in ('Faculdade', 'Igreja', 'Pessoal', 'Trabalho')),
  project_id uuid references public.projects(id) on delete set null,
  priority text not null default 'media' check (priority in ('baixa', 'media', 'alta')),
  repeat_rule text not null default 'none' check (repeat_rule in ('none', 'daily', 'weekdays', 'weekly', 'monthly')),
  reminders jsonb not null default '[]'::jsonb,
  status text not null default 'aberta' check (status in ('aberta', 'concluida', 'cancelada')),
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

-- Índices para performance
create index if not exists idx_projects_user on public.projects(user_id);
create index if not exists idx_activities_user_date on public.activities(user_id, due_date);
create index if not exists idx_activities_user_status on public.activities(user_id, status);

-- Row Level Security (RLS) travado exclusivamente no e-mail autorizado
alter table public.projects enable row level security;
alter table public.activities enable row level security;

drop policy if exists "Users manage own projects" on public.projects;
drop policy if exists "Only Maria Fernanda manages projects" on public.projects;
create policy "Only Maria Fernanda manages projects"
  on public.projects
  for all
  using (
    lower(coalesce(auth.jwt() ->> 'email', '')) = 'email-autorizado@exemplo.com'
    and auth.uid() = user_id
  )
  with check (
    lower(coalesce(auth.jwt() ->> 'email', '')) = 'email-autorizado@exemplo.com'
    and auth.uid() = user_id
  );

drop policy if exists "Users manage own activities" on public.activities;
drop policy if exists "Only Maria Fernanda manages activities" on public.activities;
create policy "Only Maria Fernanda manages activities"
  on public.activities
  for all
  using (
    lower(coalesce(auth.jwt() ->> 'email', '')) = 'email-autorizado@exemplo.com'
    and auth.uid() = user_id
  )
  with check (
    lower(coalesce(auth.jwt() ->> 'email', '')) = 'email-autorizado@exemplo.com'
    and auth.uid() = user_id
  );

-- Ativar Realtime para sincronizar instantaneamente entre celular, tablet e PC
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'activities'
  ) then
    alter publication supabase_realtime add table public.activities;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'projects'
  ) then
    alter publication supabase_realtime add table public.projects;
  end if;
end $$;
