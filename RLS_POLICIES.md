# RLS Policies

## DevConnect — Matriks akses

Prinsip: **deny by default.** Setiap tabel di schema `public` memiliki RLS aktif. Tanpa policy, tidak ada akses. Tabel baru tanpa RLS dianggap cacat keamanan dan tidak boleh di-merge.

Peran: `anon` (pengunjung), `authenticated` (pengguna login), serta atribut berbasis data: pemilik proyek, anggota `active`, moderator/admin. Akun tersuspensi diperlakukan seperti tidak boleh menulis apa pun.

## 1. Fungsi pembantu (schema `private`)

Dipakai policy agar tidak terjadi rekursi RLS. Semua `SECURITY DEFINER`, `set search_path = ''`, dan membaca `auth.uid()` lewat `(select auth.uid())`.

- `private.is_project_owner(project_id)`
- `private.is_project_member(project_id)`: anggota `active`
- `private.is_moderator()`: role `moderator` atau `admin`
- `private.is_admin()`
- `private.is_suspended()`
- `private.is_verified()`: email sudah terkonfirmasi

Pola contoh (verifikasi sintaks dan grant saat implementasi):

```sql
create or replace function private.is_project_member(p_project uuid)
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.project_members m
    where m.project_id = p_project
      and m.user_id = (select auth.uid())
      and m.status = 'active'
  );
$$;
```

## 2. Matriks tabel

"Langsung" berarti operasi tabel biasa yang dibatasi policy. "RPC" berarti hanya lewat fungsi di `DATABASE_DESIGN.md` §6; klien tidak diberi INSERT/UPDATE/DELETE.

| Tabel                                    | Baca                                                                                                                                          | Tulis                                                                                                                                                                                                  |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `profiles`                               | Semua (anon + authenticated)                                                                                                                  | UPDATE hanya baris sendiri; grant kolom: `display_name`, `bio`, `avatar_path`, `portfolio_url`. Tanpa INSERT/DELETE klien                                                                              |
| `account_controls`                       | Pemilik baris (milik sendiri) dan moderator/admin                                                                                             | RPC saja (`moderate_suspend_user`, `set_user_role`)                                                                                                                                                    |
| `skills`                                 | Semua                                                                                                                                         | Tidak ada tulis klien                                                                                                                                                                                  |
| `user_skills`                            | Semua                                                                                                                                         | Langsung: INSERT/DELETE hanya baris sendiri                                                                                                                                                            |
| `projects`                               | Publik: bukan `draft`, `hidden_at` kosong, `deleted_at` kosong. Pemilik: semua proyeknya. Anggota `active`: proyeknya. Moderator/admin: semua | INSERT lewat `create_project`. UPDATE langsung oleh pemilik hanya kolom konten (`title`, `summary`, `description`, `category`, `commitment_label`). Status lewat RPC. Soft delete oleh pemilik (draft) |
| `project_skills`, `project_technologies` | Mengikuti keterlihatan proyek                                                                                                                 | Langsung oleh pemilik proyek                                                                                                                                                                           |
| `project_members`                        | Proyek publik: daftar anggota `active`. Pemilik/anggota: proyeknya. Moderator/admin: semua                                                    | RPC saja                                                                                                                                                                                               |
| `join_requests`                          | Pemohon: miliknya. Pemilik: request proyeknya. Moderator/admin: tidak otomatis                                                                | RPC saja                                                                                                                                                                                               |
| `tasks`                                  | Hanya anggota `active` proyek tersebut                                                                                                        | Anggota `active`: INSERT, UPDATE (status, penanggung jawab, isi). DELETE: pemilik proyek atau pembuat tugas. Trigger memeriksa assignee anggota aktif                                                  |
| `showcases`                              | Publik: `is_published` dan proyek tidak tersembunyi. Pemilik: miliknya. Moderator/admin: semua                                                | Pemilik: konten. Publikasi lewat `set_showcase_published`. `hidden_at` lewat RPC moderasi                                                                                                              |
| `reports`                                | Pelapor: laporannya sendiri. Moderator/admin: semua. Laporan tidak terlihat oleh pihak yang dilaporkan                                        | INSERT lewat `create_report`. Status lewat `moderate_set_report_status`                                                                                                                                |
| `audit_logs`                             | Moderator/admin saja (admin untuk seluruh log)                                                                                                | Tidak ada tulis klien; hanya fungsi `SECURITY DEFINER`. UPDATE/DELETE diblokir (trigger + tanpa grant)                                                                                                 |

## 3. Storage

| Bucket            | Akses baca | Akses tulis                                    | Batas                                                        |
| ----------------- | ---------- | ---------------------------------------------- | ------------------------------------------------------------ |
| `avatars`         | Publik     | Pengguna hanya ke folder `{user_id}/` miliknya | Ukuran dan MIME dibatasi di konfigurasi bucket (gambar saja) |
| `showcase-covers` | Publik     | Pemilik proyek ke folder `{project_id}/`       | Sama seperti di atas                                         |

Aturan:

- Nama file diacak; jangan memakai nama dari pengguna sebagai path.
- Validasi MIME dan ukuran juga dilakukan di sisi server sebelum upload.
- Bucket publik dapat diakses siapa pun yang memiliki URL; jangan menyimpan berkas privat di bucket publik. Jika berkas privat dibutuhkan kelak, gunakan bucket privat dan signed URL.

## 4. Tes RLS wajib

Untuk setiap tabel, uji sebagai: anon, pengguna login biasa, pemilik proyek, anggota `active`, anggota `removed`/`left`, moderator, admin, dan akun tersuspensi. Contoh yang wajib:

- Anon tidak dapat membaca proyek `draft` atau tersembunyi.
- Nonanggota tidak dapat membaca `tasks` proyek.
- Anggota `removed`/`left` kehilangan akses `tasks`.
- Pengguna tidak dapat mengubah `account_controls`, `role`, `hidden_at`, atau `owner_id` miliknya sendiri.
- Pengguna tidak dapat membaca `reports` atau `audit_logs`.
- Pengguna tidak dapat menulis ke folder storage milik pengguna lain.
- Akun tersuspensi ditolak menulis.
