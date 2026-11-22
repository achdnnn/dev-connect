# DevConnect — Project Documentation

Dokumentasi ini menjadi sumber acuan utama pengembangan DevConnect. Baca `AI_AGENT_RULES.md` terlebih dahulu sebelum melakukan perubahan kode.

## Gambaran produk

DevConnect adalah platform kolaborasi proyek untuk mahasiswa, developer pemula, dan komunitas teknologi. Pengguna dapat mempublikasikan ide proyek, menemukan proyek yang membutuhkan anggota, mengajukan diri untuk bergabung, mengelola pekerjaan tim, dan memamerkan hasil akhir.

## Dokumen

| Dokumen                   | Isi                                                                                      |
| ------------------------- | ---------------------------------------------------------------------------------------- |
| `PRD.md`                  | Visi, masalah, pengguna, ruang lingkup, aturan bisnis, transisi status, keputusan produk |
| `USER_STORIES.md`         | Kebutuhan pengguna dan acceptance criteria                                               |
| `STORY_POINTS.md`         | Estimasi kompleksitas, prioritas, dan pemetaan ke fase                                   |
| `SECURITY.md`             | Kebijakan keamanan dan kontrol akses                                                     |
| `UI_UX_GUIDELINES.md`     | Prinsip desain, komponen, dan alur UI                                                    |
| `DATABASE_DESIGN.md`      | Skema Postgres, relasi, constraint, dan fungsi database                                  |
| `RLS_POLICIES.md`         | Matriks akses (Row Level Security) per tabel dan storage                                 |
| `SYSTEM_ARCHITECTURE.md`  | Arsitektur dan alur sistem                                                               |
| `TECHNICAL_GUIDELINES.md` | Standar teknis dan kualitas kode                                                         |
| `DEPLOYMENT.md`           | Environment, Vercel, Supabase, variabel, dan checklist rilis                             |
| `DEVELOPMENT_ROADMAP.md`  | Tahapan implementasi dan definisi selesai                                                |
| `STRUCTURE_PROJECT.md`    | Struktur direktori dan tanggung jawab folder                                             |
| `AI_AGENT_RULES.md`       | Aturan kerja untuk AI coding agent                                                       |
| `REVISION_NOTES.md`       | Ringkasan perubahan antarversi                                                           |

## Keputusan stack (TERKUNCI)

- Produk: web application responsif. Bahasa antarmuka awal: Bahasa Indonesia.
- Framework: **Next.js** (App Router) dengan **TypeScript**.
- UI: **Tailwind CSS**.
- Database, autentikasi, dan file: **Supabase** (Postgres, Auth, Storage, Row Level Security).
- Hosting: **Vercel**.
- Validasi input: Zod.
- Testing: Vitest (unit), Playwright (end-to-end), dan tes database/RLS.
- Akses data: Supabase client + RLS + fungsi Postgres. **Jangan menambah ORM** (Prisma/Drizzle) atau backend terpisah.
- **Tidak digunakan:** Laravel, PHP, MySQL, XAMPP. Jangan menulis kode untuk stack tersebut.
- MVP tidak mencakup pembayaran, kontrak kerja, escrow, atau marketplace freelance.
- Perubahan stack harus dicatat di Decision Log di bawah sebelum implementasi.

## Versi dependency

Dokumen ini sengaja tidak mengunci nomor versi. API Next.js dan Supabase berubah (misalnya nama file `middleware.ts` menjadi `proxy.ts` pada Next.js 16, dan kunci API Supabase yang baru). Sebelum menulis kode, baca `package.json` untuk versi yang terpasang dan cek dokumentasi resmi untuk versi tersebut.

## Cara menggunakan dokumentasi

1. Baca `PRD.md` untuk memahami produk.
2. Baca `SYSTEM_ARCHITECTURE.md`, `DATABASE_DESIGN.md`, dan `RLS_POLICIES.md` sebelum membuat fondasi.
3. Ikuti `SECURITY.md` dan `TECHNICAL_GUIDELINES.md` selama implementasi.
4. Gunakan `USER_STORIES.md` dan `STORY_POINTS.md` untuk menentukan pekerjaan.
5. Ikuti `UI_UX_GUIDELINES.md` untuk semua halaman dan komponen.
6. Gunakan `DEPLOYMENT.md` untuk setup environment dan rilis.
7. Periksa `DEVELOPMENT_ROADMAP.md` sebelum berpindah fase.
8. Jangan mengubah keputusan produk secara diam-diam. Ajukan pertanyaan atau dokumentasikan usulan perubahan.

## Decision Log

| ID   | Keputusan                                                                                  | Status                |
| ---- | ------------------------------------------------------------------------------------------ | --------------------- |
| D-01 | Stack: Next.js (TypeScript) + Supabase + Tailwind, hosting Vercel                          | Terkunci              |
| D-02 | Laravel, PHP, MySQL, dan XAMPP tidak digunakan (menggantikan keputusan v1.0.0)             | Terkunci              |
| D-03 | Pendaftaran terbuka untuk umum pada uji coba pertama                                       | Default, dapat diubah |
| D-04 | Satu pemilik per proyek; co-owner masuk backlog P2                                         | Default, dapat diubah |
| D-05 | Workspace MVP tanpa diskusi internal; gunakan tautan eksternal. Komentar proyek masuk P1   | Default, dapat diubah |
| D-06 | Showcase hanya publik setelah pemilik mempublikasikan secara eksplisit                     | Default, dapat diubah |
| D-07 | "Mengarsipkan" proyek di MVP sama dengan status `closed`                                   | Default, dapat diubah |
| D-08 | Hosting production: Vercel + Supabase                                                      | Terkunci              |
| D-09 | Logika bisnis multi-langkah berjalan sebagai fungsi Postgres (RPC), bukan di klien         | Terkunci              |
| D-10 | Rate limit aplikasi dijaga di database; rate limit auth memakai fitur bawaan Supabase Auth | Default, dapat diubah |
| D-11 | Dua environment: `dev` dan `prod` (project Supabase terpisah)                              | Default, dapat diubah |
| D-12 | Kunci secret Supabase tidak dipakai pada runtime aplikasi MVP                              | Terkunci              |

## Status dokumen

Versi: 2.0.0  
Status: Final untuk MVP  
Tanggal: 22 November 2026
