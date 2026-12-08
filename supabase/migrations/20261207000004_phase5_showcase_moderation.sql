-- Phase 5 — Showcase proyek, pelaporan (reports), moderasi, audit_logs, dan Storage buckets
-- Mengikuti PRD §7, US-016 s.d. US-018, DATABASE_DESIGN.md, RLS_POLICIES.md, dan SECURITY.md.
-- Jangan mengubah file ini setelah diterapkan; buat migration baru.

-- ---------------------------------------------------------------------------
-- 1. Tabel showcases, reports, dan audit_logs
-- ---------------------------------------------------------------------------
create table if not exists public.showcases (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null unique references public.projects (id) on delete cascade,
  headline text not null
    constraint showcases_headline_length check (char_length(btrim(headline)) between 3 and 140),
  result_description text not null
    constraint showcases_description_length check (
      char_length(btrim(result_description)) between 20 and 5000
    ),
  demo_url text
    constraint showcases_demo_url_format check (
      demo_url is null or demo_url ~* '^https?://[^[:space:]]+$'
    ),
  repository_url text
    constraint showcases_repo_url_format check (
      repository_url is null or repository_url ~* '^https?://[^[:space:]]+$'
    ),
  cover_image_path text,
  is_published boolean not null default false,
  published_at timestamptz,
  hidden_at timestamptz,
  hidden_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger showcases_set_updated_at
  before update on public.showcases
  for each row execute function private.set_updated_at();

create index if not exists showcases_published_idx
  on public.showcases (is_published, published_at desc)
  where hidden_at is null;

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete restrict,
  project_id uuid references public.projects (id) on delete cascade,
  reported_user_id uuid references public.profiles (id) on delete restrict,
  category text not null
    constraint reports_category_valid check (
      category in ('spam', 'inappropriate', 'misleading', 'harassment', 'other')
    ),
  description text not null
    constraint reports_description_length check (
      char_length(btrim(description)) between 10 and 1000
    ),
  status text not null default 'pending'
    constraint reports_status_valid check (
      status in ('pending', 'reviewed', 'resolved', 'rejected')
    ),
  resolution_note text
    constraint reports_resolution_note_length check (
      resolution_note is null or char_length(btrim(resolution_note)) <= 500
    ),
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reports_exactly_one_target check (
    (project_id is not null and reported_user_id is null)
    or (project_id is null and reported_user_id is not null)
  )
);

create trigger reports_set_updated_at
  before update on public.reports
  for each row execute function private.set_updated_at();

create index if not exists reports_status_created_idx
  on public.reports (status, created_at desc);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null
    constraint audit_logs_action_length check (char_length(btrim(action)) between 2 and 100),
  subject_type text not null
    constraint audit_logs_subject_type_valid check (
      subject_type in ('project', 'showcase', 'user', 'report', 'project_member')
    ),
  subject_id uuid not null,
  reason text
    constraint audit_logs_reason_length check (
      reason is null or char_length(btrim(reason)) <= 500
    ),
  metadata jsonb,
  created_at timestamptz not null default now()
);

create index if not exists audit_logs_subject_idx
  on public.audit_logs (subject_type, subject_id);

create index if not exists audit_logs_actor_created_idx
  on public.audit_logs (actor_id, created_at desc);

-- Trigger immutability audit_logs: tidak boleh diubah atau dihapus setelah dibuat.
create or replace function private.prevent_audit_log_mutation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'audit_logs bersifat permanen dan tidak dapat diubah atau dihapus.'
    using errcode = '42501';
end;
$$;

revoke all on function private.prevent_audit_log_mutation() from public;

create trigger audit_logs_immutable
  before update or delete on public.audit_logs
  for each row execute function private.prevent_audit_log_mutation();

-- ---------------------------------------------------------------------------
-- 2. RLS & Grants
-- ---------------------------------------------------------------------------
alter table public.showcases enable row level security;
alter table public.reports enable row level security;
alter table public.audit_logs enable row level security;

-- showcases
drop policy if exists showcases_select on public.showcases;
create policy showcases_select
  on public.showcases
  for select to anon, authenticated
  using (
    (
      is_published = true
      and hidden_at is null
      and exists (
        select 1 from public.projects p
        where p.id = project_id
          and p.status = 'completed'
          and p.hidden_at is null
          and p.deleted_at is null
      )
    )
    or private.is_project_owner(project_id)
    or private.is_moderator()
  );

drop policy if exists showcases_insert_owner on public.showcases;
create policy showcases_insert_owner
  on public.showcases
  for insert to authenticated
  with check (
    private.is_project_owner(project_id)
    and not private.is_suspended()
    and exists (
      select 1 from public.projects p
      where p.id = project_id and p.status = 'completed' and p.deleted_at is null
    )
  );

drop policy if exists showcases_update_owner on public.showcases;
create policy showcases_update_owner
  on public.showcases
  for update to authenticated
  using (
    private.is_project_owner(project_id)
    and not private.is_suspended()
  )
  with check (
    private.is_project_owner(project_id)
    and not private.is_suspended()
    and exists (
      select 1 from public.projects p
      where p.id = project_id and p.status = 'completed' and p.deleted_at is null
    )
  );

revoke all on public.showcases from anon, authenticated;
grant select on public.showcases to anon, authenticated;
grant insert (project_id, headline, result_description, demo_url, repository_url, cover_image_path)
  on public.showcases to authenticated;
grant update (headline, result_description, demo_url, repository_url, cover_image_path)
  on public.showcases to authenticated;

-- reports: pelapor hanya melihat miliknya, moderator/admin melihat semua
drop policy if exists reports_select on public.reports;
create policy reports_select
  on public.reports
  for select to authenticated
  using (
    reporter_id = (select auth.uid())
    or private.is_moderator()
  );

revoke all on public.reports from anon, authenticated;
grant select on public.reports to authenticated;

-- audit_logs: baca untuk moderator/admin saja, tulis hanya via SECURITY DEFINER
drop policy if exists audit_logs_select_moderator on public.audit_logs;
create policy audit_logs_select_moderator
  on public.audit_logs
  for select to authenticated
  using (private.is_moderator());

revoke all on public.audit_logs from anon, authenticated;
grant select on public.audit_logs to authenticated;

-- ---------------------------------------------------------------------------
-- 3. Storage buckets & policies (RLS_POLICIES.md §3, SECURITY.md §6)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']),
  ('showcase-covers', 'showcase-covers', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create or replace function private.try_parse_uuid(p_text text)
returns uuid
language plpgsql
immutable
set search_path = ''
as $$
begin
  return p_text::uuid;
exception
  when invalid_text_representation then
    return null;
end;
$$;

revoke all on function private.try_parse_uuid(text) from public;
grant execute on function private.try_parse_uuid(text) to authenticated;

drop policy if exists storage_public_read_media on storage.objects;
create policy storage_public_read_media
  on storage.objects
  for select to anon, authenticated
  using (bucket_id in ('avatars', 'showcase-covers'));

drop policy if exists storage_avatars_insert_own on storage.objects;
create policy storage_avatars_insert_own
  on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'avatars'
    and not private.is_suspended()
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists storage_avatars_update_own on storage.objects;
create policy storage_avatars_update_own
  on storage.objects
  for update to authenticated
  using (
    bucket_id = 'avatars'
    and not private.is_suspended()
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists storage_avatars_delete_own on storage.objects;
create policy storage_avatars_delete_own
  on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'avatars'
    and not private.is_suspended()
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists storage_showcase_covers_insert_owner on storage.objects;
create policy storage_showcase_covers_insert_owner
  on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'showcase-covers'
    and not private.is_suspended()
    and private.is_project_owner(private.try_parse_uuid((storage.foldername(name))[1]))
  );

drop policy if exists storage_showcase_covers_update_owner on storage.objects;
create policy storage_showcase_covers_update_owner
  on storage.objects
  for update to authenticated
  using (
    bucket_id = 'showcase-covers'
    and not private.is_suspended()
    and private.is_project_owner(private.try_parse_uuid((storage.foldername(name))[1]))
  );

drop policy if exists storage_showcase_covers_delete_owner on storage.objects;
create policy storage_showcase_covers_delete_owner
  on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'showcase-covers'
    and not private.is_suspended()
    and private.is_project_owner(private.try_parse_uuid((storage.foldername(name))[1]))
  );

-- ---------------------------------------------------------------------------
-- 4. RPC Showcase, Reports, dan Moderasi
-- ---------------------------------------------------------------------------
create or replace function public.set_showcase_published(
  p_project_id uuid,
  p_publish boolean
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_project public.projects%rowtype;
  v_showcase public.showcases%rowtype;
begin
  if v_user_id is null then
    raise exception 'Autentikasi diperlukan.' using errcode = '42501';
  end if;

  if private.is_suspended() then
    raise exception 'Akun Anda sedang dibatasi.' using errcode = '42501';
  end if;

  select * into v_project
  from public.projects p
  where p.id = p_project_id
  for share;

  if not found or v_project.deleted_at is not null then
    raise exception 'Proyek tidak ditemukan.' using errcode = 'P0002';
  end if;

  if v_project.owner_id <> v_user_id then
    raise exception 'Hanya pemilik proyek yang dapat mempublikasikan showcase.' using errcode = '42501';
  end if;

  if p_publish and v_project.status <> 'completed' then
    raise exception 'Proyek harus berstatus completed sebelum showcase dipublikasikan.'
      using errcode = 'P0001';
  end if;

  select * into v_showcase
  from public.showcases s
  where s.project_id = p_project_id
  for update;

  if not found then
    raise exception 'Simpan konten showcase terlebih dahulu sebelum mempublikasikan.'
      using errcode = 'P0002';
  end if;

  update public.showcases
  set
    is_published = coalesce(p_publish, false),
    published_at = case
      when coalesce(p_publish, false) and published_at is null then now()
      else published_at
    end
  where id = v_showcase.id;

  return coalesce(p_publish, false);
end;
$$;

create or replace function public.create_report(
  p_project_id uuid default null,
  p_reported_user_id uuid default null,
  p_category text default 'other',
  p_description text default ''
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_recent_count integer;
  v_project_owner uuid;
  v_report_id uuid;
begin
  if v_user_id is null then
    raise exception 'Autentikasi diperlukan.' using errcode = '42501';
  end if;

  if private.is_suspended() then
    raise exception 'Akun Anda sedang dibatasi.' using errcode = '42501';
  end if;

  if (p_project_id is null and p_reported_user_id is null)
     or (p_project_id is not null and p_reported_user_id is not null) then
    raise exception 'Laporan harus menunjuk tepat satu target: proyek atau pengguna.'
      using errcode = 'P0001';
  end if;

  if char_length(btrim(coalesce(p_description, ''))) < 10
     or char_length(btrim(coalesce(p_description, ''))) > 1000 then
    raise exception 'Keterangan laporan harus 10 sampai 1000 karakter.' using errcode = 'P0001';
  end if;

  if p_project_id is not null then
    select p.owner_id into v_project_owner
    from public.projects p
    where p.id = p_project_id and p.deleted_at is null;

    if not found then
      raise exception 'Proyek tidak ditemukan.' using errcode = 'P0002';
    end if;

    if v_project_owner = v_user_id then
      raise exception 'Anda tidak dapat melaporkan proyek milik sendiri.' using errcode = 'P0001';
    end if;
  else
    if p_reported_user_id = v_user_id then
      raise exception 'Anda tidak dapat melaporkan profil milik sendiri.' using errcode = 'P0001';
    end if;

    if not exists (select 1 from public.profiles pr where pr.id = p_reported_user_id) then
      raise exception 'Profil pengguna tidak ditemukan.' using errcode = 'P0002';
    end if;
  end if;

  select count(*)
  into v_recent_count
  from public.reports r
  where r.reporter_id = v_user_id
    and r.created_at >= now() - interval '1 hour';

  if v_recent_count >= 5 then
    raise exception 'Batas pengiriman laporan tercapai (maksimal 5 per jam).'
      using errcode = 'P0001';
  end if;

  insert into public.reports (reporter_id, project_id, reported_user_id, category, description)
  values (v_user_id, p_project_id, p_reported_user_id, p_category, btrim(p_description))
  returning id into v_report_id;

  return v_report_id;
end;
$$;

create or replace function public.moderate_hide_content(
  p_subject_type text,
  p_subject_id uuid,
  p_hide boolean,
  p_reason text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor_id uuid := (select auth.uid());
  v_reason text := nullif(btrim(coalesce(p_reason, '')), '');
  v_prev_hidden timestamptz;
begin
  if v_actor_id is null or not private.is_moderator() or private.is_suspended() then
    raise exception 'Akses moderasi ditolak.' using errcode = '42501';
  end if;

  if v_reason is null or char_length(v_reason) < 3 then
    raise exception 'Alasan moderasi wajib diisi (minimal 3 karakter).' using errcode = 'P0001';
  end if;

  if p_subject_type = 'project' then
    select hidden_at into v_prev_hidden from public.projects where id = p_subject_id for update;
    if not found then
      raise exception 'Proyek tidak ditemukan.' using errcode = 'P0002';
    end if;

    update public.projects
    set
      hidden_at = case when coalesce(p_hide, true) then now() else null end,
      hidden_by = case when coalesce(p_hide, true) then v_actor_id else null end
    where id = p_subject_id;

    insert into public.audit_logs (actor_id, action, subject_type, subject_id, reason, metadata)
    values (
      v_actor_id,
      case when coalesce(p_hide, true) then 'project.hidden' else 'project.unhidden' end,
      'project',
      p_subject_id,
      v_reason,
      jsonb_build_object('was_hidden', v_prev_hidden is not null, 'hidden', coalesce(p_hide, true))
    );
  elsif p_subject_type = 'showcase' then
    select hidden_at into v_prev_hidden from public.showcases where id = p_subject_id for update;
    if not found then
      raise exception 'Showcase tidak ditemukan.' using errcode = 'P0002';
    end if;

    update public.showcases
    set
      hidden_at = case when coalesce(p_hide, true) then now() else null end,
      hidden_by = case when coalesce(p_hide, true) then v_actor_id else null end
    where id = p_subject_id;

    insert into public.audit_logs (actor_id, action, subject_type, subject_id, reason, metadata)
    values (
      v_actor_id,
      case when coalesce(p_hide, true) then 'showcase.hidden' else 'showcase.unhidden' end,
      'showcase',
      p_subject_id,
      v_reason,
      jsonb_build_object('was_hidden', v_prev_hidden is not null, 'hidden', coalesce(p_hide, true))
    );
  else
    raise exception 'Jenis konten moderasi tidak valid.' using errcode = 'P0001';
  end if;
end;
$$;

create or replace function public.moderate_suspend_user(
  p_target_user_id uuid,
  p_suspend boolean,
  p_reason text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor_id uuid := (select auth.uid());
  v_reason text := nullif(btrim(coalesce(p_reason, '')), '');
  v_target public.account_controls%rowtype;
begin
  if v_actor_id is null or not private.is_moderator() or private.is_suspended() then
    raise exception 'Akses moderasi ditolak.' using errcode = '42501';
  end if;

  if p_target_user_id = v_actor_id then
    raise exception 'Anda tidak dapat membatasi akun Anda sendiri.' using errcode = 'P0001';
  end if;

  if v_reason is null or char_length(v_reason) < 3 then
    raise exception 'Alasan tindakan wajib diisi (minimal 3 karakter).' using errcode = 'P0001';
  end if;

  select * into v_target
  from public.account_controls ac
  where ac.user_id = p_target_user_id
  for update;

  if not found then
    raise exception 'Akun pengguna tidak ditemukan.' using errcode = 'P0002';
  end if;

  if v_target.role = 'admin' and not private.is_admin() then
    raise exception 'Hanya admin yang dapat membatasi akun admin.' using errcode = '42501';
  end if;

  update public.account_controls
  set
    suspended_at = case when coalesce(p_suspend, true) then now() else null end,
    suspended_reason = case when coalesce(p_suspend, true) then v_reason else null end
  where user_id = p_target_user_id;

  insert into public.audit_logs (actor_id, action, subject_type, subject_id, reason, metadata)
  values (
    v_actor_id,
    case when coalesce(p_suspend, true) then 'user.suspended' else 'user.unsuspended' end,
    'user',
    p_target_user_id,
    v_reason,
    jsonb_build_object(
      'was_suspended', v_target.suspended_at is not null,
      'suspended', coalesce(p_suspend, true)
    )
  );
end;
$$;

create or replace function public.moderate_set_report_status(
  p_report_id uuid,
  p_status text,
  p_resolution_note text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor_id uuid := (select auth.uid());
  v_report public.reports%rowtype;
  v_note text := nullif(btrim(coalesce(p_resolution_note, '')), '');
begin
  if v_actor_id is null or not private.is_moderator() or private.is_suspended() then
    raise exception 'Akses moderasi ditolak.' using errcode = '42501';
  end if;

  if p_status not in ('reviewed', 'resolved', 'rejected') then
    raise exception 'Status tinjauan laporan tidak valid.' using errcode = 'P0001';
  end if;

  select * into v_report
  from public.reports r
  where r.id = p_report_id
  for update;

  if not found then
    raise exception 'Laporan tidak ditemukan.' using errcode = 'P0002';
  end if;

  update public.reports
  set
    status = p_status,
    resolution_note = v_note,
    reviewed_by = v_actor_id,
    reviewed_at = now()
  where id = p_report_id;

  insert into public.audit_logs (actor_id, action, subject_type, subject_id, reason, metadata)
  values (
    v_actor_id,
    'report.' || p_status,
    'report',
    p_report_id,
    v_note,
    jsonb_build_object('previous_status', v_report.status, 'new_status', p_status)
  );
end;
$$;

create or replace function public.set_user_role(
  p_target_user_id uuid,
  p_new_role text,
  p_reason text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor_id uuid := (select auth.uid());
  v_reason text := nullif(btrim(coalesce(p_reason, '')), '');
  v_target public.account_controls%rowtype;
begin
  if v_actor_id is null or not private.is_admin() or private.is_suspended() then
    raise exception 'Hanya admin yang dapat mengubah role pengguna.' using errcode = '42501';
  end if;

  if p_target_user_id = v_actor_id then
    raise exception 'Admin tidak dapat mengubah role miliknya sendiri.' using errcode = 'P0001';
  end if;

  if p_new_role not in ('user', 'moderator', 'admin') then
    raise exception 'Role tidak valid.' using errcode = 'P0001';
  end if;

  if v_reason is null or char_length(v_reason) < 3 then
    raise exception 'Alasan perubahan role wajib diisi.' using errcode = 'P0001';
  end if;

  select * into v_target
  from public.account_controls ac
  where ac.user_id = p_target_user_id
  for update;

  if not found then
    raise exception 'Akun pengguna tidak ditemukan.' using errcode = 'P0002';
  end if;

  update public.account_controls
  set role = p_new_role
  where user_id = p_target_user_id;

  insert into public.audit_logs (actor_id, action, subject_type, subject_id, reason, metadata)
  values (
    v_actor_id,
    'user.role_changed',
    'user',
    p_target_user_id,
    v_reason,
    jsonb_build_object('previous_role', v_target.role, 'new_role', p_new_role)
  );
end;
$$;

revoke all on function public.set_showcase_published(uuid, boolean) from public, anon;
grant execute on function public.set_showcase_published(uuid, boolean) to authenticated;

revoke all on function public.create_report(uuid, uuid, text, text) from public, anon;
grant execute on function public.create_report(uuid, uuid, text, text) to authenticated;

revoke all on function public.moderate_hide_content(text, uuid, boolean, text) from public, anon;
grant execute on function public.moderate_hide_content(text, uuid, boolean, text) to authenticated;

revoke all on function public.moderate_suspend_user(uuid, boolean, text) from public, anon;
grant execute on function public.moderate_suspend_user(uuid, boolean, text) to authenticated;

revoke all on function public.moderate_set_report_status(uuid, text, text) from public, anon;
grant execute on function public.moderate_set_report_status(uuid, text, text) to authenticated;

revoke all on function public.set_user_role(uuid, text, text) from public, anon;
grant execute on function public.set_user_role(uuid, text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- 5. Assertion keamanan Phase 5
-- ---------------------------------------------------------------------------
do $$
declare
  v_missing text[] := array[]::text[];
  v_tbl text;
begin
  foreach v_tbl in array array['showcases', 'reports', 'audit_logs'] loop
    if not exists (
      select 1 from pg_class c
      join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relname = v_tbl and c.relrowsecurity
    ) then
      v_missing := array_append(v_missing, 'RLS tidak aktif di public.' || v_tbl);
    end if;
  end loop;

  if exists (
    select 1 from information_schema.role_table_grants
    where table_schema = 'public'
      and table_name = 'audit_logs'
      and grantee in ('anon', 'authenticated')
      and privilege_type in ('INSERT', 'UPDATE', 'DELETE')
  ) then
    v_missing := array_append(v_missing, 'Ada grant tulis klien di public.audit_logs');
  end if;

  if exists (
    select 1 from information_schema.role_column_grants
    where table_schema = 'public'
      and table_name = 'showcases'
      and grantee = 'authenticated'
      and privilege_type = 'UPDATE'
      and column_name not in ('headline', 'result_description', 'demo_url', 'repository_url', 'cover_image_path')
  ) then
    v_missing := array_append(v_missing, 'Grant UPDATE showcases melebihi kolom konten yang diizinkan');
  end if;

  if array_length(v_missing, 1) is not null then
    raise exception 'Phase 5 assertion gagal: %', array_to_string(v_missing, '; ');
  end if;
end;
$$;
