# Development Roadmap

## DevConnect MVP

Roadmap ini mengurutkan pekerjaan berdasarkan dependensi, bukan menjanjikan tanggal selesai. Pemetaan story ke fase ada di `STORY_POINTS.md`. Aksesibilitas, responsif (US-019, US-020), dan tes RLS berlaku di **setiap** fase.

## Phase 0 — Product & technical foundation

- [ ] Review dan setujui PRD (v2.0.0).
- [ ] Buat repository Git.
- [ ] Buat aplikasi Next.js (TypeScript) dan verifikasi versi terpasang.
- [ ] Buat project Supabase `dev` dan `prod`; instal Supabase CLI.
- [ ] Hubungkan repository ke Vercel; isi variabel environment (`DEPLOYMENT.md`).
- [ ] Setup Tailwind/UI base.
- [ ] Setup klien Supabase (browser/server) dan proxy/middleware refresh sesi.
- [ ] Migration dasar: schema `private`, fungsi pembantu, tabel `profiles` dan `account_controls`, trigger registrasi, RLS aktif.
- [ ] `.env.example` tanpa secret.
- [ ] Setup test runner (Vitest, Playwright, tes database), ESLint, Prettier.
- [ ] Buat layout dasar dan navigasi.
- [ ] Deploy pertama ke Vercel (preview) sebagai "walking skeleton".

**Exit criteria:** aplikasi berjalan lokal dan di Vercel preview, terhubung ke Supabase `dev`, migration berjalan, test dasar lulus.

## Phase 1 — Identity and profile (US-001, US-002, US-003)

- [x] Register/login/logout/reset password (Supabase Auth) dengan konfirmasi email.
- [x] Role dasar dan penolakan akun tersuspensi.
- [x] Profile CRUD dengan grant kolom.
- [x] Skills catalog dan user skills.
- [x] Policy RLS dan tes akses profil.

**Exit criteria:** pengguna dapat membuat akun dan mengelola profil dengan aman.

Catatan implementasi: unggah/file avatar ditunda karena Storage belum masuk fase ini. Kolom
`avatar_path` sudah ada dan diberi grant, tetapi UI hanya menampilkan status avatar (read-only).

Audit lanjutan: Server Actions ditempatkan di `src/actions/`, katalog skill di-seed dari
`supabase/seed.sql`, respons rute autentikasi memakai `Cache-Control: private, no-store`, dan form
mempunyai penanda required, `aria-describedby`/`aria-invalid`, ringkasan error, konfirmasi hapus,
serta target sentuh minimal 44px. Next 16 memancarkan `no-store` pada header final rute dinamis;
proxy dan callback tetap menetapkan `private, no-store`. Tipe database hasil generate masih
menunggu Supabase lokal yang dapat dijalankan.

## Phase 2 — Project discovery and management (US-004 s.d. US-009)

- [ ] Migration proyek, skills, teknologi, dan RLS.
- [ ] `create_project` dan `change_project_status` sesuai tabel transisi PRD §8.
- [ ] Project create/edit/draft/publish/close/reopen.
- [ ] Project listing/detail.
- [ ] Search/filter/pagination.
- [ ] Tes RLS dan fungsi.

**Exit criteria:** pengguna dapat menerbitkan proyek dan orang lain dapat menemukannya; draft dan konten tersembunyi tidak bocor.

## Phase 3 — Join requests and membership (US-010, US-011, US-012, US-021)

- [ ] `submit_join_request` / `withdraw_join_request`.
- [ ] Owner review dengan `accept_join_request` / `reject_join_request` (atomik, `FOR UPDATE`).
- [ ] `remove_member` / `leave_project` dan pengaktifan kembali keanggotaan.
- [ ] Partial unique index dan batas laju.
- [ ] Tes RLS, aksi ganda/bersamaan.

**Exit criteria:** alur permintaan bergabung konsisten dan tidak dapat dimanipulasi.

## Phase 4 — Workspace and tasks (US-013, US-014, US-015)

- [ ] Policy akses workspace (anggota `active`).
- [ ] Task CRUD dan validasi assignee (trigger).
- [ ] Task status updates.
- [ ] Mobile layout.
- [ ] Tes anggota/nonanggota/mantan anggota.

**Exit criteria:** anggota dapat mengelola pekerjaan; nonanggota dan mantan anggota tidak dapat melihat workspace.

## Phase 5 — Showcase and moderation (US-016, US-017, US-018)

- [ ] Showcase dan `set_showcase_published`.
- [ ] Storage bucket dan policy upload.
- [ ] `create_report`.
- [ ] Moderator review: sembunyikan konten, suspend akun, status laporan.
- [ ] `audit_logs` untuk semua aksi moderasi dan perubahan role.

**Exit criteria:** hasil proyek dapat dipublikasikan, konten bermasalah dapat dilaporkan, ditinjau, dan tindakannya tercatat.

## Phase 6 — QA and release

- [ ] End-to-end test alur utama.
- [ ] Security checklist (`SECURITY.md` §11) dan checklist rilis (`DEPLOYMENT.md` §7).
- [ ] Security advisor Supabase bersih dari temuan kritis.
- [ ] Responsive testing (360/768/1280px).
- [ ] Accessibility review.
- [ ] Production: variabel, redirect URL, SMTP kustom, security headers.
- [ ] Error logging dan halaman error aman.
- [ ] Seed/demo content berlabel demo; akun demo tanpa kredensial di repository.
- [ ] Uji coba dengan komunitas kecil.

**Exit criteria:** MVP siap diuji oleh pengguna terbatas.

## Aturan perubahan scope

Fitur baru yang tidak ada di PRD masuk backlog P1/P2. Jangan menambahkannya ke tengah fase tanpa mengevaluasi dampak terhadap keamanan, database, UI, dan jadwal.
