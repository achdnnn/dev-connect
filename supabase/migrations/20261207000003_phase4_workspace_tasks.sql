-- Phase 4 — Workspace internal dan manajemen tugas (tasks)
-- Mengikuti PRD §7, US-013 s.d. US-015, DATABASE_DESIGN.md, dan RLS_POLICIES.md.
-- Jangan mengubah file ini setelah diterapkan; buat migration baru.

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  assignee_id uuid references public.profiles (id) on delete set null,
  created_by uuid not null references public.profiles (id) on delete restrict,
  title text not null
    constraint tasks_title_length check (char_length(btrim(title)) between 2 and 150),
  description text
    constraint tasks_description_length check (
      description is null or char_length(btrim(description)) <= 2000
    ),
  status text not null default 'todo'
    constraint tasks_status_valid check (status in ('todo', 'in_progress', 'done')),
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.tasks is
  'Tugas internal workspace proyek. Hanya anggota active yang dapat mengakses.';

create trigger tasks_set_updated_at
  before update on public.tasks
  for each row execute function private.set_updated_at();

create index if not exists tasks_project_status_idx
  on public.tasks (project_id, status);

create index if not exists tasks_assignee_idx
  on public.tasks (assignee_id)
  where assignee_id is not null;

-- ---------------------------------------------------------------------------
-- Trigger integritas assignee & pembersihan saat anggota keluar/dikeluarkan
-- ---------------------------------------------------------------------------
create or replace function private.validate_task_assignee()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.assignee_id is not null then
    if not exists (
      select 1
      from public.project_members pm
      where pm.project_id = new.project_id
        and pm.user_id = new.assignee_id
        and pm.status = 'active'
    ) then
      raise exception 'Penanggung jawab tugas harus merupakan anggota aktif proyek ini.'
        using errcode = 'P0001';
    end if;
  end if;
  return new;
end;
$$;

revoke all on function private.validate_task_assignee() from public;

create trigger tasks_validate_assignee
  before insert or update of assignee_id, project_id on public.tasks
  for each row execute function private.validate_task_assignee();

create or replace function private.clear_removed_member_tasks()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.status = 'active' and new.status in ('removed', 'left') then
    update public.tasks
    set assignee_id = null
    where project_id = new.project_id
      and assignee_id = new.user_id;
  end if;
  return new;
end;
$$;

revoke all on function private.clear_removed_member_tasks() from public;

create trigger project_members_clear_tasks
  after update of status on public.project_members
  for each row execute function private.clear_removed_member_tasks();

-- ---------------------------------------------------------------------------
-- RLS: hanya anggota active proyek tersebut yang dapat mengakses workspace
-- ---------------------------------------------------------------------------
alter table public.tasks enable row level security;

drop policy if exists tasks_select_active_member on public.tasks;
create policy tasks_select_active_member
  on public.tasks
  for select to authenticated
  using (private.is_project_member(project_id));

drop policy if exists tasks_insert_active_member on public.tasks;
create policy tasks_insert_active_member
  on public.tasks
  for insert to authenticated
  with check (
    private.is_project_member(project_id)
    and created_by = (select auth.uid())
    and not private.is_suspended()
  );

drop policy if exists tasks_update_active_member on public.tasks;
create policy tasks_update_active_member
  on public.tasks
  for update to authenticated
  using (
    private.is_project_member(project_id)
    and not private.is_suspended()
  )
  with check (
    private.is_project_member(project_id)
    and not private.is_suspended()
  );

drop policy if exists tasks_delete_owner_or_creator on public.tasks;
create policy tasks_delete_owner_or_creator
  on public.tasks
  for delete to authenticated
  using (
    not private.is_suspended()
    and (
      private.is_project_owner(project_id)
      or (
        private.is_project_member(project_id)
        and created_by = (select auth.uid())
      )
    )
  );

revoke all on public.tasks from anon, authenticated;
grant select on public.tasks to authenticated;
grant insert (project_id, assignee_id, created_by, title, description, status, due_date)
  on public.tasks to authenticated;
grant update (assignee_id, title, description, status, due_date)
  on public.tasks to authenticated;
grant delete on public.tasks to authenticated;

-- ---------------------------------------------------------------------------
-- Assertion keamanan Phase 4
-- ---------------------------------------------------------------------------
do $$
declare
  v_missing text[] := array[]::text[];
begin
  if not exists (
    select 1 from pg_class where oid = 'public.tasks'::regclass and relrowsecurity
  ) then
    v_missing := array_append(v_missing, 'RLS tidak aktif di public.tasks');
  end if;

  if exists (
    select 1 from information_schema.role_table_grants
    where table_schema = 'public'
      and table_name = 'tasks'
      and grantee = 'anon'
  ) then
    v_missing := array_append(v_missing, 'anon memiliki grant pada public.tasks');
  end if;

  if exists (
    select 1 from information_schema.role_column_grants
    where table_schema = 'public'
      and table_name = 'tasks'
      and grantee = 'authenticated'
      and privilege_type = 'UPDATE'
      and column_name not in ('assignee_id', 'title', 'description', 'status', 'due_date')
  ) then
    v_missing := array_append(v_missing, 'Grant UPDATE tasks melebihi kolom yang diizinkan');
  end if;

  if array_length(v_missing, 1) is not null then
    raise exception 'Phase 4 assertion gagal: %', array_to_string(v_missing, '; ');
  end if;
end;
$$;
