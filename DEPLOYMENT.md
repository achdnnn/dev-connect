# Deployment & Environment

## DevConnect — Vercel + Supabase

Verifikasi detail terbaru di dokumentasi resmi Vercel dan Supabase sebelum setup; menu dan batas paket dapat berubah.

## 1. Environment

| Environment | Next.js                             | Supabase                                                           | Dipakai untuk         |
| ----------- | ----------------------------------- | ------------------------------------------------------------------ | --------------------- |
| Lokal       | `npm run dev`                       | Project `dev` (atau stack lokal Supabase CLI bila Docker tersedia) | Pengembangan          |
| Preview     | Deployment Vercel per branch/PR     | Project `dev`                                                      | Review fitur          |
| Production  | Deployment Vercel dari branch utama | Project `prod`                                                     | Pengguna nyata / demo |

Jangan menjalankan eksperimen atau seeding sembarangan di project `prod`.

## 2. Variabel environment

| Variabel                               | Sisi             | Keterangan                                                                     |
| -------------------------------------- | ---------------- | ------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_SUPABASE_URL`             | Browser + server | URL project Supabase                                                           |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Browser + server | Kunci publishable. Aman terlihat klien karena akses dilindungi RLS             |
| `NEXT_PUBLIC_SITE_URL`                 | Browser + server | URL aplikasi untuk redirect email                                              |
| `SUPABASE_SECRET_KEY`                  | **Server saja**  | Opsional. Tidak dipakai pada runtime MVP (D-12). Hanya untuk skrip admin lokal |

Aturan:

- Semua variabel berawalan `NEXT_PUBLIC_` terlihat oleh browser. **Jangan pernah** memberi awalan itu pada secret.
- Kunci lama `anon` dan `service_role` dijadwalkan dihentikan pada akhir 2026; gunakan kunci publishable/secret yang baru.
- Isi variabel di dashboard Vercel (Production, Preview, Development) dan `.env.local` untuk lokal. `.env.local` tidak boleh di-commit.
- Sediakan `.env.example` tanpa nilai rahasia.

## 3. Setup Supabase

1. Buat dua project: `devconnect-dev` dan `devconnect-prod`. Pilih region terdekat dengan pengguna (misalnya Singapura bila tersedia) dan samakan dengan region fungsi Vercel.
2. Terapkan skema lewat file migration di `supabase/migrations/` memakai Supabase CLI. Jangan mengubah skema manual lewat dashboard tanpa membuat migration.
3. Pastikan **RLS aktif di setiap tabel** schema `public` (lihat `RLS_POLICIES.md`). Jalankan security advisor di dashboard dan perbaiki temuan.
4. Auth: aktifkan konfirmasi email, atur panjang password minimal (lihat `SECURITY.md` §2), dan atur rate limit auth.
5. Auth > URL Configuration: isi Site URL dengan URL production, dan tambahkan Redirect URL untuk production, preview Vercel, dan `http://localhost:3000`. Gunakan allowlist yang ketat.
6. Email: layanan email bawaan hanya untuk uji coba dan dibatasi. Untuk pengguna nyata, konfigurasikan SMTP kustom. Cek batasnya di dokumentasi Supabase.
7. Storage: buat bucket sesuai `RLS_POLICIES.md`, dengan batas ukuran file dan MIME yang diizinkan.
8. Generate tipe TypeScript dari skema (`supabase gen types`) setelah setiap perubahan skema.

## 4. Setup Vercel

1. Hubungkan repository Git ke Vercel.
2. Isi variabel environment untuk Production dan Preview.
3. Pilih region fungsi yang dekat dengan region Supabase.
4. Pastikan hanya branch utama yang menjadi Production.
5. Fungsi serverless memiliki batas durasi. Jangan membuat proses panjang atau worker latar belakang; MVP tidak membutuhkannya.
6. Atur security headers (lihat `SECURITY.md` §9) lewat konfigurasi Next.js atau `vercel.json`.
7. Cek batas dan ketentuan paket gratis (misalnya aturan penggunaan non-komersial pada paket Hobby) di dokumentasi Vercel dan Supabase, termasuk kemungkinan project Supabase dijeda saat tidak aktif pada paket gratis.

## 5. Alur migration

1. Ubah skema hanya lewat file baru di `supabase/migrations/`.
2. Uji di `dev`, termasuk tes RLS.
3. Terapkan ke `prod` setelah lulus. Migration yang sudah diterapkan tidak boleh diedit; buat migration baru.
4. Perubahan yang destruktif (drop kolom/tabel) membutuhkan rencana data dan backup.

## 6. Data demo dan akun uji

- Seeder skills berupa migration atau `seed.sql`.
- Data demo harus berlabel jelas "demo".
- Akun demo (user biasa, moderator, admin) dibuat lewat dashboard Supabase atau skrip admin lokal. Role diatur lewat SQL pada tabel `account_controls`. **Jangan commit kredensial demo.** Bagikan kepada pemeriksa lewat jalur terpisah.

## 7. Checklist rilis

- [ ] Setiap tabel di `public` memiliki RLS aktif dan policy sesuai `RLS_POLICIES.md`.
- [ ] Security advisor Supabase tidak menunjukkan temuan kritis.
- [ ] Tidak ada secret di repository atau di variabel `NEXT_PUBLIC_*`.
- [ ] Redirect URL Auth hanya berisi domain yang dipakai.
- [ ] Konfirmasi email aktif dan SMTP kustom terkonfigurasi (jika pengguna nyata).
- [ ] Security headers aktif.
- [ ] Halaman error production tidak menampilkan detail teknis.
- [ ] Backup/point-in-time recovery dipahami sesuai paket Supabase yang dipakai.
- [ ] Seluruh tes lulus (unit, e2e, RLS) pada commit yang dirilis.
- [ ] Akun dan data demo berlabel demo; kredensial tidak ada di repository.
- [ ] Uji alur utama di mobile dan desktop pada URL production.
