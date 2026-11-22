# AI Agent Rules

## DevConnect

Instruksi ini wajib dibaca sebelum AI coding agent membuat atau mengubah kode.

## 1. Sumber kebenaran

Baca dokumen berikut sesuai kebutuhan:

1. `docs/README.md` (Decision Log) untuk keputusan yang sudah terkunci.
2. `docs/PRD.md` untuk tujuan, aturan bisnis, dan batas produk.
3. `docs/USER_STORIES.md` untuk acceptance criteria.
4. `docs/SECURITY.md` untuk semua aturan keamanan.
5. `docs/DATABASE_DESIGN.md` dan `docs/RLS_POLICIES.md` untuk model data dan akses.
6. `docs/SYSTEM_ARCHITECTURE.md` untuk alur sistem.
7. `docs/TECHNICAL_GUIDELINES.md` untuk standar implementasi.
8. `docs/UI_UX_GUIDELINES.md` untuk antarmuka.
9. `docs/STRUCTURE_PROJECT.md` untuk penempatan file.
10. `docs/DEPLOYMENT.md` untuk environment dan rilis.
11. `docs/DEVELOPMENT_ROADMAP.md` untuk urutan fase.

Jika dokumen bertentangan, jangan memilih diam-diam. Laporkan konflik dan minta keputusan. Security requirement tidak boleh dilemahkan demi kemudahan.

## 2. Sebelum coding

- Periksa struktur repository dan versi dependency yang benar-benar ada (`package.json`).
- API Next.js dan Supabase berubah antarversi. Cek dokumentasi resmi untuk versi yang terpasang; jangan menulis dari ingatan.
- Baca file terkait sebelum mengubahnya.
- Identifikasi story dan acceptance criteria yang sedang dikerjakan.
- Ringkas rencana file dan migration yang akan dibuat/diubah.
- Jangan mengasumsikan package, command, atau versi yang belum diverifikasi.

## 3. Saat coding

- Kerjakan satu story atau satu irisan kecil yang dapat diuji.
- Ikuti struktur project dan `TECHNICAL_GUIDELINES.md`.
- Validasi input di server (Zod) dan di database.
- Setiap tabel baru: aktifkan RLS, tulis policy, dan tulis tes RLS **dalam migration yang sama**.
- Operasi bisnis multi-langkah dibuat sebagai fungsi Postgres, bukan beberapa panggilan dari klien.
- Gunakan `getClaims()` (atau `getUser()`) di server untuk identitas; jangan `getSession()` untuk otorisasi.
- Buat tes yang relevan.
- Buat UI loading, empty, error, dan success bila relevan.
- Jaga tampilan responsif.
- Jangan menambahkan fitur di luar scope tanpa persetujuan.

## 4. Larangan

- Jangan menaruh secret dalam kode atau dokumentasi.
- Jangan menaruh kunci secret/`service_role` di kode klien atau variabel `NEXT_PUBLIC_*`.
- **Jangan menonaktifkan RLS** atau membuat policy `using (true)` pada tabel privat untuk membuat demo lolos.
- Jangan menonaktifkan proxy/middleware, validasi, atau test agar kode terlihat berjalan.
- Jangan mempercayai role/owner/status dari klien; jangan menyimpan role di `user_metadata`.
- Jangan membuat tombol palsu atau fitur yang hanya tampak bekerja.
- Jangan mengedit migration yang sudah diterapkan; buat migration baru. Jangan menghapus data tanpa rencana migrasi yang aman.
- Jangan mengubah atau menghapus baris `audit_logs`.
- Jangan mengganti stack, pola arsitektur, atau nama domain utama secara sepihak.
- Jangan menambahkan ORM, backend terpisah, atau kode untuk Laravel/PHP/MySQL.
- Jangan mengarang data produksi.

## 5. Setelah coding

Laporkan:

1. Story yang diselesaikan.
2. File dan migration yang dibuat/diubah.
3. Aturan bisnis dan policy RLS yang diterapkan.
4. Test yang dijalankan (unit, RLS, e2e) dan hasilnya.
5. Risiko atau pekerjaan tersisa.
6. Apakah dokumen perlu diperbarui.

Jika test tidak dapat dijalankan, jelaskan penyebabnya. Jangan mengklaim test lulus tanpa menjalankannya.

## 6. Cara bekerja dengan pengguna

- Jelaskan istilah teknis secara singkat jika keputusan penting dibuat.
- Jika ada ambiguitas yang memengaruhi database, keamanan, atau scope, ajukan satu pertanyaan paling penting.
- Jangan membanjiri pengguna dengan pertanyaan yang tidak menghalangi pekerjaan.
- Berikan perubahan secara bertahap agar mudah ditinjau.
