-- Phase 1 — identitas dan profil DevConnect
-- Katalog skill, skill pengguna, dan penguatan grant/RLS untuk profil.
-- Jangan mengubah file ini setelah diterapkan; buat migration baru.

-- ---------------------------------------------------------------------------
-- Katalog skill: hanya dapat ditulis lewat migration/seed, bukan klien.
-- ---------------------------------------------------------------------------
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null unique
    constraint skills_name_length check (char_length(btrim(name)) between 1 and 80),
  slug text not null unique
    constraint skills_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  created_at timestamptz not null default now()
);

comment on table public.skills is
  'Katalog skill yang dikelola lewat migration/seed. Klien tidak memiliki grant tulis.';

-- ---------------------------------------------------------------------------
-- Skill pengguna: pengguna hanya mengelola baris miliknya sendiri.
-- ---------------------------------------------------------------------------
create table if not exists public.user_skills (
  user_id uuid not null references public.profiles (id) on delete cascade,
  skill_id uuid not null references public.skills (id) on delete restrict,
  proficiency_label text
    constraint user_skills_proficiency_length check (
      proficiency_label is null or char_length(btrim(proficiency_label)) <= 40
    ),
  created_at timestamptz not null default now(),
  primary key (user_id, skill_id)
);

comment on table public.user_skills is
  'Klaim skill pengguna. proficiency_label adalah klaim sendiri, bukan sertifikasi.';

create index if not exists user_skills_skill_id_idx on public.user_skills (skill_id);

-- ---------------------------------------------------------------------------
-- RLS: deny by default, lalu policy selektif sesuai RLS_POLICIES.md.
-- ---------------------------------------------------------------------------
alter table public.skills enable row level security;
alter table public.user_skills enable row level security;

drop policy if exists skills_select_public on public.skills;
create policy skills_select_public
  on public.skills
  for select to anon, authenticated
  using (true);

drop policy if exists user_skills_select_public on public.user_skills;
create policy user_skills_select_public
  on public.user_skills
  for select to anon, authenticated
  using (true);

drop policy if exists user_skills_insert_own on public.user_skills;
create policy user_skills_insert_own
  on public.user_skills
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and not private.is_suspended()
  );

drop policy if exists user_skills_delete_own on public.user_skills;
create policy user_skills_delete_own
  on public.user_skills
  for delete to authenticated
  using (
    user_id = (select auth.uid())
    and not private.is_suspended()
  );

-- Tidak ada policy UPDATE pada user_skills; label dihapus dan ditambah kembali
-- bila ingin diubah, sehingga jalur tulis tetap sederhana dan diaudit RLS.

revoke all on public.skills from anon, authenticated;
grant select on public.skills to anon, authenticated;

revoke all on public.user_skills from anon, authenticated;
grant select on public.user_skills to anon, authenticated;
grant insert (user_id, skill_id, proficiency_label) on public.user_skills to authenticated;
grant delete on public.user_skills to authenticated;

-- Katalog skill diisi dari `supabase/seed.sql` sesuai konvensi DATABASE_DESIGN.md §7.

-- ---------------------------------------------------------------------------
-- Assertion: migration gagal bila syarat keamanan Phase 1 tidak terpenuhi.
-- ---------------------------------------------------------------------------
do $$
declare
  v_missing text[] := array[]::text[];
begin
  if not exists (
    select 1 from pg_class where oid = 'public.skills'::regclass and relrowsecurity
  ) then
    v_missing := array_append(v_missing, 'RLS tidak aktif di public.skills');
  end if;

  if not exists (
    select 1 from pg_class where oid = 'public.user_skills'::regclass and relrowsecurity
  ) then
    v_missing := array_append(v_missing, 'RLS tidak aktif di public.user_skills');
  end if;

  if exists (
    select 1
    from information_schema.role_table_grants
    where table_schema = 'public'
      and table_name = 'skills'
      and grantee in ('anon', 'authenticated')
      and privilege_type in ('INSERT', 'UPDATE', 'DELETE')
  ) then
    v_missing := array_append(v_missing, 'Ada grant tulis klien di public.skills');
  end if;

  if exists (
    select 1
    from information_schema.role_table_grants
    where table_schema = 'public'
      and table_name = 'user_skills'
      and grantee = 'anon'
      and privilege_type in ('INSERT', 'UPDATE', 'DELETE')
  ) then
    v_missing := array_append(v_missing, 'anon memiliki grant tulis di public.user_skills');
  end if;

  if exists (
    select 1
    from information_schema.role_column_grants
    where table_schema = 'public'
      and table_name = 'profiles'
      and grantee = 'authenticated'
      and privilege_type = 'UPDATE'
      and column_name not in ('display_name', 'bio', 'avatar_path', 'portfolio_url')
  ) then
    v_missing := array_append(v_missing, 'Grant UPDATE profil melebihi kolom yang diizinkan');
  end if;

  if exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'user_skills'
      and polcmd in ('u', '*')
  ) then
    v_missing := array_append(v_missing, 'Ada policy UPDATE langsung di public.user_skills');
  end if;

  if array_length(v_missing, 1) is not null then
    raise exception 'Phase 1 assertion gagal: %', array_to_string(v_missing, '; ');
  end if;
end;
$$;
