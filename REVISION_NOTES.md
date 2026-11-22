# Revision Notes

## v2.0.0 — Pindah ke Next.js + Supabase + Vercel (22 November 2026)

### Alasan

Target deployment adalah Vercel dengan database Supabase. Stack v1.0.0 (Laravel + MySQL/XAMPP) tidak dapat dijalankan di sana: database XAMPP tidak dapat diakses dari internet, Supabase adalah Postgres, dan Vercel tidak mendukung PHP secara native. Keputusan D-01 dan D-02 diganti.

### Yang berubah

| Area                   | Dari (v1.0.0)         | Menjadi (v2.0.0)                                                     |
| ---------------------- | --------------------- | -------------------------------------------------------------------- |
| Framework              | Laravel + Blade       | Next.js (App Router) + TypeScript                                    |
| Database               | MySQL/MariaDB (XAMPP) | Supabase Postgres                                                    |
| Auth                   | Session Laravel       | Supabase Auth (cookie via `@supabase/ssr`, verifikasi `getClaims()`) |
| Otorisasi              | Policy/Gate Laravel   | RLS + fungsi Postgres `SECURITY DEFINER`                             |
| Transaksi              | `DB::transaction`     | Fungsi Postgres (RPC) atomik                                         |
| Unique request pending | Transaction + locking | Partial unique index (+ validasi fungsi)                             |
| Upload                 | Disk lokal            | Supabase Storage + policy                                            |
| Rate limit             | Middleware throttle   | Auth: bawaan Supabase; aplikasi: dihitung di database                |
| Testing                | PHPUnit/Pest          | Vitest, Playwright, tes database/RLS                                 |
| Hosting                | Belum diputuskan      | Vercel + Supabase (D-08)                                             |

### Dokumen

- **Ditulis ulang:** `README`, `SECURITY`, `DATABASE_DESIGN`, `SYSTEM_ARCHITECTURE`, `TECHNICAL_GUIDELINES`, `STRUCTURE_PROJECT`, `DEVELOPMENT_ROADMAP`, `AI_AGENT_RULES`.
- **Baru:** `RLS_POLICIES`, `DEPLOYMENT`.
- **Perubahan kecil:** `PRD` (nomor versi), `STORY_POINTS` (Phase 0).
- **Tidak berubah:** `USER_STORIES`, `UI_UX_GUIDELINES`. Keputusan produk dari v1.0.0 tetap berlaku.

### Penyesuaian khusus Supabase yang ditambahkan

- Role dipisah ke `account_controls` agar tidak dapat diubah pengguna dan tidak bocor lewat profil publik.
- Grant kolom membatasi kolom yang dapat ditulis klien.
- Email tidak disalin ke tabel publik; nama tampilan tidak diturunkan dari email.
- Kunci API memakai publishable/secret (kunci lama `anon`/`service_role` dijadwalkan dihentikan akhir 2026); kunci secret tidak dipakai di runtime MVP.
- Catatan `middleware.ts` vs `proxy.ts` untuk Next.js 16.

### Keputusan default baru (dapat diubah)

- Dua environment `dev` dan `prod` (D-11).
- Rate limit aplikasi di database dengan angka default (join request 10/jam, laporan 5/jam, proyek 5/hari).
- Tidak ada ORM tambahan.

---

## v1.0.0 — Perbaikan celah dokumen dari v0.1.0 (22 November 2026)

## 1. Keputusan stack

- (Digantikan oleh v2.0.0) Stack v1.0.0 adalah Laravel + MySQL/XAMPP.

## 2. Celah yang ditutup

| #   | Celah di v0.1.0                                                              | Perbaikan                                                |
| --- | ---------------------------------------------------------------------------- | -------------------------------------------------------- |
| 1   | `SECURITY.md` mewajibkan pencatatan aksi moderasi, tetapi tidak ada tabelnya | Tabel `audit_logs` ditambahkan                           |
| 2   | Target `reports` belum jelas (polymorphic atau eksplisit)                    | Kolom eksplisit `project_id` / `reported_user_id`        |
| 3   | PRD memuat "kelola anggota" tanpa user story                                 | US-021 ditambahkan; `project_members.status` ditambahkan |
| 4   | Istilah "anggota aktif" tanpa kolom status                                   | `status` (`active`/`removed`/`left`) dan `ended_at`      |
| 5   | "Mengarsipkan" proyek tidak punya status                                     | Disamakan dengan `closed` (D-07)                         |
| 6   | Aturan "transisi status yang sah" tanpa tabel transisi                       | Tabel transisi di PRD §8                                 |
| 7   | Moderasi disebut tetapi tidak ada mekanisme sembunyikan konten / batasi akun | `hidden_at`, `hidden_by`, `suspended_at`                 |
| 8   | Pertanyaan terbuka PRD §13 belum dijawab                                     | Dijawab sebagai keputusan default (D-03 s.d. D-06)       |
| 9   | US-012 P1 di story points tetapi ada di Phase 3 dan PRD                      | US-012 dan US-018 menjadi P0                             |
| 10  | Fase di `STORY_POINTS` berbeda dengan `ROADMAP`                              | Disatukan; kolom Fase ditambahkan                        |
| 11  | Reset password ada di halaman MVP tetapi tidak ada story                     | Ditambahkan ke US-002                                    |
| 12  | Hak anggota atas tugas ambigu                                                | Aturan eksplisit di PRD §7                               |
| 13  | Tidak ada panduan lingkungan lokal                                           | Bagian XAMPP di README dan `TECHNICAL_GUIDELINES` §9     |
| 14  | Kebijakan password hanya disebut "kebijakan keamanan"                        | Didefinisikan di `SECURITY.md` §2                        |
| 15  | MySQL tidak punya partial unique index                                       | Dicatat; transaction + `lockForUpdate` diwajibkan        |
| 16  | Risiko memakai user `root` XAMPP tanpa password                              | Dilarang di `SECURITY.md` dan `AI_AGENT_RULES.md`        |
| 17  | Penghapusan akun disebut di `SECURITY.md` tanpa story                        | Masuk backlog P1 di PRD                                  |

## 3. Keputusan default yang boleh diubah

Keputusan berikut dipilih agar dokumen bisa dikunci. Ubah di PRD dan Decision Log bila kamu menginginkan hal lain:

- Pendaftaran terbuka untuk umum (D-03).
- Satu pemilik per proyek (D-04).
- Tidak ada diskusi internal di workspace MVP (D-05).
- Showcase publik hanya setelah pemilik mempublikasikan (D-06).
- Anggota dapat membuat dan memperbarui semua tugas di proyeknya; hapus tugas hanya pemilik atau pembuat tugas.
- Proyek `completed` bersifat final (tidak dapat dibuka kembali).

## 4. File yang berubah

Berubah besar: `README`, `PRD`, `USER_STORIES`, `STORY_POINTS`, `DATABASE_DESIGN`, `DEVELOPMENT_ROADMAP`.
Berubah sebagian: `SECURITY`, `SYSTEM_ARCHITECTURE`, `TECHNICAL_GUIDELINES`, `STRUCTURE_PROJECT`, `AI_AGENT_RULES`, `UI_UX_GUIDELINES`.
Baru: `REVISION_NOTES`.
