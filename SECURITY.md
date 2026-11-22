# Security Requirements

## DevConnect — Next.js + Supabase + Vercel

Dokumen ini menetapkan persyaratan keamanan minimum. Keamanan harus ditegakkan di server dan database (RLS), bukan hanya dengan menyembunyikan tombol di UI.

## 1. Prinsip

- Deny by default: akses ditolak kecuali ada izin yang jelas (RLS aktif, tanpa policy = tanpa akses).
- Least privilege: pengguna hanya memperoleh akses minimum.
- Validate on server: semua input divalidasi di server (Zod) dan di database (constraint/fungsi).
- Defense in depth: UI, Server Action, RLS, dan fungsi Postgres.
- Jangan menyimpan secret di repository.
- Jangan mempercayai ID, role, status, atau owner yang dikirim klien.
- Tabel baru tanpa RLS tidak boleh di-merge.

## 2. Authentication

- Gunakan Supabase Auth dengan sesi berbasis cookie lewat `@supabase/ssr`. Jangan menyimpan token di `localStorage` secara manual.
- Di kode server (termasuk proxy/middleware) gunakan `getClaims()` untuk memverifikasi identitas; gunakan `getUser()` bila butuh data pengguna terbaru. **Jangan** memakai `getSession()` untuk keputusan otorisasi di server.
- Kebijakan password: minimal 8 karakter, tanpa aturan komposisi yang dipaksakan; aktifkan perlindungan password bocor bila tersedia di paket Supabase yang dipakai.
- Pesan login gagal dan reset password tidak boleh mengungkap apakah email terdaftar.
- Aktifkan konfirmasi email. Pembuatan/publikasi proyek dan pengajuan permintaan mensyaratkan email terkonfirmasi (dijaga fungsi/RLS).
- Atur rate limit auth di Supabase Auth (login, registrasi, reset password, OTP).
- Daftar Redirect URL Auth berupa allowlist ketat (production, preview, localhost). Jangan memakai wildcard longgar.
- Akun dengan `suspended_at` terisi: seluruh penulisan ditolak oleh RLS/fungsi, dan aplikasi mengakhiri sesinya.
- Respons yang menyentuh autentikasi memakai `Cache-Control: private, no-store`.
- Sediakan logout yang menghapus sesi.

## 3. Authorization dan role

Role global di `account_controls.role`: `user`, `moderator`, `admin`.
Keanggotaan proyek: `owner`, `member`.

Aturan:

- Otorisasi ditegakkan oleh RLS dan fungsi Postgres. Pemeriksaan di UI/Server Action hanya pelengkap.
- Setiap operasi resource memeriksa kepemilikan atau keanggotaan `active`, bukan hanya role global.
- **Role tidak boleh disimpan di `user_metadata`** atau klaim yang dapat diubah pengguna.
- Pengguna tidak boleh mengubah `owner_id`, role, `suspended_at`, `hidden_at`, `is_published`, atau status lewat penulisan langsung (grant kolom membatasi ini).
- Moderator tidak otomatis menjadi anggota proyek.
- Aksi moderator/admin dan perubahan role wajib dicatat di `audit_logs` dalam transaksi yang sama. Audit log tidak dapat diubah atau dihapus lewat aplikasi.
- Hanya anggota `active` yang dapat mengakses workspace; anggota `removed`/`left` kehilangan akses seketika.
- Fungsi `SECURITY DEFINER` wajib mengikuti lima aturan di `DATABASE_DESIGN.md` §6.

## 4. Validasi dan input

- Gunakan skema Zod untuk setiap Server Action dan route handler.
- Batasi panjang teks dan ukuran upload.
- Validasi MIME/type file berdasarkan konten, bukan ekstensi saja.
- Normalisasi dan validasi URL: hanya `http`/`https`.
- Escape output (React melakukan ini secara default). **Jangan** memakai `dangerouslySetInnerHTML` untuk input pengguna tanpa sanitasi kuat.
- Gunakan Supabase client/RPC berparameter; jangan menyusun SQL dari input mentah. Fungsi Postgres tidak boleh memakai SQL dinamis dari input tanpa quoting yang aman.
- Jangan menampilkan pesan error database mentah kepada pengguna.

## 5. CSRF, XSS, SQL injection

- Mutasi dilakukan lewat Server Actions (yang memiliki pemeriksaan origin bawaan Next.js). Route handler yang mengubah data wajib memeriksa origin dan autentikasi sendiri.
- XSS: escaping default React, tanpa HTML mentah, plus Content-Security-Policy (lihat §9).
- SQL injection: tidak ada SQL mentah dari input; gunakan klien Supabase dan fungsi berparameter.
- Jangan menonaktifkan proteksi framework atau RLS untuk mempermudah pengujian.

## 6. File upload

Jika upload gambar diaktifkan (Supabase Storage):

- Izinkan format gambar yang diperlukan saja; batasi ukuran di konfigurasi bucket dan di server.
- Nama file acak; jangan memakai nama dari pengguna sebagai path.
- Policy storage membatasi penulisan ke folder milik pengguna/proyek (lihat `RLS_POLICIES.md` §3).
- Periksa MIME berdasarkan konten sebelum upload.
- Jangan mengizinkan file executable/script.
- Bucket publik hanya untuk aset yang memang boleh publik; berkas privat memakai bucket privat dan signed URL.

## 7. Data dan privasi

- Kumpulkan data minimum. Email tetap di `auth.users` dan tidak muncul di profil publik atau tabel publik.
- Nama tampilan tidak diturunkan dari email.
- Workspace hanya untuk anggota `active` proyek.
- Laporan hanya dapat dilihat pelapor dan pihak berwenang; pihak yang dilaporkan tidak melihatnya.
- Sediakan proses penghapusan/nonaktif akun sesuai kebijakan produk (P1).
- Jangan memasukkan password, token, atau data pribadi ke log.

## 8. Abuse prevention

- Rate limit join request, laporan, dan pembuatan proyek dijaga di database (lihat `DATABASE_DESIGN.md` §6); rate limit auth memakai Supabase Auth.
- Cegah spam permintaan berulang lewat partial unique index dan validasi fungsi.
- Sediakan report dan moderation workflow.
- Catat tindakan moderasi dan perubahan role.
- Jangan mengizinkan pengguna memanipulasi status laporan sendiri.

## 9. Konfigurasi dan secret

- Simpan secret pada environment variable Vercel dan `.env.local`; sertakan `.env.example` tanpa secret.
- Jangan commit `.env*` berisi nilai, private key, atau token.
- Variabel `NEXT_PUBLIC_*` terlihat oleh browser: hanya URL dan kunci publishable. **Jangan pernah** menaruh kunci secret/`service_role` di sana atau di kode klien.
- Kunci secret Supabase tidak dipakai pada runtime aplikasi MVP (D-12). Bila skrip admin lokal membutuhkannya, simpan di luar repository.
- Gunakan HTTPS (disediakan Vercel). Nonaktifkan detail error di production.
- Atur security headers: `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, dan pembatasan framing (`frame-ancestors`) melalui konfigurasi Next.js atau `vercel.json`. Sesuaikan CSP agar domain Supabase diizinkan.
- Batasi CORS sesuai domain yang dibutuhkan bila API publik dibuat.
- Pantau dependency (`npm audit`) dan gunakan lockfile.

## 10. Database integrity

- Gunakan foreign key, unique constraint, partial unique index, dan CHECK.
- Gunakan fungsi Postgres (satu transaksi) untuk operasi multi-langkah seperti menerima join request.
- Cegah duplikasi anggota dan permintaan pending lewat constraint serta validasi fungsi.
- Gunakan soft delete hanya bila ada kebutuhan dan kebijakan retensi yang jelas.
- Migration tidak diedit setelah diterapkan.

## 11. Security testing checklist

- [ ] Setiap tabel di `public` memiliki RLS aktif.
- [ ] User A tidak dapat mengubah proyek User B.
- [ ] Nonanggota tidak dapat membaca workspace/tugas.
- [ ] Anggota `removed`/`left` tidak dapat membaca workspace.
- [ ] User tidak dapat menerima join request miliknya sendiri.
- [ ] Request tidak dapat memalsukan `owner_id`, role, atau status.
- [ ] Pengguna tidak dapat mengubah `account_controls`, `hidden_at`, atau `is_published` langsung.
- [ ] Input teks tidak mengeksekusi script.
- [ ] Rate limit aktif pada join request, laporan, pembuatan proyek, dan auth.
- [ ] Upload menolak file tidak diizinkan dan menolak penulisan ke folder pengguna lain.
- [ ] Laporan dan audit log tidak bocor ke pengguna biasa.
- [ ] Akun yang disuspend tidak dapat menulis data.
- [ ] Pengguna biasa tidak dapat menyembunyikan konten atau mengakses halaman moderasi.
- [ ] Setiap aksi moderasi dan perubahan role menghasilkan baris audit log.
- [ ] Production tidak menampilkan stack trace.
- [ ] Tidak ada secret di repository, dan tidak ada secret di `NEXT_PUBLIC_*`.
- [ ] Security advisor Supabase tidak menunjukkan temuan kritis.
- [ ] Redirect URL Auth hanya berisi domain yang dipakai.

## 12. Penanganan kerentanan

Temuan keamanan harus dicatat dengan tingkat keparahan, dampak, langkah reproduksi yang aman, dan perbaikan. Jangan mempublikasikan detail eksploit sebelum perbaikan tersedia.
