-- Phase 3 — Permintaan bergabung (join_requests) dan pengelolaan keanggotaan proyek
-- Mengikuti PRD §7, US-010 s.d. US-012, US-021, dan SYSTEM_ARCHITECTURE.md §8.
-- Jangan mengubah file ini setelah diterapkan; buat migration baru.

create table if not exists public.join_requests (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete restrict,
  message text not null
    constraint join_requests_message_length check (char_length(btrim(message)) between 5 and 500),
  status text not null default 'pending'
    constraint join_requests_status_valid check (
      status in ('pending', 'accepted', 'rejected', 'withdrawn')
    ),
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.join_requests is
  'Permintaan bergabung ke proyek. Hanya satu permintaan pending per pasangan project-user.';

create trigger join_requests_set_updated_at
  before update on public.join_requests
  for each row execute function private.set_updated_at();

create unique index if not exists join_requests_one_pending_idx
  on public.join_requests (project_id, user_id)
  where status = 'pending';

create index if not exists join_requests_project_status_idx
  on public.join_requests (project_id, status);

create index if not exists join_requests_user_status_idx
  on public.join_requests (user_id, status);

-- ---------------------------------------------------------------------------
-- RLS: deny by default. Tulis lewat RPC saja.
-- ---------------------------------------------------------------------------
alter table public.join_requests enable row level security;

drop policy if exists join_requests_select_applicant_or_owner on public.join_requests;
create policy join_requests_select_applicant_or_owner
  on public.join_requests
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or private.is_project_owner(project_id)
  );

revoke all on public.join_requests from anon, authenticated;
grant select on public.join_requests to authenticated;

-- ---------------------------------------------------------------------------
-- RPC Join Requests & Membership
-- ---------------------------------------------------------------------------
create or replace function public.submit_join_request(
  p_project_id uuid,
  p_message text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_project public.projects%rowtype;
  v_recent_count integer;
  v_request_id uuid;
begin
  if v_user_id is null then
    raise exception 'Autentikasi diperlukan.' using errcode = '42501';
  end if;

  if private.is_suspended() then
    raise exception 'Akun Anda sedang dibatasi.' using errcode = '42501';
  end if;

  if not private.is_verified() then
    raise exception 'Verifikasi email terlebih dahulu sebelum mengajukan permintaan bergabung.'
      using errcode = '42501';
  end if;

  if char_length(btrim(coalesce(p_message, ''))) < 5
     or char_length(btrim(coalesce(p_message, ''))) > 500 then
    raise exception 'Pesan pengantar harus 5 sampai 500 karakter.' using errcode = 'P0001';
  end if;

  select *
  into v_project
  from public.projects p
  where p.id = p_project_id
  for share;

  if not found or v_project.deleted_at is not null or v_project.hidden_at is not null then
    raise exception 'Proyek tidak ditemukan.' using errcode = 'P0002';
  end if;

  if v_project.owner_id = v_user_id then
    raise exception 'Pemilik tidak dapat mengajukan permintaan ke proyeknya sendiri.'
      using errcode = 'P0001';
  end if;

  if v_project.status <> 'open' then
    raise exception 'Proyek ini sedang tidak membuka pendaftaran anggota.' using errcode = 'P0001';
  end if;

  if exists (
    select 1
    from public.project_members pm
    where pm.project_id = p_project_id
      and pm.user_id = v_user_id
      and pm.status = 'active'
  ) then
    raise exception 'Anda sudah terdaftar sebagai anggota aktif proyek ini.' using errcode = 'P0001';
  end if;

  if exists (
    select 1
    from public.join_requests jr
    where jr.project_id = p_project_id
      and jr.user_id = v_user_id
      and jr.status = 'pending'
  ) then
    raise exception 'Anda sudah memiliki permintaan bergabung yang menunggu tinjauan.'
      using errcode = '23505';
  end if;

  select count(*)
  into v_recent_count
  from public.join_requests jr
  where jr.user_id = v_user_id
    and jr.created_at >= now() - interval '1 hour';

  if v_recent_count >= 10 then
    raise exception 'Batas pengajuan permintaan tercapai (maksimal 10 per jam).'
      using errcode = 'P0001';
  end if;

  insert into public.join_requests (project_id, user_id, message, status)
  values (p_project_id, v_user_id, btrim(p_message), 'pending')
  returning id into v_request_id;

  return v_request_id;
end;
$$;

create or replace function public.withdraw_join_request(p_request_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_req public.join_requests%rowtype;
begin
  if v_user_id is null then
    raise exception 'Autentikasi diperlukan.' using errcode = '42501';
  end if;

  if private.is_suspended() then
    raise exception 'Akun Anda sedang dibatasi.' using errcode = '42501';
  end if;

  select *
  into v_req
  from public.join_requests jr
  where jr.id = p_request_id
  for update;

  if not found then
    raise exception 'Permintaan bergabung tidak ditemukan.' using errcode = 'P0002';
  end if;

  if v_req.user_id <> v_user_id then
    raise exception 'Anda tidak berhak menarik permintaan ini.' using errcode = '42501';
  end if;

  if v_req.status <> 'pending' then
    raise exception 'Hanya permintaan berstatus menunggu yang dapat ditarik.' using errcode = 'P0001';
  end if;

  update public.join_requests
  set status = 'withdrawn'
  where id = p_request_id;
end;
$$;

create or replace function public.accept_join_request(p_request_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_req public.join_requests%rowtype;
  v_project public.projects%rowtype;
begin
  if v_user_id is null then
    raise exception 'Autentikasi diperlukan.' using errcode = '42501';
  end if;

  if private.is_suspended() then
    raise exception 'Akun Anda sedang dibatasi.' using errcode = '42501';
  end if;

  select *
  into v_req
  from public.join_requests jr
  where jr.id = p_request_id
  for update;

  if not found then
    raise exception 'Permintaan bergabung tidak ditemukan.' using errcode = 'P0002';
  end if;

  select *
  into v_project
  from public.projects p
  where p.id = v_req.project_id
  for update;

  if not found or v_project.deleted_at is not null then
    raise exception 'Proyek tidak ditemukan.' using errcode = 'P0002';
  end if;

  if v_project.owner_id <> v_user_id then
    raise exception 'Hanya pemilik proyek yang dapat memproses permintaan ini.'
      using errcode = '42501';
  end if;

  if v_req.status <> 'pending' then
    raise exception 'Permintaan ini sudah diproses sebelumnya.' using errcode = 'P0001';
  end if;

  if v_project.status <> 'open' then
    raise exception 'Permintaan hanya dapat diterima saat proyek berstatus open.'
      using errcode = 'P0001';
  end if;

  insert into public.project_members (project_id, user_id, project_role, status, joined_at, ended_at)
  values (v_req.project_id, v_req.user_id, 'member', 'active', now(), null)
  on conflict (project_id, user_id) do update
    set status = 'active',
        joined_at = now(),
        ended_at = null
  where public.project_members.project_role = 'member';

  update public.join_requests
  set status = 'accepted',
      reviewed_by = v_user_id,
      reviewed_at = now()
  where id = p_request_id;
end;
$$;

create or replace function public.reject_join_request(p_request_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_req public.join_requests%rowtype;
  v_project public.projects%rowtype;
begin
  if v_user_id is null then
    raise exception 'Autentikasi diperlukan.' using errcode = '42501';
  end if;

  if private.is_suspended() then
    raise exception 'Akun Anda sedang dibatasi.' using errcode = '42501';
  end if;

  select *
  into v_req
  from public.join_requests jr
  where jr.id = p_request_id
  for update;

  if not found then
    raise exception 'Permintaan bergabung tidak ditemukan.' using errcode = 'P0002';
  end if;

  select *
  into v_project
  from public.projects p
  where p.id = v_req.project_id
  for update;

  if not found or v_project.deleted_at is not null then
    raise exception 'Proyek tidak ditemukan.' using errcode = 'P0002';
  end if;

  if v_project.owner_id <> v_user_id then
    raise exception 'Hanya pemilik proyek yang dapat memproses permintaan ini.'
      using errcode = '42501';
  end if;

  if v_req.status <> 'pending' then
    raise exception 'Permintaan ini sudah diproses sebelumnya.' using errcode = 'P0001';
  end if;

  if v_project.status <> 'open' then
    raise exception 'Permintaan hanya dapat diproses saat proyek berstatus open.'
      using errcode = 'P0001';
  end if;

  update public.join_requests
  set status = 'rejected',
      reviewed_by = v_user_id,
      reviewed_at = now()
  where id = p_request_id;
end;
$$;

create or replace function public.remove_member(
  p_project_id uuid,
  p_member_user_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_project public.projects%rowtype;
  v_member public.project_members%rowtype;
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
    raise exception 'Hanya pemilik proyek yang dapat mengeluarkan anggota.' using errcode = '42501';
  end if;

  if p_member_user_id = v_project.owner_id then
    raise exception 'Pemilik tidak dapat dikeluarkan dari proyeknya sendiri.' using errcode = 'P0001';
  end if;

  select *
  into v_member
  from public.project_members pm
  where pm.project_id = p_project_id
    and pm.user_id = p_member_user_id
  for update;

  if not found or v_member.status <> 'active' then
    raise exception 'Anggota aktif tidak ditemukan.' using errcode = 'P0002';
  end if;

  if v_member.project_role = 'owner' then
    raise exception 'Pemilik tidak dapat dikeluarkan dari proyek.' using errcode = 'P0001';
  end if;

  update public.project_members
  set status = 'removed',
      ended_at = now()
  where id = v_member.id;
end;
$$;

create or replace function public.leave_project(p_project_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_project public.projects%rowtype;
  v_member public.project_members%rowtype;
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

  if v_project.owner_id = v_user_id then
    raise exception 'Pemilik tidak dapat keluar dari proyeknya sendiri.' using errcode = 'P0001';
  end if;

  select *
  into v_member
  from public.project_members pm
  where pm.project_id = p_project_id
    and pm.user_id = v_user_id
  for update;

  if not found or v_member.status <> 'active' then
    raise exception 'Anda bukan anggota aktif proyek ini.' using errcode = 'P0001';
  end if;

  update public.project_members
  set status = 'left',
      ended_at = now()
  where id = v_member.id;
end;
$$;

revoke all on function public.submit_join_request(uuid, text) from public, anon;
grant execute on function public.submit_join_request(uuid, text) to authenticated;

revoke all on function public.withdraw_join_request(uuid) from public, anon;
grant execute on function public.withdraw_join_request(uuid) to authenticated;

revoke all on function public.accept_join_request(uuid) from public, anon;
grant execute on function public.accept_join_request(uuid) to authenticated;

revoke all on function public.reject_join_request(uuid) from public, anon;
grant execute on function public.reject_join_request(uuid) to authenticated;

revoke all on function public.remove_member(uuid, uuid) from public, anon;
grant execute on function public.remove_member(uuid, uuid) to authenticated;

revoke all on function public.leave_project(uuid) from public, anon;
grant execute on function public.leave_project(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Assertion keamanan Phase 3
-- ---------------------------------------------------------------------------
do $$
declare
  v_missing text[] := array[]::text[];
begin
  if not exists (
    select 1 from pg_class where oid = 'public.join_requests'::regclass and relrowsecurity
  ) then
    v_missing := array_append(v_missing, 'RLS tidak aktif di public.join_requests');
  end if;

  if exists (
    select 1 from information_schema.role_table_grants
    where table_schema = 'public'
      and table_name = 'join_requests'
      and grantee in ('anon', 'authenticated')
      and privilege_type in ('INSERT', 'UPDATE', 'DELETE')
  ) then
    v_missing := array_append(v_missing, 'Ada grant tulis klien di public.join_requests');
  end if;

  if not exists (
    select 1 from pg_indexes
    where schemaname = 'public'
      and tablename = 'join_requests'
      and indexname = 'join_requests_one_pending_idx'
  ) then
    v_missing := array_append(v_missing, 'Partial unique index join_requests tidak ditemukan');
  end if;

  if array_length(v_missing, 1) is not null then
    raise exception 'Phase 3 assertion gagal: %', array_to_string(v_missing, '; ');
  end if;
end;
$$;
