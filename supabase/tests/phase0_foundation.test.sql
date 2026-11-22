-- pgTAP untuk migration Phase 0.
-- Jalankan dengan: supabase test db
-- Catatan: file ini tidak mengubah data permanen (seluruh blok di-rollback).

begin;
select plan(11);

-- ---------------------------------------------------------------------------
-- Data uji. Trigger registrasi harus membuat profil + account_controls.
-- ---------------------------------------------------------------------------
insert into auth.users (id, aud, role, email, email_confirmed_at, raw_user_meta_data, created_at, updated_at)
values
  (
    '00000000-0000-4000-8000-000000000001',
    'authenticated', 'authenticated', 'user@example.test', now(),
    '{"display_name":"User Biasa"}'::jsonb, now(), now()
  ),
  (
    '00000000-0000-4000-8000-000000000002',
    'authenticated', 'authenticated', 'moderator@example.test', now(),
    '{"display_name":"Moderator Uji"}'::jsonb, now(), now()
  ),
  (
    '00000000-0000-4000-8000-000000000003',
    'authenticated', 'authenticated', 'suspended@example.test', now(),
    '{"display_name":"Akun Tersuspend"}'::jsonb, now(), now()
  );

update public.account_controls
set role = 'moderator'
where user_id = '00000000-0000-4000-8000-000000000002';

update public.account_controls
set suspended_at = now(), suspended_reason = 'akun uji'
where user_id = '00000000-0000-4000-8000-000000000003';

-- ---------------------------------------------------------------------------
-- Struktur dan RLS
-- ---------------------------------------------------------------------------
select ok(
  (select relrowsecurity from pg_class where oid = 'public.profiles'::regclass),
  'RLS aktif di public.profiles'
);

select ok(
  (select relrowsecurity from pg_class where oid = 'public.account_controls'::regclass),
  'RLS aktif di public.account_controls'
);

select is(
  (select display_name from public.profiles where id = '00000000-0000-4000-8000-000000000001'),
  'User Biasa',
  'trigger registrasi membuat profil dengan display_name dari metadata'
);

select is(
  (select role from public.account_controls where user_id = '00000000-0000-4000-8000-000000000002'),
  'moderator',
  'trigger registrasi membuat account_controls yang dapat diatur moderator'
);

-- ---------------------------------------------------------------------------
-- anon
-- ---------------------------------------------------------------------------
set local role anon;
select throws_ok(
  $$select * from public.account_controls$$,
  '42501',
  null,
  'anon tidak memiliki grant SELECT pada account_controls'
);
select ok(
  (select count(*) >= 3 from public.profiles),
  'anon dapat membaca profil sesuai matriks RLS'
);

-- ---------------------------------------------------------------------------
-- pengguna biasa
-- ---------------------------------------------------------------------------
set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000001';
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000001","role":"authenticated"}';

select is(
  (select count(*) from public.account_controls),
  1,
  'pengguna biasa hanya melihat baris account_controls miliknya'
);

select throws_ok(
  $$update public.account_controls set role = 'admin' where user_id = '00000000-0000-4000-8000-000000000001'$$,
  '42501',
  null,
  'pengguna biasa tidak dapat mengubah role'
);

update public.profiles
set bio = 'Bio dari pengguna uji'
where id = '00000000-0000-4000-8000-000000000001';

select is(
  (select bio from public.profiles where id = '00000000-0000-4000-8000-000000000001'),
  'Bio dari pengguna uji',
  'pengguna biasa dapat memperbarui kolom profil yang diizinkan'
);

-- ---------------------------------------------------------------------------
-- moderator
-- ---------------------------------------------------------------------------
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000002';
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000002","role":"authenticated"}';

select is(
  (select count(*) from public.account_controls),
  3,
  'moderator dapat melihat seluruh account_controls'
);

-- ---------------------------------------------------------------------------
-- akun tersuspend
-- ---------------------------------------------------------------------------
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000003';
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000003","role":"authenticated"}';

update public.profiles
set display_name = 'Tidak boleh diubah'
where id = '00000000-0000-4000-8000-000000000003';

select is(
  (select display_name from public.profiles where id = '00000000-0000-4000-8000-000000000003'),
  'Akun Tersuspend',
  'akun tersuspend ditolak menulis profil'
);

select * from finish();
rollback;
