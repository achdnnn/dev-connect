-- Phase 2 — Proyek, skill/teknologi proyek, keanggotaan awal, RLS, dan RPC proyek
-- Sumber kebenaran mengikuti PRD §7-8, DATABASE_DESIGN.md, dan RLS_POLICIES.md.
-- Jangan mengubah file ini setelah diterapkan; buat migration baru.

-- ---------------------------------------------------------------------------
-- Tabel proyek dan relasi
-- ---------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete restrict,
  title text not null
    constraint projects_title_length check (char_length(btrim(title)) between 3 and 120),
  slug text not null unique
    constraint projects_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  summary text not null
    constraint projects_summary_length check (char_length(btrim(summary)) between 10 and 300),
  description text not null
    constraint projects_description_length check (char_length(btrim(description)) between 20 and 5000),
  category text not null
    constraint projects_category_valid check (
      category in (
        'web-app',
        'mobile-app',
        'ai-data',
        'developer-tools',
        'design-ui',
        'open-source',
        'education',
        'other'
      )
    ),
  status text not null default 'draft'
    constraint projects_status_valid check (
      status in ('draft', 'open', 'in_progress', 'completed', 'closed')
    ),
  commitment_label text
    constraint projects_commitment_length check (
      commitment_label is null or char_length(btrim(commitment_label)) <= 80
    ),
  team_size_target integer
    constraint projects_team_size_valid check (
      team_size_target is null or team_size_target between 1 and 50
    ),
  is_demo boolean not null default false,
  published_at timestamptz,
  completed_at timestamptz,
  hidden_at timestamptz,
  hidden_by uuid references public.profiles (id) on delete set null,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.projects is
  'Proyek kolaboratif DevConnect. Draft, soft delete, dan konten tersembunyi tidak tampil publik.';

create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function private.set_updated_at();

create index if not exists projects_status_published_idx
  on public.projects (status, published_at desc)
  where deleted_at is null and hidden_at is null;

create index if not exists projects_owner_status_idx
  on public.projects (owner_id, status)
  where deleted_at is null;

create index if not exists projects_search_fts_idx
  on public.projects
  using gin (to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(summary, '') || ' ' || coalesce(description, '')));

create table if not exists public.project_skills (
  project_id uuid not null references public.projects (id) on delete cascade,
  skill_id uuid not null references public.skills (id) on delete restrict,
  is_required boolean not null default true,
  created_at timestamptz not null default now(),
  primary key (project_id, skill_id)
);

create index if not exists project_skills_skill_id_idx on public.project_skills (skill_id);

create table if not exists public.project_technologies (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  name text not null
    constraint project_technologies_name_length check (char_length(btrim(name)) between 1 and 50),
  created_at timestamptz not null default now()
);

create unique index if not exists project_technologies_project_lower_name_idx
  on public.project_technologies (project_id, lower(name));

create index if not exists project_technologies_lower_name_idx
  on public.project_technologies (lower(name));

-- ---------------------------------------------------------------------------
-- Keanggotaan proyek: owner dibuat atomik saat create_project
-- ---------------------------------------------------------------------------
create table if not exists public.project_members (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete restrict,
  project_role text not null
    constraint project_members_role_valid check (project_role in ('owner', 'member')),
  status text not null default 'active'
    constraint project_members_status_valid check (status in ('active', 'removed', 'left')),
  joined_at timestamptz not null default now(),
  ended_at timestamptz,
  unique (project_id, user_id)
);

create unique index if not exists project_members_one_owner_idx
  on public.project_members (project_id)
  where project_role = 'owner';

create index if not exists project_members_user_project_idx
  on public.project_members (user_id, project_id);

create index if not exists project_members_project_status_idx
  on public.project_members (project_id, status);

-- ---------------------------------------------------------------------------
-- Fungsi pembantu di schema private (SECURITY DEFINER, tanpa rekursi RLS)
-- ---------------------------------------------------------------------------
create or replace function private.is_project_owner(p_project uuid)
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.projects p
    where p.id = p_project
      and p.owner_id = (select auth.uid())
      and p.deleted_at is null
  );
$$;

create or replace function private.is_project_member(p_project uuid)
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.project_members m
    join public.projects p on p.id = m.project_id
    where m.project_id = p_project
      and m.user_id = (select auth.uid())
      and m.status = 'active'
      and p.deleted_at is null
  );
$$;

create or replace function private.is_project_public(p_project uuid)
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.projects p
    where p.id = p_project
      and p.status <> 'draft'
      and p.hidden_at is null
      and p.deleted_at is null
  );
$$;

create or replace function private.can_read_project(p_project uuid)
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select
    private.is_project_public(p_project)
    or private.is_project_owner(p_project)
    or private.is_project_member(p_project)
    or private.is_moderator();
$$;

revoke all on function private.is_project_owner(uuid) from public;
revoke all on function private.is_project_member(uuid) from public;
revoke all on function private.is_project_public(uuid) from public;
revoke all on function private.can_read_project(uuid) from public;

grant execute on function private.is_project_owner(uuid) to anon, authenticated;
grant execute on function private.is_project_member(uuid) to anon, authenticated;
grant execute on function private.is_project_public(uuid) to anon, authenticated;
grant execute on function private.can_read_project(uuid) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- RLS: deny by default
-- ---------------------------------------------------------------------------
alter table public.projects enable row level security;
alter table public.project_skills enable row level security;
alter table public.project_technologies enable row level security;
alter table public.project_members enable row level security;

-- projects
drop policy if exists projects_select_visible on public.projects;
create policy projects_select_visible
  on public.projects
  for select to anon, authenticated
  using (
    (status <> 'draft' and hidden_at is null and deleted_at is null)
    or (owner_id = (select auth.uid()) and deleted_at is null)
    or private.is_project_member(id)
    or private.is_moderator()
  );

drop policy if exists projects_update_owner on public.projects;
create policy projects_update_owner
  on public.projects
  for update to authenticated
  using (
    owner_id = (select auth.uid())
    and deleted_at is null
    and not private.is_suspended()
  )
  with check (
    owner_id = (select auth.uid())
    and deleted_at is null
    and not private.is_suspended()
  );

-- project_skills
drop policy if exists project_skills_select on public.project_skills;
create policy project_skills_select
  on public.project_skills
  for select to anon, authenticated
  using (private.can_read_project(project_id));

drop policy if exists project_skills_insert_owner on public.project_skills;
create policy project_skills_insert_owner
  on public.project_skills
  for insert to authenticated
  with check (
    private.is_project_owner(project_id)
    and not private.is_suspended()
  );

drop policy if exists project_skills_update_owner on public.project_skills;
create policy project_skills_update_owner
  on public.project_skills
  for update to authenticated
  using (
    private.is_project_owner(project_id)
    and not private.is_suspended()
  )
  with check (
    private.is_project_owner(project_id)
    and not private.is_suspended()
  );

drop policy if exists project_skills_delete_owner on public.project_skills;
create policy project_skills_delete_owner
  on public.project_skills
  for delete to authenticated
  using (
    private.is_project_owner(project_id)
    and not private.is_suspended()
  );

-- project_technologies
drop policy if exists project_technologies_select on public.project_technologies;
create policy project_technologies_select
  on public.project_technologies
  for select to anon, authenticated
  using (private.can_read_project(project_id));

drop policy if exists project_technologies_insert_owner on public.project_technologies;
create policy project_technologies_insert_owner
  on public.project_technologies
  for insert to authenticated
  with check (
    private.is_project_owner(project_id)
    and not private.is_suspended()
  );

drop policy if exists project_technologies_delete_owner on public.project_technologies;
create policy project_technologies_delete_owner
  on public.project_technologies
  for delete to authenticated
  using (
    private.is_project_owner(project_id)
    and not private.is_suspended()
  );

-- project_members: baca saja dari klien, tulis lewat RPC
drop policy if exists project_members_select on public.project_members;
create policy project_members_select
  on public.project_members
  for select to anon, authenticated
  using (
    (private.is_project_public(project_id) and status = 'active')
    or private.is_project_owner(project_id)
    or private.is_project_member(project_id)
    or private.is_moderator()
  );

-- Grants eksplisit (column-level privilege untuk projects)
revoke all on public.projects from anon, authenticated;
grant select on public.projects to anon, authenticated;
grant update (title, summary, description, category, commitment_label, team_size_target)
  on public.projects to authenticated;

revoke all on public.project_skills from anon, authenticated;
grant select on public.project_skills to anon, authenticated;
grant insert (project_id, skill_id, is_required), update (is_required), delete
  on public.project_skills to authenticated;

revoke all on public.project_technologies from anon, authenticated;
grant select on public.project_technologies to anon, authenticated;
grant insert (project_id, name), delete on public.project_technologies to authenticated;

revoke all on public.project_members from anon, authenticated;
grant select on public.project_members to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Fungsi RPC bisnis proyek
-- ---------------------------------------------------------------------------
create or replace function private.slugify_project_title(p_title text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_base text;
begin
  v_base := lower(btrim(coalesce(p_title, '')));
  v_base := regexp_replace(v_base, '[^a-z0-9]+', '-', 'g');
  v_base := regexp_replace(v_base, '^-+|-+$', '', 'g');
  if char_length(v_base) < 3 then
    v_base := 'proyek';
  end if;
  return left(v_base, 64) || '-' || substr(encode(extensions.gen_random_bytes(3), 'hex'), 1, 6);
end;
$$;

revoke all on function private.slugify_project_title(text) from public;

create or replace function public.create_project(
  p_title text,
  p_summary text,
  p_description text,
  p_category text,
  p_commitment_label text default null,
  p_team_size_target integer default null,
  p_publish boolean default false,
  p_required_skill_ids uuid[] default array[]::uuid[],
  p_optional_skill_ids uuid[] default array[]::uuid[],
  p_technologies text[] default array[]::text[]
)
returns table (project_id uuid, project_slug text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_recent_count integer;
  v_project_id uuid;
  v_slug text;
  v_status text;
  v_tech text;
  v_skill_id uuid;
begin
  if v_user_id is null then
    raise exception 'Autentikasi diperlukan.' using errcode = '42501';
  end if;

  if private.is_suspended() then
    raise exception 'Akun Anda sedang dibatasi dan tidak dapat membuat proyek.' using errcode = '42501';
  end if;

  if p_publish and not private.is_verified() then
    raise exception 'Verifikasi email terlebih dahulu sebelum mempublikasikan proyek.' using errcode = '42501';
  end if;

  select count(*)
  into v_recent_count
  from public.projects p
  where p.owner_id = v_user_id
    and p.created_at >= now() - interval '24 hours';

  if v_recent_count >= 5 then
    raise exception 'Batas pembuatan proyek harian tercapai (maksimal 5 proyek per hari).' using errcode = 'P0001';
  end if;

  v_status := case when coalesce(p_publish, false) then 'open' else 'draft' end;
  v_slug := private.slugify_project_title(p_title);

  insert into public.projects (
    owner_id,
    title,
    slug,
    summary,
    description,
    category,
    status,
    commitment_label,
    team_size_target,
    published_at
  )
  values (
    v_user_id,
    btrim(p_title),
    v_slug,
    btrim(p_summary),
    btrim(p_description),
    p_category,
    v_status,
    nullif(btrim(coalesce(p_commitment_label, '')), ''),
    p_team_size_target,
    case when v_status = 'open' then now() else null end
  )
  returning id into v_project_id;

  insert into public.project_members (project_id, user_id, project_role, status)
  values (v_project_id, v_user_id, 'owner', 'active');

  if p_required_skill_ids is not null then
    foreach v_skill_id in array p_required_skill_ids loop
      insert into public.project_skills (project_id, skill_id, is_required)
      values (v_project_id, v_skill_id, true)
      on conflict (project_id, skill_id) do update set is_required = true;
    end loop;
  end if;

  if p_optional_skill_ids is not null then
    foreach v_skill_id in array p_optional_skill_ids loop
      insert into public.project_skills (project_id, skill_id, is_required)
      values (v_project_id, v_skill_id, false)
      on conflict (project_id, skill_id) do nothing;
    end loop;
  end if;

  if p_technologies is not null then
    foreach v_tech in array p_technologies loop
      v_tech := btrim(coalesce(v_tech, ''));
      if char_length(v_tech) between 1 and 50 then
        insert into public.project_technologies (project_id, name)
        values (v_project_id, v_tech)
        on conflict do nothing;
      end if;
    end loop;
  end if;

  return query select v_project_id, v_slug;
end;
$$;

create or replace function public.change_project_status(
  p_project_id uuid,
  p_new_status text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_project public.projects%rowtype;
  v_allowed boolean := false;
begin
  if v_user_id is null then
    raise exception 'Autentikasi diperlukan.' using errcode = '42501';
  end if;

  if private.is_suspended() then
    raise exception 'Akun Anda sedang dibatasi.' using errcode = '42501';
  end if;

  select *
  into v_project
  from public.projects p
  where p.id = p_project_id
  for update;

  if not found or v_project.deleted_at is not null then
    raise exception 'Proyek tidak ditemukan.' using errcode = 'P0002';
  end if;

  if v_project.owner_id <> v_user_id then
    raise exception 'Hanya pemilik proyek yang dapat mengubah status.' using errcode = '42501';
  end if;

  if p_new_status = v_project.status then
    return v_project.status;
  end if;

  if v_project.status = 'draft' and p_new_status = 'open' then
    if not private.is_verified() then
      raise exception 'Verifikasi email terlebih dahulu sebelum mempublikasikan proyek.' using errcode = '42501';
    end if;
    v_allowed := true;
  elsif v_project.status = 'open' and p_new_status in ('in_progress', 'closed') then
    v_allowed := true;
  elsif v_project.status = 'in_progress' and p_new_status in ('open', 'completed', 'closed') then
    v_allowed := true;
  elsif v_project.status = 'closed' and p_new_status = 'open' then
    v_allowed := true;
  end if;

  if not v_allowed then
    raise exception 'Transisi status proyek dari % ke % tidak diizinkan.', v_project.status, p_new_status
      using errcode = 'P0001';
  end if;

  update public.projects
  set
    status = p_new_status,
    published_at = case
      when p_new_status = 'open' and published_at is null then now()
      else published_at
    end,
    completed_at = case
      when p_new_status = 'completed' then now()
      else completed_at
    end
  where id = p_project_id;

  return p_new_status;
end;
$$;

create or replace function public.soft_delete_draft_project(p_project_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_project public.projects%rowtype;
begin
  if v_user_id is null then
    raise exception 'Autentikasi diperlukan.' using errcode = '42501';
  end if;

  if private.is_suspended() then
    raise exception 'Akun Anda sedang dibatasi.' using errcode = '42501';
  end if;

  select *
  into v_project
  from public.projects p
  where p.id = p_project_id
  for update;

  if not found or v_project.deleted_at is not null then
    raise exception 'Proyek tidak ditemukan.' using errcode = 'P0002';
  end if;

  if v_project.owner_id <> v_user_id then
    raise exception 'Hanya pemilik proyek yang dapat menghapus draft.' using errcode = '42501';
  end if;

  if v_project.status <> 'draft' then
    raise exception 'Hanya proyek berstatus draft yang dapat dihapus.' using errcode = 'P0001';
  end if;

  update public.projects
  set deleted_at = now()
  where id = p_project_id;
end;
$$;

revoke all on function public.create_project(text, text, text, text, text, integer, boolean, uuid[], uuid[], text[]) from public, anon;
grant execute on function public.create_project(text, text, text, text, text, integer, boolean, uuid[], uuid[], text[]) to authenticated;

revoke all on function public.change_project_status(uuid, text) from public, anon;
grant execute on function public.change_project_status(uuid, text) to authenticated;

revoke all on function public.soft_delete_draft_project(uuid) from public, anon;
grant execute on function public.soft_delete_draft_project(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Assertion keamanan Phase 2
-- ---------------------------------------------------------------------------
do $$
declare
  v_missing text[] := array[]::text[];
  v_tbl text;
begin
  foreach v_tbl in array array['projects', 'project_skills', 'project_technologies', 'project_members'] loop
    if not exists (
      select 1 from pg_class c
      join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relname = v_tbl and c.relrowsecurity
    ) then
      v_missing := array_append(v_missing, 'RLS tidak aktif di public.' || v_tbl);
    end if;
  end loop;

  if exists (
    select 1 from information_schema.role_column_grants
    where table_schema = 'public'
      and table_name = 'projects'
      and grantee = 'authenticated'
      and privilege_type = 'UPDATE'
      and column_name not in ('title', 'summary', 'description', 'category', 'commitment_label', 'team_size_target')
  ) then
    v_missing := array_append(v_missing, 'Grant UPDATE projects melebihi kolom konten yang diizinkan');
  end if;

  if exists (
    select 1 from information_schema.role_table_grants
    where table_schema = 'public'
      and table_name = 'project_members'
      and grantee in ('anon', 'authenticated')
      and privilege_type in ('INSERT', 'UPDATE', 'DELETE')
  ) then
    v_missing := array_append(v_missing, 'Ada grant tulis klien di public.project_members');
  end if;

  if array_length(v_missing, 1) is not null then
    raise exception 'Phase 2 assertion gagal: %', array_to_string(v_missing, '; ');
  end if;
end;
$$;
