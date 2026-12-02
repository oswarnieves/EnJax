-- Mi Plan Jax — esquema inicial
-- Ejecutar en Supabase: SQL Editor → pegar → Run (o `supabase db push`).

-- ───────────────────────── Planes ─────────────────────────
create table public.plans (
  id text primary key,
  name text not null,
  max_projects int not null,
  daily_ai_actions int not null
);

insert into public.plans (id, name, max_projects, daily_ai_actions) values
  ('gratis',      'Gratis',      1,   3),
  ('emprendedor', 'Emprendedor', 5,   25),
  ('pro',         'Pro',         25,  100);

alter table public.plans enable row level security;
create policy "Planes visibles para todos" on public.plans for select using (true);

-- ───────────────────────── Perfiles ─────────────────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  plan_id text not null default 'gratis' references public.plans (id),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
create policy "Ver mi perfil" on public.profiles
  for select using ((select auth.uid()) = id);
create policy "Editar mi perfil" on public.profiles
  for update using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- El usuario solo puede cambiar su nombre; el plan lo cambia el sistema (Stripe / admin).
revoke update on public.profiles from authenticated, anon;
grant update (full_name) on public.profiles to authenticated;

create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────────────────────── Proyectos ─────────────────────────
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 2 and 120),
  answers jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index projects_user_id_idx on public.projects (user_id);

alter table public.projects enable row level security;
create policy "Ver mis proyectos" on public.projects
  for select using ((select auth.uid()) = user_id);
create policy "Crear mis proyectos" on public.projects
  for insert with check ((select auth.uid()) = user_id);
create policy "Editar mis proyectos" on public.projects
  for update using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Borrar mis proyectos" on public.projects
  for delete using ((select auth.uid()) = user_id);

-- Límite de proyectos según el plan (se aplica en la base de datos, no solo en la app).
create function public.enforce_project_limit()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  limite int;
  actuales int;
begin
  select p.max_projects into limite
  from public.profiles pr join public.plans p on p.id = pr.plan_id
  where pr.id = new.user_id;

  select count(*) into actuales from public.projects where user_id = new.user_id;

  if actuales >= coalesce(limite, 1) then
    raise exception 'LIMITE_PROYECTOS' using hint = 'Mejora tu plan para crear más proyectos.';
  end if;
  return new;
end;
$$;

create trigger projects_limit
  before insert on public.projects
  for each row execute function public.enforce_project_limit();

-- ───────────────────────── Módulos (resultados de IA) ─────────────────────────
create table public.modules (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null,
  content jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (project_id, kind)
);

create index modules_user_id_idx on public.modules (user_id);

alter table public.modules enable row level security;
create policy "Ver mis módulos" on public.modules
  for select using ((select auth.uid()) = user_id);
create policy "Crear mis módulos" on public.modules
  for insert with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.projects p where p.id = project_id and p.user_id = (select auth.uid()))
  );
create policy "Editar mis módulos" on public.modules
  for update using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Borrar mis módulos" on public.modules
  for delete using ((select auth.uid()) = user_id);

-- ───────────────────────── Uso de IA (para el límite diario) ─────────────────────────
-- Solo se puede leer e insertar: el usuario no puede borrar registros para reiniciar su límite.
create table public.ai_usage (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  project_id uuid references public.projects (id) on delete set null,
  kind text not null,
  created_at timestamptz not null default now()
);

create index ai_usage_user_created_idx on public.ai_usage (user_id, created_at desc);

alter table public.ai_usage enable row level security;
create policy "Ver mi uso" on public.ai_usage
  for select using ((select auth.uid()) = user_id);
create policy "Registrar mi uso" on public.ai_usage
  for insert with check ((select auth.uid()) = user_id);

-- Acciones de IA usadas hoy (día en hora de Jacksonville) y el límite del plan.
create function public.my_ai_quota()
returns table (used int, daily_limit int, plan_id text)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    (select count(*)::int from public.ai_usage u
      where u.user_id = (select auth.uid())
        and u.created_at >= (date_trunc('day', now() at time zone 'America/New_York') at time zone 'America/New_York')),
    p.daily_ai_actions,
    p.id
  from public.profiles pr
  join public.plans p on p.id = pr.plan_id
  where pr.id = (select auth.uid());
$$;

-- ───────────────────────── updated_at automático ─────────────────────────
create function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger projects_touch before update on public.projects
  for each row execute function public.touch_updated_at();
create trigger modules_touch before update on public.modules
  for each row execute function public.touch_updated_at();
