# Technical Guidelines

## DevConnect — Next.js + Supabase

## 1. Prinsip implementasi

- Ikuti konvensi Next.js dan dokumentasi resmi Supabase untuk versi yang terpasang sebelum membuat pola sendiri.
- Kode harus mudah dibaca dan mudah diuji.
- Pisahkan tanggung jawab berdasarkan alasan perubahan.
- Hindari komponen/halaman yang terlalu besar.
- Hindari abstraksi berlebihan.
- Jangan menambahkan dependency tanpa alasan dan evaluasi pemeliharaan.

## 2. Konvensi Next.js dan TypeScript

- App Router. Server Components secara default; `'use client'` hanya untuk komponen yang membutuhkan interaksi/state browser.
- TypeScript `strict`. Dilarang `any` tanpa komentar alasan.
- Mutasi lewat Server Actions; validasi input dengan Zod sebelum memanggil Supabase.
- Gunakan tipe yang dihasilkan dari skema (`supabase gen types`); jangan menulis tipe tabel manual.
- Pisahkan klien Supabase: `client.ts` (browser), `server.ts` (Server Component/Action/Route Handler), dan helper proxy untuk refresh sesi. Jangan membuat klien di sembarang tempat.
- Jangan menaruh logika bisnis yang menentukan keamanan di komponen klien.
- Jangan import kode server (mis. yang memakai secret) ke Client Component; gunakan `server-only` bila perlu.
- Jangan memakai `dangerouslySetInnerHTML` untuk input pengguna.
- Sediakan `loading.tsx`, `error.tsx`, dan `not-found.tsx` untuk rute data.
- Linting (ESLint) dan format (Prettier) wajib lulus sebelum commit.

## 3. Naming

- Komponen dan tipe: PascalCase.
- Fungsi/variabel: camelCase.
- Nama file: kebab-case (komponen boleh PascalCase mengikuti konvensi tim, tetapi konsisten).
- Tabel/kolom database: snake_case.
- Fungsi Postgres: snake_case dengan kata kerja, misalnya `accept_join_request`.
- Rute URL: huruf kecil dan kebab-case.

## 4. Validasi dan business logic

- Validasi format dan batas field di server (Zod) dan di database (CHECK/constraint).
- Aturan lintas entitas dan transisi status **ditegakkan di fungsi Postgres**; modul `src/lib/domain` hanya mencerminkan agar UI dapat menampilkan opsi yang benar.
- Frontend validation hanya untuk UX, bukan pengganti validasi server.
- Status hanya boleh berubah melalui transisi yang sah (PRD §8).
- Jangan mengirim field sensitif dari klien (role, owner, status moderasi); server menentukan nilainya.
- Jangan menampilkan pesan error database mentah; petakan ke pesan Bahasa Indonesia yang aman.

## 5. Testing

Minimum:

- Unit test (Vitest): skema Zod, tabel transisi status, helper domain.
- Tes database/RLS: pgTAP lewat Supabase CLI (`supabase test db`) atau tes integrasi yang masuk sebagai pengguna berbeda. Cakup anon, user biasa, pemilik, anggota `active`, anggota `removed`/`left`, moderator, admin, dan akun tersuspensi.
- Tes fungsi Postgres: join request ganda/bersamaan, penerimaan, pengaktifan kembali keanggotaan, transisi status, batas laju, penulisan audit log.
- End-to-end (Playwright): register/login, buat proyek, ajukan dan terima permintaan, kelola tugas, publikasi showcase, laporan dan moderasi, tampilan mobile.
- Tes filter/pagination.
- Tes upload bila fitur upload diaktifkan.

Gunakan project Supabase `dev` atau stack lokal untuk tes; jangan menjalankan tes terhadap `prod`. Gunakan data uji yang konsisten dan jelas bukan data nyata.

## 6. Git workflow

- Gunakan branch untuk fitur/perbaikan; Vercel membuat preview per branch.
- Commit kecil dan bermakna.
- Jangan commit `.env*` berisi nilai, credential, atau file hasil build yang tidak diperlukan.
- Sertakan migration, tipe yang di-generate, dan tes terkait dalam perubahan fitur.
- Jangan melakukan refactor besar bersamaan dengan fitur tanpa alasan.

## 7. Definition of Done untuk setiap fitur

- Acceptance criteria terpenuhi.
- Validasi server (Zod) dan constraint database tersedia.
- **RLS/fungsi memastikan otorisasi**, dan tes RLS relevan lulus.
- Error/empty/loading state UI dipikirkan.
- Test relevan lulus.
- Tampilan mobile diperiksa.
- Tidak ada secret di kode atau di `NEXT_PUBLIC_*`.
- Dokumentasi diperbarui bila ada perubahan aturan atau skema.

## 8. Batasan AI coding

- Jangan mengarang requirement yang tidak ada.
- Jangan menghapus fitur atau mengubah kontrak tanpa persetujuan.
- Jangan mengganti stack atau struktur utama secara sepihak.
- Jangan menonaktifkan RLS, test, proxy/middleware, otorisasi, atau validasi agar kode terlihat berjalan.
- Jika konteks kurang, ajukan satu pertanyaan yang paling penting sebelum implementasi.

## 9. Lingkungan dan dependensi

- Verifikasi versi Node, Next.js, dan paket Supabase yang terpasang dari `package.json` sebelum menulis kode. Jangan mengasumsikan versi.
- Variabel environment dan alur migration mengikuti `DEPLOYMENT.md`.
- Tidak ada kode, paket, atau konfigurasi untuk Laravel/PHP/MySQL.
- Tidak menambah ORM; akses data lewat klien Supabase dan fungsi Postgres.
