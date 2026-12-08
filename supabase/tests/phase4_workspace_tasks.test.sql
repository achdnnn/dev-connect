-- pgTAP untuk migration Phase 4 (workspace dan tugas).
-- Jalankan dengan: supabase test db

begin;
select plan(13);

insert into auth.users (id, aud, role, email, email_confirmed_at, raw_user_meta_data, created_at, updated_at)
values
  (
    '40000000-0000-4000-8000-000000000001',
    'authenticated', 'authenticated', 'owner4@example.test', now(),
    '{"display_name":"Owner 4"}'::jsonb, now(), now()
  ),
  (
    '40000000-0000-4000-8000-000000000002',
    'authenticated', 'authenticated', 'member4@example.test', now(),
    '{"display_name":"Member 4"}'::jsonb, now(), now()
  ),
  (
    '40000000-0000-4000-8000-000000000003',
    'authenticated', 'authenticated', 'outsider4@example.test', now(),
    '{"display_name":"Outsider 4"}'::jsonb, now(), now()
  ),
  (
    '40000000-0000-4000-8000-000000000004',
    'authenticated', 'authenticated', 'mod4@example.test', now(),
    '{"display_name":"Moderator 4"}'::jsonb, now(), now()
  );

update public.account_controls
set role = 'moderator'
where user_id = '40000000-0000-4000-8000-000000000004';

-- Owner buat proyek open & terima Member 4
set local role authenticated;
set local request.jwt.claim.sub = '40000000-0000-4000-8000-000000000001';
set local request.jwt.claims = '{"sub":"40000000-0000-4000-8000-000000000001","role":"authenticated"}';

select ok(
  (select count(*) = 1 from public.create_project(
    'Proyek Workspace 4',
    'Proyek uji isolasi workspace dan manajemen tugas.',
    'Deskripsi lengkap proyek uji untuk Phase 4 workspace dan tasks.',
    'web-app',
    null,
    4,
    true,
    array[]::uuid[],
    array[]::uuid[],
    array['Next.js']
  )),
  'owner membuat proyek Phase 4'
);

set local request.jwt.claim.sub = '40000000-0000-4000-8000-000000000002';
set local request.jwt.claims = '{"sub":"40000000-0000-4000-8000-000000000002","role":"authenticated"}';
select ok(
  public.submit_join_request(
    (select id from public.projects where title = 'Proyek Workspace 4'),
    'Bergabung untuk uji workspace'
  ) is not null,
  'member4 mengajukan permintaan'
);

set local request.jwt.claim.sub = '40000000-0000-4000-8000-000000000001';
set local request.jwt.claims = '{"sub":"40000000-0000-4000-8000-000000000001","role":"authenticated"}';
select lives_ok(
  $$select public.accept_join_request(
    (select id from public.join_requests where user_id = '40000000-0000-4000-8000-000000000002' limit 1)
  )$$,
  'owner menerima member4'
);

-- Owner buat tugas untuk member4 & menolak assignee non-anggota
insert into public.tasks (project_id, assignee_id, created_by, title, status)
values (
  (select id from public.projects where title = 'Proyek Workspace 4'),
  '40000000-0000-4000-8000-000000000002',
  '40000000-0000-4000-8000-000000000001',
  'Bangun halaman workspace',
  'todo'
);

select is(
  (select count(*) from public.tasks),
  1,
  'tugas berhasil dibuat dengan assignee anggota aktif'
);

select throws_ok(
  $$insert into public.tasks (project_id, assignee_id, created_by, title)
    values (
      (select id from public.projects where title = 'Proyek Workspace 4'),
      '40000000-0000-4000-8000-000000000003',
      '40000000-0000-4000-8000-000000000001',
      'Tugas assignee ilegal'
    )$$,
  'P0001', null,
  'trigger menolak assignee yang bukan anggota aktif proyek'
);

-- Member4 bisa membaca & mengubah status tugas, tetapi tidak bisa menghapus tugas buatan owner
set local request.jwt.claim.sub = '40000000-0000-4000-8000-000000000002';
set local request.jwt.claims = '{"sub":"40000000-0000-4000-8000-000000000002","role":"authenticated"}';

select is(
  (select count(*) from public.tasks),
  1,
  'anggota aktif dapat membaca tugas di workspace'
);

update public.tasks set status = 'in_progress' where title = 'Bangun halaman workspace';
select is(
  (select status from public.tasks where title = 'Bangun halaman workspace'),
  'in_progress',
  'anggota aktif dapat memperbarui status tugas'
);

delete from public.tasks where title = 'Bangun halaman workspace';
select is(
  (select count(*) from public.tasks where title = 'Bangun halaman workspace'),
  1,
  'anggota biasa tidak dapat menghapus tugas yang dibuat orang lain'
);

-- Non-anggota & moderator tidak dapat membaca tugas
set local request.jwt.claim.sub = '40000000-0000-4000-8000-000000000003';
set local request.jwt.claims = '{"sub":"40000000-0000-4000-8000-000000000003","role":"authenticated"}';
select is((select count(*) from public.tasks), 0, 'nonanggota tidak dapat melihat tugas workspace');

set local request.jwt.claim.sub = '40000000-0000-4000-8000-000000000004';
set local request.jwt.claims = '{"sub":"40000000-0000-4000-8000-000000000004","role":"authenticated"}';
select is((select count(*) from public.tasks), 0, 'moderator nonanggota tidak otomatis dapat mengakses workspace');

-- Owner mengeluarkan member4: assignee tugas dikosongkan dan member4 kehilangan akses
set local request.jwt.claim.sub = '40000000-0000-4000-8000-000000000001';
set local request.jwt.claims = '{"sub":"40000000-0000-4000-8000-000000000001","role":"authenticated"}';
select lives_ok(
  $$select public.remove_member(
    (select id from public.projects where title = 'Proyek Workspace 4'),
    '40000000-0000-4000-8000-000000000002'
  )$$,
  'owner dapat mengeluarkan anggota'
);

select is(
  (select assignee_id from public.tasks where title = 'Bangun halaman workspace'),
  null,
  'assignee tugas otomatis dikosongkan saat anggota dikeluarkan'
);

set local request.jwt.claim.sub = '40000000-0000-4000-8000-000000000002';
set local request.jwt.claims = '{"sub":"40000000-0000-4000-8000-000000000002","role":"authenticated"}';
select is(
  (select count(*) from public.tasks),
  0,
  'mantan anggota langsung kehilangan akses baca workspace'
);

select * from finish();
rollback;
