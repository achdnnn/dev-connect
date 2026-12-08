-- pgTAP untuk migration Phase 2 (proyek, discovery, status, RLS).
-- Jalankan dengan: supabase test db

begin;
select plan(17);

insert into auth.users (id, aud, role, email, email_confirmed_at, raw_user_meta_data, created_at, updated_at)
values
  (
    '20000000-0000-4000-8000-000000000001',
    'authenticated', 'authenticated', 'owner@example.test', now(),
    '{"display_name":"Owner Uji"}'::jsonb, now(), now()
  ),
  (
    '20000000-0000-4000-8000-000000000002',
    'authenticated', 'authenticated', 'other@example.test', now(),
    '{"display_name":"Other Uji"}'::jsonb, now(), now()
  ),
  (
    '20000000-0000-4000-8000-000000000003',
    'authenticated', 'authenticated', 'unverified@example.test', null,
    '{"display_name":"Belum Verifikasi"}'::jsonb, now(), now()
  );

-- ---------------------------------------------------------------------------
-- 1. Struktur & RLS
-- ---------------------------------------------------------------------------
select ok(
  (select relrowsecurity from pg_class where oid = 'public.projects'::regclass),
  'RLS aktif di public.projects'
);
select ok(
  (select relrowsecurity from pg_class where oid = 'public.project_members'::regclass),
  'RLS aktif di public.project_members'
);

-- ---------------------------------------------------------------------------
-- 2. Owner membuat draft dan proyek open
-- ---------------------------------------------------------------------------
set local role authenticated;
set local request.jwt.claim.sub = '20000000-0000-4000-8000-000000000001';
set local request.jwt.claims = '{"sub":"20000000-0000-4000-8000-000000000001","role":"authenticated"}';

select ok(
  (select count(*) = 1 from public.create_project(
    'Proyek Draft Rahasia',
    'Ringkasan proyek draft yang cukup panjang.',
    'Deskripsi lengkap proyek draft untuk pengujian visibilitas RLS.',
    'web-app',
    '5 jam/minggu',
    4,
    false,
    array[(select id from public.skills where slug = 'typescript')],
    array[]::uuid[],
    array['Next.js', 'Supabase']
  )),
  'owner dapat membuat proyek draft via create_project'
);

select ok(
  (select count(*) = 1 from public.create_project(
    'Proyek Terbuka Kolaborasi',
    'Ringkasan proyek terbuka untuk kontributor baru.',
    'Deskripsi lengkap proyek terbuka yang dapat ditemukan di katalog publik.',
    'developer-tools',
    '8 jam/minggu',
    5,
    true,
    array[(select id from public.skills where slug = 'react')],
    array[]::uuid[],
    array['TypeScript']
  )),
  'owner terverifikasi dapat mempublikasikan proyek langsung menjadi open'
);

select is(
  (select count(*) from public.project_members pm
   join public.projects p on p.id = pm.project_id
   where p.owner_id = '20000000-0000-4000-8000-000000000001'
     and pm.project_role = 'owner'
     and pm.status = 'active'),
  2,
  'create_project otomatis mencatat owner sebagai project_members aktif'
);

-- ---------------------------------------------------------------------------
-- 3. Transisi status sesuai tabel PRD §8
-- ---------------------------------------------------------------------------
select is(
  public.change_project_status(
    (select id from public.projects where title = 'Proyek Terbuka Kolaborasi'),
    'in_progress'
  ),
  'in_progress',
  'transisi open -> in_progress diizinkan'
);

select is(
  public.change_project_status(
    (select id from public.projects where title = 'Proyek Terbuka Kolaborasi'),
    'completed'
  ),
  'completed',
  'transisi in_progress -> completed diizinkan dan completed_at diisi'
);

select ok(
  (select completed_at is not null from public.projects where title = 'Proyek Terbuka Kolaborasi'),
  'completed_at terisi saat status menjadi completed'
);

select throws_ok(
  $$select public.change_project_status(
    (select id from public.projects where title = 'Proyek Terbuka Kolaborasi'),
    'open'
  )$$,
  'P0001', null,
  'status completed bersifat final dan menolak transisi kembali ke open'
);

select throws_ok(
  $$update public.projects set status = 'closed' where title = 'Proyek Draft Rahasia'$$,
  '42501', null,
  'klien tidak memiliki grant UPDATE langsung pada kolom status'
);

select throws_ok(
  $$update public.projects set owner_id = '20000000-0000-4000-8000-000000000002' where title = 'Proyek Draft Rahasia'$$,
  '42501', null,
  'klien tidak dapat memalsukan owner_id'
);

-- ---------------------------------------------------------------------------
-- 4. Anon & pengguna lain tidak melihat draft atau mengubah proyek owner
-- ---------------------------------------------------------------------------
set local role anon;
select is(
  (select count(*) from public.projects where title = 'Proyek Draft Rahasia'),
  0,
  'anon tidak dapat melihat proyek draft'
);
select is(
  (select count(*) from public.projects where title = 'Proyek Terbuka Kolaborasi'),
  1,
  'anon dapat melihat proyek yang sudah dipublikasikan dan tidak disembunyikan'
);

set local role authenticated;
set local request.jwt.claim.sub = '20000000-0000-4000-8000-000000000002';
set local request.jwt.claims = '{"sub":"20000000-0000-4000-8000-000000000002","role":"authenticated"}';

select is(
  (select count(*) from public.projects where title = 'Proyek Draft Rahasia'),
  0,
  'pengguna lain tidak dapat melihat proyek draft milik owner'
);

update public.projects set title = 'Dibajak' where title = 'Proyek Terbuka Kolaborasi';
select is(
  (select title from public.projects where title = 'Proyek Terbuka Kolaborasi'),
  'Proyek Terbuka Kolaborasi',
  'pengguna lain tidak dapat mengubah proyek milik owner'
);

select throws_ok(
  $$select public.change_project_status(
    (select id from public.projects where title = 'Proyek Draft Rahasia'),
    'open'
  )$$,
  '42501', null,
  'pengguna lain tidak dapat mengubah status proyek milik owner'
);

-- ---------------------------------------------------------------------------
-- 5. Pengguna belum terverifikasi email tidak dapat mempublikasikan proyek
-- ---------------------------------------------------------------------------
set local request.jwt.claim.sub = '20000000-0000-4000-8000-000000000003';
set local request.jwt.claims = '{"sub":"20000000-0000-4000-8000-000000000003","role":"authenticated"}';

select throws_ok(
  $$select public.create_project(
    'Proyek Tanpa Verifikasi',
    'Ringkasan proyek untuk user belum terverifikasi email.',
    'Deskripsi lengkap proyek yang mencoba langsung dipublikasikan.',
    'web-app',
    null,
    null,
    true,
    array[]::uuid[],
    array[]::uuid[],
    array[]::text[]
  )$$,
  '42501', null,
  'akun belum verifikasi email ditolak saat mempublikasikan proyek'
);

select * from finish();
rollback;
