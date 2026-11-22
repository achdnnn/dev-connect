# System Architecture

## DevConnect MVP

## 1. Arsitektur yang disarankan

Satu aplikasi Next.js (App Router) di Vercel yang berbicara langsung ke Supabase. Tidak ada backend terpisah. Keamanan data ditegakkan oleh **Row Level Security (RLS)** dan fungsi Postgres di database, bukan hanya oleh kode aplikasi.

## 2. Stack

- Framework: Next.js (App Router), TypeScript strict.
- UI: Tailwind CSS; React Server Components secara default, Client Components hanya bila perlu interaksi.
- Database/Auth/Storage: Supabase (Postgres, Auth, Storage).
- Validasi: Zod di batas server.
- Testing: Vitest, Playwright, tes database/RLS.
- Version control: Git.
- Hosting: Vercel. Detail di `DEPLOYMENT.md`.

## 3. Lapisan aplikasi

1. **Presentation:** halaman, layout, dan komponen di `src/app` dan `src/components`.
2. **Application:** Server Actions yang memvalidasi input (Zod), memanggil Supabase, dan memetakan hasil/kesalahan ke pesan aman.
3. **Domain:** modul murni di `src/lib/domain` (tipe status, tabel transisi, aturan yang dipakai UI untuk menampilkan opsi). Aturan ini **juga** ditegakkan di database; UI hanya mencerminkan.
4. **Persistence:** tabel, policy RLS, dan fungsi Postgres di `supabase/migrations`.
5. **Infrastructure:** Supabase Auth (email), Supabase Storage (file), logging.

Jangan membuat abstraksi berlapis tanpa manfaat nyata. Jangan menambah ORM.

## 4. Alur request

Browser → Proxy/Middleware (refresh sesi) → Server Component / Server Action → validasi Zod → Supabase client (membawa JWT pengguna) → RLS dan/atau fungsi Postgres → hasil → UI.

Otorisasi final **selalu** terjadi di database. Pemeriksaan di Server Action hanya untuk pesan yang jelas dan efisiensi.

## 5. Autentikasi

- Supabase Auth dengan sesi berbasis cookie lewat paket `@supabase/ssr`.
- Di kode server (termasuk proxy/middleware), gunakan `getClaims()` untuk memverifikasi identitas. Jangan mengandalkan `getSession()` untuk keputusan otorisasi. Gunakan `getUser()` bila butuh data pengguna terbaru dari server Auth.
- Proxy bertugas me-refresh token dan menulis cookie. Pada Next.js 15 ke bawah file bernama `middleware.ts`; pada Next.js 16 bernama `proxy.ts`. Cek versi yang terpasang.
- Respons yang menyentuh autentikasi tidak boleh di-cache publik (`Cache-Control: private, no-store`).
- Profil dibuat otomatis lewat trigger saat pengguna mendaftar.

## 6. Pembagian akses data

- **Baca:** Server Component memakai Supabase client sisi server dengan sesi pengguna; RLS menyaring baris.
- **Tulis sederhana** (profil sendiri, konten proyek, tugas): tabel langsung dengan RLS dan _column-level privilege_ sehingga kolom sensitif tidak dapat diubah.
- **Tulis berisi aturan bisnis** (ubah status proyek, join request, keanggotaan, showcase, laporan, moderasi): **fungsi Postgres (RPC)** yang atomik. Daftar fungsi ada di `DATABASE_DESIGN.md` §6.
- Kunci secret Supabase tidak dipakai di runtime MVP (D-12).

## 7. Modul

- Identity: auth, profile, skills.
- Project Discovery: listing, search, filters, detail.
- Project Management: create, update, publish, close.
- Membership: join requests, member management.
- Workspace: tasks dan akses proyek.
- Showcase: publikasi hasil.
- Moderation: reports, hide, suspend, audit log.

## 8. Contoh alur penting: menerima join request

Berjalan sebagai satu fungsi Postgres `accept_join_request(request_id)`:

1. Pemilik menekan "Terima" pada daftar permintaan proyeknya (Server Action memanggil RPC).
2. Fungsi memastikan `auth.uid()` ada dan akun tidak disuspend.
3. Fungsi mengunci baris join request dan proyek (`FOR UPDATE`).
4. Fungsi memverifikasi pemanggil adalah pemilik proyek.
5. Pastikan request masih `pending` dan proyek masih `open`.
6. Buat `project_members`, atau aktifkan kembali baris lama berstatus `left`/`removed`.
7. Ubah status request menjadi `accepted` dan isi `reviewed_by`, `reviewed_at`.
8. Semua langkah berada dalam satu transaksi; kegagalan apa pun membatalkan seluruhnya.
9. Server Action menampilkan hasil; kesalahan dipetakan ke pesan aman.

## 9. Integrasi eksternal

Hanya Supabase dan Vercel. Email lewat Supabase Auth (SMTP kustom untuk penggunaan nyata). Jangan mengikat fitur inti pada layanan lain tanpa mencatatnya di Decision Log.

## 10. Observability

- Log error aplikasi tanpa secret atau password.
- Aksi moderasi dan perubahan role ditulis ke `audit_logs` dalam transaksi yang sama dengan perubahannya.
- Perubahan status proyek dan penerimaan anggota dicatat di log aplikasi atau `audit_logs`.
- Siapkan halaman error yang aman untuk production (`error.tsx`, `not-found.tsx`).

## 11. Skalabilitas

Mulai sederhana. Optimalkan query, pagination, dan indeks bila ada bukti kebutuhan. Hindari pemisahan layanan kecuali beban atau kebutuhan operasional membenarkannya.
