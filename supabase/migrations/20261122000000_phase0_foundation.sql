-- Phase 0 — fondasi database DevConnect
-- Sumber kebenaran untuk skema, RLS, trigger, dan helper keamanan dasar.
-- Jangan mengubah file ini setelah diterapkan; buat migration baru.

create schema if not exists private;

-- Schema private tidak boleh dipakai klien untuk menulis/membuat objek.
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------------
-- Trigger bersama untuk updated_at
-- ---------------------------------------------------------------------------
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke all on function private.set_updated_at() from public;

-- ---------------------------------------------------------------------------
-- Tabel dasar
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null
    constraint profiles_display_name_length check (char_length(display_name) between 1 and 60),
  bio text
    constraint profiles_bio_length check (bio is null or char_length(bio) <= 500),
  avatar_path text,
  portfolio_url text
    constraint profiles_portfolio_url_format check (
      portfolio_url is null or portfolio_url ~* '^https?://[^[:space:]]+$'
    ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is
  'Profil publik pengguna. Email tetap di auth.users dan tidak disalin ke sini.';

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

create table if not exists public.account_controls (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  role text not null default 'user'
    constraint account_controls_role_valid check (role in ('user', 'moderator', 'admin')),
  suspended_at timestamptz,
  suspended_reason text
    constraint account_controls_suspended_reason_length check (
      suspended_reason is null or char_length(suspended_reason) <= 500
    ),
  updated_at timestamptz not null default now()
);

comment on table public.account_controls is
  'Kontrol akun yang tidak boleh diubah klien. Role bukan user_metadata.';

create trigger account_controls_set_updated_at
  before update on public.account_controls
  for each row execute function private.set_updated_at();

create index if not exists account_controls_role_idx on public.account_controls (role);

-- ---------------------------------------------------------------------------
-- Helper pembantu policy (SECURITY DEFINER, search_path kosong)
-- ---------------------------------------------------------------------------
create or replace function private.is_suspended()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.account_controls ac
    where ac.user_id = (select auth.uid())
      and ac.suspended_at is not null
  );
$$;

create or replace function private.is_moderator()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.account_controls ac
    where ac.user_id = (select auth.uid())
      and ac.role in ('moderator', 'admin')
  );
$$;

create or replace function private.is_admin()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.account_controls ac
    where ac.user_id = (select auth.uid())
      and ac.role = 'admin'
  );
$$;

create or replace function private.is_verified()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1
    from auth.users u
    where u.id = (select auth.uid())
      and u.email_confirmed_at is not null
  );
$$;

revoke all on function private.is_suspended() from public;
revoke all on function private.is_moderator() from public;
revoke all on function private.is_admin() from public;
revoke all on function private.is_verified() from public;

grant execute on function private.is_suspended() to anon, authenticated;
grant execute on function private.is_moderator() to anon, authenticated;
grant execute on function private.is_admin() to anon, authenticated;
grant execute on function private.is_verified() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Registrasi: profil + kontrol akun dibuat dalam satu transaksi
-- ---------------------------------------------------------------------------
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_display_name text;
begin
  v_display_name := coalesce(
    nullif(btrim(new.raw_user_meta_data ->> 'display_name'), ''),
    nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
    'Pengguna Baru'
  );
  v_display_name := left(v_display_name, 60);

  insert into public.profiles (id, display_name)
  values (new.id, v_display_name)
  on conflict (id) do nothing;

  insert into public.account_controls (user_id, role)
  values (new.id, 'user')
  on conflict (user_id) do nothing;

  return new;
end;
$$;

revoke all on function private.handle_new_user() from public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- ---------------------------------------------------------------------------
-- RLS: deny by default. `using (true)` hanya untuk tabel yang memang publik
-- sesuai matriks di RLS_POLICIES.md (profiles -> SELECT untuk semua).
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.account_controls enable row level security;

drop policy if exists profiles_select_public on public.profiles;
create policy profiles_select_public
  on public.profiles
  for select to anon, authenticated
  using (true);

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own
  on public.profiles
  for update to authenticated
  using (
    (select auth.uid()) = id
    and not private.is_suspended()
  )
  with check (
    (select auth.uid()) = id
    and not private.is_suspended()
  );

drop policy if exists account_controls_select_own_or_moderator on public.account_controls;
create policy account_controls_select_own_or_moderator
  on public.account_controls
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or private.is_moderator()
  );

-- Tidak ada policy INSERT/UPDATE/DELETE untuk klien di account_controls.

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant update (display_name, bio, avatar_path, portfolio_url) on public.profiles to authenticated;

revoke all on public.account_controls from anon, authenticated;
grant select on public.account_controls to authenticated;

-- ---------------------------------------------------------------------------
-- Assertion: migration gagal bila syarat keamanan dasar tidak terpenuhi
-- ---------------------------------------------------------------------------
do $$
declare
  v_missing text[] := array[]::text[];
begin
  if not exists (
    select 1
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relname = 'profiles'
      and c.relrowsecurity
  ) then
    v_missing := array_append(v_missing, 'RLS tidak aktif di public.profiles');
  end if;

  if not exists (
    select 1
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relname = 'account_controls'
      and c.relrowsecurity
  ) then
    v_missing := array_append(v_missing, 'RLS tidak aktif di public.account_controls');
  end if;

  if exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'account_controls'
      and polcmd in ('a', 'w', 'd', '*')
  ) then
    v_missing := array_append(v_missing, 'Ada policy tulis klien di account_controls');
  end if;

  if exists (
    select 1
    from information_schema.role_table_grants
    where table_schema = 'public'
      and table_name = 'account_controls'
      and grantee in ('anon', 'authenticated')
      and privilege_type in ('INSERT', 'UPDATE', 'DELETE')
  ) then
    v_missing := array_append(v_missing, 'Ada grant tulis klien di account_controls');
  end if;

  if not exists (
    select 1
    from pg_trigger
    where tgname = 'on_auth_user_created'
      and tgrelid = 'auth.users'::regclass
      and not tgisinternal
  ) then
    v_missing := array_append(v_missing, 'Trigger registrasi tidak terpasang');
  end if;

  if array_length(v_missing, 1) is not null then
    raise exception 'Phase 0 assertion gagal: %', array_to_string(v_missing, '; ');
  end if;
end;
$$;
