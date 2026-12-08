-- pgTAP untuk migration Phase 1 (identitas & profil).
-- Jalankan dengan: supabase test db
-- Catatan: seluruh blok di-rollback, tidak mengubah data permanen.

begin;
select plan(18);

-- ---------------------------------------------------------------------------
-- Data uji: trigger Phase 0 membuat profil dan account_controls.
-- ---------------------------------------------------------------------------
insert into auth.users (id, aud, role, email, email_confirmed_at, raw_user_meta_data, created_at, updated_at)
values
  (
    '10000000-0000-4000-8000-000000000001',
    'authenticated', 'authenticated', 'alice@example.test', now(),
    '{"display_name":"Alice"}'::jsonb, now(), now()
  ),
  (
    '10000000-0000-4000-8000-000000000002',
    'authenticated', 'authenticated', 'bob@example.test', now(),
    '{"display_name":"Bob"}'::jsonb, now(), now()
  ),
  (
    '10000000-0000-4000-8000-000000000003',
    'authenticated', 'authenticated', 'suspend@example.test', now(),
    '{"display_name":"Tersuspend"}'::jsonb, now(), now()
  );

update public.account_controls
set suspended_at = now(), suspended_reason = 'pengujian RLS'
where user_id = '10000000-0000-4000-8000-000000000003';

-- ---------------------------------------------------------------------------
-- Struktur, katalog, dan profil publik
-- ---------------------------------------------------------------------------
select ok(
  (select relrowsecurity from pg_class where oid = 'public.skills'::regclass),
  'RLS aktif di public.skills'
);
select ok(
  (select relrowsecurity from pg_class where oid = 'public.user_skills'::regclass),
  'RLS aktif di public.user_skills'
);
select ok(
  (select count(*) > 0 from public.skills),
  'katalog skill tersedia dari seed.sql'
);
select ok(
  not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles'
      and column_name in ('email', 'phone', 'raw_user_meta_data')
  ),
  'tabel profil publik tidak menyalin email atau data privat'
);
select ok(
  not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'user_skills' and polcmd in ('u', '*')
  ),
  'tidak ada policy UPDATE langsung di user_skills'
);

-- ---------------------------------------------------------------------------
-- anon: profil publik terbaca, tulis ditolak
-- ---------------------------------------------------------------------------
set local role anon;
select ok(
  (select display_name = 'Alice' from public.profiles where id = '10000000-0000-4000-8000-000000000001'),
  'anon dapat membaca profil publik tanpa memerlukan sesi'
);
select throws_ok(
  $$insert into public.user_skills (user_id, skill_id)
    values ('10000000-0000-4000-8000-000000000001', (select id from public.skills limit 1))$$,
  '42501', null,
  'anon tidak dapat menambahkan user_skills'
);
select throws_ok(
  $$insert into public.skills (name, slug) values ('Jahat', 'jahat')$$,
  '42501', null,
  'anon tidak dapat menambah katalog skill'
);

-- ---------------------------------------------------------------------------
-- Alice: hanya profil dan skill sendiri yang dapat diubah
-- ---------------------------------------------------------------------------
set local role authenticated;
set local request.jwt.claim.sub = '10000000-0000-4000-8000-000000000001';
set local request.jwt.claims = '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated"}';

update public.profiles
set display_name = 'Alice Diubah', bio = 'Bio baru', portfolio_url = 'https://contoh.test'
where id = '10000000-0000-4000-8000-000000000001';
select is(
  (select display_name from public.profiles where id = '10000000-0000-4000-8000-000000000001'),
  'Alice Diubah',
  'pemilik dapat memperbarui profilnya'
);

update public.profiles
set display_name = 'Bob Diserang'
where id = '10000000-0000-4000-8000-000000000002';
select is(
  (select display_name from public.profiles where id = '10000000-0000-4000-8000-000000000002'),
  'Bob',
  'pemilik tidak dapat memperbarui profil pengguna lain'
);

select throws_ok(
  $$update public.account_controls set role = 'admin', suspended_at = now()
    where user_id = '10000000-0000-4000-8000-000000000001'$$,
  '42501', null,
  'klien tidak dapat mengubah role atau status suspend'
);
select throws_ok(
  $$update public.profiles set created_at = now()
    where id = '10000000-0000-4000-8000-000000000001'$$,
  '42501', null,
  'klien tidak memiliki grant UPDATE pada kolom privat profil'
);

insert into public.user_skills (user_id, skill_id, proficiency_label)
values (
  '10000000-0000-4000-8000-000000000001',
  (select id from public.skills where slug = 'typescript'),
  'Menengah'
);
select is(
  (select count(*) from public.user_skills where user_id = '10000000-0000-4000-8000-000000000001'),
  1,
  'pemilik dapat menambahkan skill miliknya'
);
select throws_ok(
  $$insert into public.user_skills (user_id, skill_id)
    values ('10000000-0000-4000-8000-000000000002', (select id from public.skills where slug = 'react'))$$,
  '42501', null,
  'pemilik tidak dapat menambahkan skill atas nama pengguna lain'
);
select throws_ok(
  $$delete from public.user_skills where user_id = '10000000-0000-4000-8000-000000000002'$$,
  '42501', null,
  'pemilik tidak dapat menghapus skill pengguna lain'
);

-- ---------------------------------------------------------------------------
-- Bob: dapat melihat skill Alice, tetapi tidak dapat menulisnya
-- ---------------------------------------------------------------------------
set local request.jwt.claim.sub = '10000000-0000-4000-8000-000000000002';
set local request.jwt.claims = '{"sub":"10000000-0000-4000-8000-000000000002","role":"authenticated"}';
select ok(
  (select count(*) = 1 from public.user_skills where user_id = '10000000-0000-4000-8000-000000000001'),
  'skill pengguna lain dapat dibaca publik'
);
select is(
  (select count(*) from public.user_skills where user_id = '10000000-0000-4000-8000-000000000002'),
  0,
  'pengguna lain tidak melihat baris skill yang tidak ada'
);

-- ---------------------------------------------------------------------------
-- Akun tersuspend: semua jalur tulis ditolak RLS
-- ---------------------------------------------------------------------------
set local request.jwt.claim.sub = '10000000-0000-4000-8000-000000000003';
set local request.jwt.claims = '{"sub":"10000000-0000-4000-8000-000000000003","role":"authenticated"}';

insert into public.user_skills (user_id, skill_id)
values (
  '10000000-0000-4000-8000-000000000003',
  (select id from public.skills where slug = 'go')
);
select is(
  (select count(*) from public.user_skills where user_id = '10000000-0000-4000-8000-000000000003'),
  0,
  'akun tersuspend tidak dapat menambahkan skill'
);

select * from finish();
rollback;
