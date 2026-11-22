# Story Points & Prioritas

## DevConnect MVP

Story point mengukur kompleksitas relatif, ketidakpastian, dan usaha implementasi; bukan durasi pasti.

## Skala

| Poin | Arti                                             |
| ---: | ------------------------------------------------ |
|    1 | Sangat kecil, pola sudah jelas                   |
|    2 | Kecil, sedikit validasi/logika                   |
|    3 | Menengah-rendah, beberapa kondisi                |
|    5 | Menengah, beberapa komponen atau relasi          |
|    8 | Kompleks, banyak aturan/ketergantungan           |
|   13 | Sangat kompleks; pecah menjadi story lebih kecil |

## Prioritas

- **P0:** wajib agar alur MVP berjalan.
- **P1:** penting setelah alur inti tervalidasi.
- **P2:** peningkatan lanjutan.

## Estimasi

| ID     | Story                                  | Prioritas | Poin |                   Fase |
| ------ | -------------------------------------- | --------: | ---: | ---------------------: |
| US-001 | Registrasi                             |        P0 |    3 |                      1 |
| US-002 | Login, logout, reset password          |        P0 |    5 |                      1 |
| US-003 | Mengelola profil                       |        P0 |    5 |                      1 |
| US-004 | Daftar proyek                          |        P0 |    3 |                      2 |
| US-005 | Cari/filter proyek                     |        P0 |    5 |                      2 |
| US-006 | Detail proyek                          |        P0 |    3 |                      2 |
| US-007 | Membuat proyek                         |        P0 |    5 |                      2 |
| US-008 | Mengubah proyek                        |        P0 |    3 |                      2 |
| US-009 | Menutup/mengarsipkan proyek            |        P0 |    2 |                      2 |
| US-010 | Mengajukan permintaan                  |        P0 |    5 |                      3 |
| US-011 | Meninjau permintaan                    |        P0 |    5 |                      3 |
| US-012 | Menarik permintaan                     |        P0 |    2 |                      3 |
| US-021 | Mengelola anggota                      |        P0 |    3 |                      3 |
| US-013 | Workspace                              |        P0 |    5 |                      4 |
| US-014 | Membuat tugas                          |        P0 |    5 |                      4 |
| US-015 | Memperbarui tugas                      |        P0 |    3 |                      4 |
| US-016 | Showcase                               |        P0 |    5 |                      5 |
| US-017 | Melaporkan konten                      |        P0 |    3 |                      5 |
| US-018 | Meninjau laporan dan tindakan moderasi |        P0 |    8 |                      5 |
| US-019 | Responsif                              |        P0 |    5 | Semua, verifikasi di 6 |
| US-020 | Aksesibilitas dasar                    |        P0 |    3 | Semua, verifikasi di 6 |

**Total indikatif: 86 poin.** Angka ini bukan estimasi kalender dan perlu dikalibrasi setelah tim memahami stack dan membagi pekerjaan.

Catatan v2.0.0: estimasi poin belum dikalibrasi ulang setelah stack berganti ke Next.js + Supabase; kalibrasi setelah Phase 1.

Catatan perubahan prioritas (v1.0.0): US-012 dan US-018 dinaikkan dari P1 ke P0 karena status `withdrawn` dan peninjauan laporan sudah menjadi bagian alur MVP di PRD dan roadmap. Yang tetap P1: moderation dashboard yang lebih lengkap (lihat PRD §6).

## Urutan fase

Nomor fase di tabel mengikuti `DEVELOPMENT_ROADMAP.md` (Phase 0 adalah fondasi tanpa story).

- **Phase 0:** setup Next.js, Supabase (dev/prod), Vercel, environment, migration dasar dengan RLS, layout dasar, test setup, deploy pertama.
- **Phase 1:** US-001, US-002, US-003.
- **Phase 2:** US-004 s.d. US-009. Pastikan katalog publik dan filter bekerja.
- **Phase 3:** US-010, US-011, US-012, US-021. Uji aturan kepemilikan, status, dan aksi bersamaan.
- **Phase 4:** US-013, US-014, US-015. Uji isolasi data antarproyek.
- **Phase 5:** US-016, US-017, US-018. Uji keamanan moderasi dan audit log.
- **Phase 6:** verifikasi US-019 dan US-020, uji end-to-end, hardening, dan release.

## Aturan estimasi

1. Estimasi dilakukan setelah acceptance criteria dipahami.
2. Story 13 poin atau lebih harus dipecah.
3. Jangan mengubah poin hanya untuk mengejar target waktu.
4. Pekerjaan desain, test, dan dokumentasi tidak boleh dianggap otomatis selesai.
5. Setelah satu fase, bandingkan estimasi dengan kompleksitas aktual dan kalibrasi skala.
