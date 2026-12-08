-- pgTAP untuk migration Phase 3 (join requests dan membership).
-- Jalankan dengan: supabase test db

begin;
select plan(17);

insert into auth.users (id, aud, role, email, email_confirmed_at, raw_user_meta_data, created_at, updated_at)
values
  (
    '30000000-0000-4000-8000-000000000001',
    'authenticated', 'authenticated', 'owner3@example.test', now(),
    '{"display_name":"Owner 3"}'::jsonb, now(), now()
  ),
  (
    '30000000-0000-4000-8000-000000000002',
    'authenticated', 'authenticated', 'seeker3@example.test', now(),
    '{"display_name":"Seeker 3"}'::jsonb, now(), now()
  ),
  (
    '30000000-0000-4000-8000-000000000003',
    'authenticated', 'authenticated', 'other3@example.test', now(),
    '{"display_name":"Other 3"}'::jsonb, now(), now()
  );

-- Owner membuat proyek open
set local role authenticated;
set local request.jwt.claim.sub = '30000000-0000-4000-8000-000000000001';
set local request.jwt.claims = '{"sub":"30000000-0000-4000-8000-000000000001","role":"authenticated"}';

select ok(
  (select count(*) = 1 from public.create_project(
    'Proyek Phase 3',
    'Proyek uji permintaan bergabung dan keanggotaan.',
    'Deskripsi lengkap proyek uji untuk alur join request dan keanggotaan.',
    'web-app',
    null,
    4,
    true,
    array[]::uuid[],
    array[]::uuid[],
    array['Next.js']
  )),
  'owner membuat proyek open untuk Phase 3'
);

select throws_ok(
  $$select public.submit_join_request(
    (select id from public.projects where title = 'Proyek Phase 3'),
    'Saya pemilik ingin ikut'
  )$$,
  'P0001', null,
  'pemilik tidak dapat mengajukan join request ke proyek sendiri'
);

-- Seeker mengajukan join request
set local request.jwt.claim.sub = '30000000-0000-4000-8000-000000000002';
set local request.jwt.claims = '{"sub":"30000000-0000-4000-8000-000000000002","role":"authenticated"}';

select ok(
  public.submit_join_request(
    (select id from public.projects where title = 'Proyek Phase 3'),
    'Saya tertarik membantu bagian frontend Next.js.'
  ) is not null,
  'seeker dapat mengajukan join request'
);

select throws_ok(
  $$select public.submit_join_request(
    (select id from public.projects where title = 'Proyek Phase 3'),
    'Mengajukan ulang saat masih pending'
  )$$,
  '23505', null,
  'tidak boleh ada dua join request pending untuk proyek dan user yang sama'
);

-- Seeker tidak bisa menerima permintaannya sendiri
select throws_ok(
  $$select public.accept_join_request(
    (select id from public.join_requests where user_id = '30000000-0000-4000-8000-000000000002' limit 1)
  )$$,
  '42501', null,
  'pemohon tidak dapat menerima join request miliknya sendiri'
);

-- Seeker menarik permintaan lalu mengajukan lagi
select lives_ok(
  $$select public.withdraw_join_request(
    (select id from public.join_requests where user_id = '30000000-0000-4000-8000-000000000002' limit 1)
  )$$,
  'pemohon dapat menarik permintaan pending'
);

select ok(
  public.submit_join_request(
    (select id from public.projects where title = 'Proyek Phase 3'),
    'Mengajukan kembali setelah ditarik.'
  ) is not null,
  'pemohon dapat mengajukan kembali setelah permintaan ditarik'
);

-- Other tidak bisa membaca join request milik Seeker
set local request.jwt.claim.sub = '30000000-0000-4000-8000-000000000003';
set local request.jwt.claims = '{"sub":"30000000-0000-4000-8000-000000000003","role":"authenticated"}';
select is(
  (select count(*) from public.join_requests),
  0,
  'pengguna lain tidak dapat melihat join request yang bukan miliknya'
);

-- Owner menerima permintaan Seeker
set local request.jwt.claim.sub = '30000000-0000-4000-8000-000000000001';
set local request.jwt.claims = '{"sub":"30000000-0000-4000-8000-000000000001","role":"authenticated"}';

select lives_ok(
  $$select public.accept_join_request(
    (select id from public.join_requests where user_id = '30000000-0000-4000-8000-000000000002' and status = 'pending')
  )$$,
  'owner dapat menerima join request pending'
);

-- Aksi ganda pada request yang sudah accepted ditolak
select throws_ok(
  $$select public.accept_join_request(
    (select id from public.join_requests where user_id = '30000000-0000-4000-8000-000000000002' and status = 'accepted' limit 1)
  )$$,
  'P0001', null,
  'aksi ganda accept_join_request ditolak'
);

select is(
  (select count(*) from public.project_members
   where user_id = '30000000-0000-4000-8000-000000000002' and status = 'active'),
  1,
  'seeker tercatat sebagai anggota active'
);

-- Owner tidak bisa keluar dari proyek
select throws_ok(
  $$select public.leave_project((select id from public.projects where title = 'Proyek Phase 3'))$$,
  'P0001', null,
  'pemilik tidak dapat keluar dari proyek sendiri'
);

-- Seeker keluar dari proyek, lalu bergabung lagi dan diaktifkan kembali
set local request.jwt.claim.sub = '30000000-0000-4000-8000-000000000002';
set local request.jwt.claims = '{"sub":"30000000-0000-4000-8000-000000000002","role":"authenticated"}';

select lives_ok(
  $$select public.leave_project((select id from public.projects where title = 'Proyek Phase 3'))$$,
  'anggota dapat keluar dari proyek'
);

select is(
  (select status from public.project_members
   where user_id = '30000000-0000-4000-8000-000000000002'),
  'left',
  'riwayat keanggotaan tersimpan dengan status left'
);

select ok(
  public.submit_join_request(
    (select id from public.projects where title = 'Proyek Phase 3'),
    'Ingin bergabung kembali ke proyek.'
  ) is not null,
  'mantan anggota dapat mengajukan permintaan kembali saat proyek open'
);

set local request.jwt.claim.sub = '30000000-0000-4000-8000-000000000001';
set local request.jwt.claims = '{"sub":"30000000-0000-4000-8000-000000000001","role":"authenticated"}';

select lives_ok(
  $$select public.accept_join_request(
    (select id from public.join_requests where user_id = '30000000-0000-4000-8000-000000000002' and status = 'pending')
  )$$,
  'owner dapat mengaktifkan kembali mantan anggota'
);

select is(
  (select count(*) from public.project_members
   where user_id = '30000000-0000-4000-8000-000000000002' and status = 'active'),
  1,
  'pengaktifan kembali memakai baris keanggotaan yang sama tanpa duplikasi'
);

select * from finish();
rollback;
