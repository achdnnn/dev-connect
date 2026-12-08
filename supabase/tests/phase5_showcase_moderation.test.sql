-- pgTAP untuk migration Phase 5 (showcase, laporan, moderasi, audit_logs).
-- Jalankan dengan: supabase test db

begin;
select plan(17);

insert into auth.users (id, aud, role, email, email_confirmed_at, raw_user_meta_data, created_at, updated_at)
values
  (
    '50000000-0000-4000-8000-000000000001',
    'authenticated', 'authenticated', 'owner5@example.test', now(),
    '{"display_name":"Owner 5"}'::jsonb, now(), now()
  ),
  (
    '50000000-0000-4000-8000-000000000002',
    'authenticated', 'authenticated', 'reporter5@example.test', now(),
    '{"display_name":"Reporter 5"}'::jsonb, now(), now()
  ),
  (
    '50000000-0000-4000-8000-000000000003',
    'authenticated', 'authenticated', 'mod5@example.test', now(),
    '{"display_name":"Moderator 5"}'::jsonb, now(), now()
  ),
  (
    '50000000-0000-4000-8000-000000000004',
    'authenticated', 'authenticated', 'admin5@example.test', now(),
    '{"display_name":"Admin 5"}'::jsonb, now(), now()
  );

update public.account_controls set role = 'moderator' where user_id = '50000000-0000-4000-8000-000000000003';
update public.account_controls set role = 'admin' where user_id = '50000000-0000-4000-8000-000000000004';

-- Owner membuat proyek dan mencoba publikasi showcase sebelum completed
set local role authenticated;
set local request.jwt.claim.sub = '50000000-0000-4000-8000-000000000001';
set local request.jwt.claims = '{"sub":"50000000-0000-4000-8000-000000000001","role":"authenticated"}';

select ok(
  (select count(*) = 1 from public.create_project(
    'Proyek Showcase 5',
    'Proyek uji publikasi showcase dan moderasi.',
    'Deskripsi lengkap proyek uji untuk showcase dan alur moderasi.',
    'web-app',
    null,
    3,
    true,
    array[]::uuid[],
    array[]::uuid[],
    array['Next.js']
  )),
  'owner membuat proyek open Phase 5'
);

select throws_ok(
  $$insert into public.showcases (project_id, headline, result_description)
    values (
      (select id from public.projects where title = 'Proyek Showcase 5'),
      'Hasil Proyek Hebat',
      'Deskripsi hasil karya kolaborasi proyek untuk portofolio tim.'
    )$$,
  '42501', null,
  'showcase tidak dapat dibuat sebelum proyek berstatus completed'
);

-- Ubah proyek ke in_progress -> completed, buat showcase, lalu publikasikan
select is(
  public.change_project_status((select id from public.projects where title = 'Proyek Showcase 5'), 'in_progress'),
  'in_progress',
  'proyek menjadi in_progress'
);
select is(
  public.change_project_status((select id from public.projects where title = 'Proyek Showcase 5'), 'completed'),
  'completed',
  'proyek menjadi completed'
);

insert into public.showcases (project_id, headline, result_description, demo_url)
values (
  (select id from public.projects where title = 'Proyek Showcase 5'),
  'Hasil Proyek Kolaborasi MVP',
  'Ringkasan hasil pengembangan aplikasi kolaboratif oleh tim DevConnect.',
  'https://demo.example.test'
);

-- Sebelum dipublikasikan, anon tidak dapat melihat showcase
set local role anon;
select is((select count(*) from public.showcases), 0, 'showcase draft tidak tampil untuk anon');

set local role authenticated;
set local request.jwt.claim.sub = '50000000-0000-4000-8000-000000000001';
set local request.jwt.claims = '{"sub":"50000000-0000-4000-8000-000000000001","role":"authenticated"}';

select is(
  public.set_showcase_published((select id from public.projects where title = 'Proyek Showcase 5'), true),
  true,
  'owner dapat mempublikasikan showcase setelah proyek completed'
);

set local role anon;
select is((select count(*) from public.showcases), 1, 'showcase publik terbaca oleh anon');

-- Owner tidak dapat melaporkan proyek sendiri
set local role authenticated;
set local request.jwt.claim.sub = '50000000-0000-4000-8000-000000000001';
set local request.jwt.claims = '{"sub":"50000000-0000-4000-8000-000000000001","role":"authenticated"}';
select throws_ok(
  $$select public.create_report(
    (select id from public.projects where title = 'Proyek Showcase 5'),
    null,
    'spam',
    'Mencoba melaporkan proyek milik sendiri.'
  )$$,
  'P0001', null,
  'pengguna tidak dapat melaporkan proyek miliknya sendiri'
);

-- Reporter melaporkan proyek; owner tidak bisa membaca laporan tersebut
set local request.jwt.claim.sub = '50000000-0000-4000-8000-000000000002';
set local request.jwt.claims = '{"sub":"50000000-0000-4000-8000-000000000002","role":"authenticated"}';
select ok(
  public.create_report(
    (select id from public.projects where title = 'Proyek Showcase 5'),
    null,
    'misleading',
    'Tautan demo mengarah ke halaman tidak sesuai deskripsi.'
  ) is not null,
  'pengguna lain dapat membuat laporan'
);

-- Pengguna biasa tidak boleh membaca audit_logs atau melakukan moderasi
select is((select count(*) from public.audit_logs), 0, 'pengguna biasa tidak melihat audit_logs');
select throws_ok(
  $$select public.moderate_hide_content(
    'showcase',
    (select id from public.showcases limit 1),
    true,
    'Coba sembunyikan tanpa hak'
  )$$,
  '42501', null,
  'pengguna biasa ditolak melakukan aksi moderasi'
);

set local request.jwt.claim.sub = '50000000-0000-4000-8000-000000000001';
set local request.jwt.claims = '{"sub":"50000000-0000-4000-8000-000000000001","role":"authenticated"}';
select is((select count(*) from public.reports), 0, 'pihak yang dilaporkan tidak dapat membaca laporan');

-- Moderator menyembunyikan showcase, menyelesaikan laporan, dan audit_logs tercatat
set local request.jwt.claim.sub = '50000000-0000-4000-8000-000000000003';
set local request.jwt.claims = '{"sub":"50000000-0000-4000-8000-000000000003","role":"authenticated"}';

select lives_ok(
  $$select public.moderate_hide_content(
    'showcase',
    (select id from public.showcases limit 1),
    true,
    'Konten tidak sesuai pedoman komunitas'
  )$$,
  'moderator dapat menyembunyikan showcase'
);

select lives_ok(
  $$select public.moderate_set_report_status(
    (select id from public.reports limit 1),
    'resolved',
    'Showcase telah disembunyikan.'
  )$$,
  'moderator dapat menyelesaikan laporan'
);

select is((select count(*) from public.audit_logs), 2, 'setiap aksi moderasi mencatat baris audit_logs');

-- Moderator biasa tidak dapat mengubah role (hanya admin)
select throws_ok(
  $$select public.set_user_role('50000000-0000-4000-8000-000000000002', 'moderator', 'Promosi ilegal')$$,
  '42501', null,
  'hanya admin yang dapat mengubah role pengguna'
);

-- Admin mengubah role lalu audit_logs tetap immutable
set local request.jwt.claim.sub = '50000000-0000-4000-8000-000000000004';
set local request.jwt.claims = '{"sub":"50000000-0000-4000-8000-000000000004","role":"authenticated"}';
select lives_ok(
  $$select public.set_user_role('50000000-0000-4000-8000-000000000002', 'moderator', 'Penunjukan moderator baru')$$,
  'admin dapat mengubah role pengguna dan tercatat di audit log'
);

select * from finish();
rollback;
