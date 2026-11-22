# Database Design

## DevConnect MVP — Supabase Postgres

Rancangan relasional untuk Postgres di Supabase. Nama tabel/kolom dapat disesuaikan saat implementasi, tetapi perubahan harus konsisten dengan aturan bisnis di `PRD.md` dan matriks akses di `RLS_POLICIES.md`.

## 1. Konvensi

- Primary key `uuid` dengan `default gen_random_uuid()`, kecuali `profiles.id` yang sama dengan `auth.users.id`.
- Waktu memakai `timestamptz`. Kolom `updated_at` diperbarui trigger.
- Status disimpan sebagai `text` dengan `CHECK`, bukan tipe enum Postgres, agar migrasi mudah.
- Nama tabel/kolom `snake_case`.
- **RLS wajib aktif di setiap tabel** schema `public`.
- Fungsi pembantu keamanan diletakkan di schema `private` (tidak diekspos Data API).
- Email pengguna tetap di `auth.users` dan **tidak disalin** ke tabel publik.

## 2. Entitas inti

### profiles

- id (PK, FK `auth.users`)
- display_name (1–60 karakter)
- bio (nullable, maks 500)
- avatar_path (nullable)
- portfolio_url (nullable; http/https)
- created_at, updated_at
- Dibuat oleh trigger saat registrasi. Nama tampilan berasal dari data pendaftaran dengan nilai cadangan netral, **bukan** dari bagian depan email.

### account_controls

Data kontrol akun yang tidak boleh diubah pengguna.

- user_id (PK, FK profiles)
- role (`user`, `moderator`, `admin`; default `user`)
- suspended_at (nullable)
- suspended_reason (nullable)
- updated_at
- Dibuat oleh trigger yang sama. **Role tidak boleh disimpan di `user_metadata`** karena dapat diubah pengguna.

### skills

- id (PK), name (unique), slug (unique), created_at
- Katalog dikelola lewat migration/seed; klien tidak menulis.

### user_skills

- user_id (FK profiles), skill_id (FK skills)
- proficiency_label (nullable; klaim pengguna, bukan sertifikasi)
- PK (user_id, skill_id)

### projects

- id (PK), owner_id (FK profiles)
- title (3–120), slug (unique), summary (maks 300), description
- category
- status (`draft`, `open`, `in_progress`, `completed`, `closed`)
- commitment_label (nullable)
- published_at, completed_at (nullable)
- hidden_at, hidden_by (nullable; diisi moderator)
- created_at, updated_at, deleted_at (soft delete oleh pemilik)

### project_skills

- project_id (FK), skill_id (FK), is_required (boolean)
- PK (project_id, skill_id)

### project_technologies

- id (PK), project_id (FK), name
- unique (project_id, lower(name))

### project_members

- id (PK), project_id (FK), user_id (FK profiles)
- project_role (`owner`, `member`)
- status (`active`, `removed`, `left`)
- joined_at, ended_at (nullable)
- unique (project_id, user_id)
- unique (project_id) where project_role = 'owner' (tepat satu owner)
- Hanya baris `active` yang punya akses workspace. Bergabung kembali mengaktifkan baris yang sama (status `active`, `ended_at` dikosongkan, `joined_at` diperbarui).

### join_requests

- id (PK), project_id (FK), user_id (FK profiles)
- message (maks 500)
- status (`pending`, `accepted`, `rejected`, `withdrawn`)
- reviewed_by (nullable FK profiles), reviewed_at (nullable)
- created_at, updated_at
- **Partial unique index:** unique (project_id, user_id) where status = 'pending'.

### tasks

- id (PK), project_id (FK), assignee_id (nullable FK profiles), created_by (FK profiles)
- title (maks 150), description (nullable)
- status (`todo`, `in_progress`, `done`)
- due_date (nullable)
- created_at, updated_at

### showcases

- id (PK), project_id (FK, unique)
- headline, result_description
- demo_url, repository_url (nullable; http/https)
- cover_image_path (nullable)
- is_published (boolean), published_at (nullable)
- hidden_at, hidden_by (nullable)
- created_at, updated_at

### reports

- id (PK), reporter_id (FK profiles)
- project_id (nullable FK), reported_user_id (nullable FK profiles)
- category (`spam`, `inappropriate`, `misleading`, `harassment`, `other`)
- description
- status (`pending`, `reviewed`, `resolved`, `rejected`)
- resolution_note (nullable)
- reviewed_by (nullable FK profiles), reviewed_at (nullable)
- created_at, updated_at
- CHECK: tepat satu dari `project_id` atau `reported_user_id` terisi.

### audit_logs

Tidak dapat diubah setelah dibuat.

- id (PK), actor_id (nullable FK profiles, `ON DELETE SET NULL`)
- action (misalnya `report.resolved`, `project.hidden`, `showcase.hidden`, `user.suspended`, `user.role_changed`, `member.removed`, `project.status_changed`)
- subject_type (`project`, `showcase`, `user`, `report`, `project_member`)
- subject_id (uuid)
- reason (nullable)
- metadata (jsonb nullable; nilai sebelum/sesudah. Dilarang berisi password, token, atau data pribadi)
- created_at

## 3. Relasi

- Profile 1:N Projects sebagai owner.
- Profile M:N Skills melalui user_skills.
- Project M:N Skills melalui project_skills.
- Project 1:N ProjectTechnologies.
- Profile M:N Projects melalui project_members.
- Project 1:N JoinRequests dan 1:N Tasks.
- Profile 1:N Tasks sebagai assignee/creator.
- Project 0..1 Showcase.
- Profile 1:N Reports sebagai reporter; Report menunjuk Project atau Profile.
- Profile 1:N AuditLogs sebagai actor.

## 4. Constraint dan integritas

- Foreign key memakai aturan delete yang dipikirkan; jangan cascade menghapus histori penting (join_requests, reports, audit_logs, project_members).
- Satu join request `pending` per pasangan project-user dijaga **partial unique index**, ditambah validasi di fungsi.
- Assignee task harus anggota `active` dari proyek yang sama; dijaga trigger. Saat anggota menjadi `removed`/`left`, `assignee_id` tugasnya dikosongkan dalam transaksi yang sama.
- Owner tercatat sebagai `project_members` dengan role `owner` dan status `active`, dibuat oleh `create_project`; baris ini tidak dapat diubah menjadi `removed`/`left`.
- Transisi status proyek hanya sesuai tabel PRD §8; ditegakkan di fungsi `change_project_status`.
- Kolom `role`, `suspended_at`, `hidden_at`, `hidden_by`, `is_published`, `status` proyek, dan `owner_id` tidak dapat ditulis klien langsung (tanpa grant kolom).
- Setiap aksi moderasi dan perubahan role menulis satu baris `audit_logs` dalam transaksi yang sama.

## 5. Indeks yang disarankan

- projects(status, published_at)
- projects(owner_id, status)
- join_requests(project_id, status)
- join_requests(user_id, status)
- project_members(user_id, project_id)
- project_members(project_id, status)
- tasks(project_id, status)
- reports(status, created_at)
- audit_logs(subject_type, subject_id)
- audit_logs(actor_id, created_at)
- Indeks pencarian untuk judul/ringkasan/deskripsi (full-text search Postgres atau `pg_trgm`); pilih di Phase 2.

## 6. Fungsi Postgres (RPC)

Fungsi berikut menjadi satu-satunya jalur untuk operasi bisnis yang berisi aturan. Setiap fungsi `SECURITY DEFINER` wajib: (1) `set search_path = ''`, (2) memeriksa `auth.uid()` tidak null dan akun tidak disuspend, (3) memeriksa kepemilikan/role secara eksplisit, (4) `REVOKE EXECUTE` dari `anon`/`public` dan hanya `GRANT` ke `authenticated`, (5) menulis `audit_logs` bila menyangkut moderasi atau role.

| Fungsi                                        | Tujuan                                                                                      |
| --------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `create_project`                              | Buat proyek + baris owner member + skills/teknologi dalam satu transaksi                    |
| `change_project_status`                       | Transisi status sesuai PRD §8; isi `published_at`/`completed_at`                            |
| `submit_join_request`                         | Cek login, proyek `open`, bukan pemilik, bukan anggota aktif, tidak ada pending, batas laju |
| `withdraw_join_request`                       | Hanya pemohon, hanya saat `pending`                                                         |
| `accept_join_request` / `reject_join_request` | Hanya pemilik; alur atomik (lihat `SYSTEM_ARCHITECTURE.md` §8)                              |
| `remove_member` / `leave_project`             | Ubah status keanggotaan, kosongkan assignee tugas, tolak untuk owner                        |
| `set_showcase_published`                      | Hanya pemilik; proyek harus `completed`                                                     |
| `create_report`                               | Cek bukan konten sendiri; batas laju                                                        |
| `moderate_hide_content`                       | Moderator/admin; isi `hidden_at`; audit log                                                 |
| `moderate_suspend_user`                       | Moderator/admin; isi `suspended_at`; audit log                                              |
| `moderate_set_report_status`                  | Moderator/admin; audit log                                                                  |
| `set_user_role`                               | Hanya admin; audit log                                                                      |

**Batas laju default (dapat diubah):** join request maks 10 per jam per pengguna, laporan maks 5 per jam, pembuatan proyek maks 5 per hari. Dihitung dari baris yang ada di database. Rate limit login/registrasi memakai fitur bawaan Supabase Auth.

## 7. Catatan implementasi

- Semua perubahan skema lewat file migration di `supabase/migrations`.
- Buat tipe TypeScript dari skema setelah setiap migration.
- Seeder: katalog skills dan data demo berlabel demo. Jangan menyimpan kredensial di seed.
- Hindari array JSON untuk relasi inti. `audit_logs.metadata` adalah satu-satunya pengecualian karena bersifat catatan.
- Simpan file sebagai path di Storage, bukan binary di tabel.
- Pagination untuk daftar proyek, anggota, tugas, dan laporan.
- Query katalog publik selalu menyaring: bukan `draft`, `hidden_at` kosong, `deleted_at` kosong. Penyaringan ini juga dijaga policy RLS.
