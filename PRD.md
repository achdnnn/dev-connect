# Product Requirements Document (PRD)

## DevConnect

- Versi: 2.0.0 (tidak ada perubahan keputusan produk dari 1.0.0)
- Status: Final untuk MVP
- Produk: Web application
- Bahasa awal: Indonesia

## 1. Ringkasan produk

DevConnect adalah platform yang membantu mahasiswa, developer pemula, dan komunitas teknologi menemukan proyek kolaboratif. Pengguna dapat menerbitkan ide proyek, menemukan proyek yang sesuai dengan minat dan keterampilannya, mengajukan permintaan bergabung, bekerja dalam tim melalui workspace sederhana, lalu mempublikasikan hasilnya sebagai showcase.

**Positioning:** tempat menemukan dan membangun proyek bersama untuk pengalaman dan portofolio, bukan platform perekrutan profesional atau freelance.

## 2. Masalah yang ingin diselesaikan

1. Orang memiliki ide proyek tetapi kesulitan menemukan rekan dengan keterampilan yang saling melengkapi.
2. Developer pemula ingin memperoleh pengalaman kolaborasi, bukan hanya mengerjakan tutorial.
3. Informasi proyek dan kebutuhan anggota tersebar di komunitas percakapan.
4. Hasil proyek kolaboratif sering tidak terdokumentasi dengan baik sebagai portofolio.

## 3. Tujuan produk

- Memudahkan pengguna menemukan proyek yang relevan.
- Memudahkan pemilik proyek menjelaskan kebutuhan dan mengelola calon anggota.
- Menyediakan ruang kerja minimum untuk mengatur tugas dan progres tim.
- Membantu tim mendokumentasikan hasil proyek.

### Bukan tujuan MVP

- Menjamin pekerjaan, pendapatan, atau keberhasilan proyek.
- Menjadi platform freelance dengan sistem pembayaran.
- Menjadi pengganti GitHub, GitLab, Discord, atau project management tools lengkap.
- Menyediakan video call, chat real-time kompleks, atau integrasi banyak layanan eksternal.
- Menyediakan sistem sertifikasi kemampuan yang terverifikasi.

## 4. Target pengguna

### Persona A — Project Starter

Mahasiswa atau developer yang memiliki ide dan ingin membangun tim.

- Membutuhkan cara menjelaskan ide dan kebutuhan anggota.
- Ingin meninjau permintaan bergabung.
- Membutuhkan cara sederhana mengatur tugas.

### Persona B — Project Seeker

Mahasiswa atau developer pemula yang ingin ikut proyek.

- Ingin menemukan proyek sesuai skill dan minat.
- Ingin melihat deskripsi, teknologi, komitmen, dan status proyek sebelum mendaftar.
- Ingin menunjukkan kemampuan melalui profil.

### Persona C — Visitor

Pengunjung yang belum memiliki akun.

- Ingin melihat proyek publik dan memahami manfaat platform.
- Harus mendaftar atau login untuk mengajukan diri atau membuat proyek.

## 5. Nilai utama

- Discovery: menemukan proyek berdasarkan kategori, teknologi, status, dan skill yang dibutuhkan.
- Collaboration: menghubungkan pemilik proyek dengan calon anggota.
- Execution: membantu tim mengelola tugas sederhana.
- Showcase: menyimpan hasil dan dokumentasi proyek.

## 6. Ruang lingkup MVP

### P0 — wajib untuk MVP

1. Registrasi, login, logout, reset password, dan verifikasi email (diaktifkan lewat konfigurasi; bila aktif, wajib sebelum membuat/mempublikasikan proyek dan mengajukan permintaan bergabung).
2. Profil pengguna: nama tampilan, bio, skill, tautan portofolio opsional.
3. Daftar proyek publik dan halaman detail proyek.
4. Pencarian dan filter proyek berdasarkan kategori, teknologi, status, dan skill yang dibutuhkan.
5. Membuat, mengubah, mengarsipkan, dan menutup proyek oleh pemilik.
6. Mengirim permintaan bergabung dengan pesan singkat.
7. Pemilik menerima atau menolak permintaan.
8. Pemilik dapat mengelola anggota proyek.
9. Workspace anggota: daftar tugas, status, penanggung jawab, dan tenggat opsional.
10. Showcase proyek: deskripsi hasil, gambar opsional, tautan demo/repository opsional.
11. Pelaporan proyek atau pengguna, serta peninjauan laporan oleh moderator (halaman moderasi dasar: tandai laporan, sembunyikan proyek/showcase, batasi akun).
12. Tampilan responsif untuk desktop dan mobile.

### P1 — setelah MVP tervalidasi

- Notifikasi dalam aplikasi.
- Komentar atau diskusi per proyek.
- Bookmark proyek.
- Rekomendasi proyek berdasarkan skill.
- Aktivitas dan riwayat kontribusi.
- Moderation dashboard yang lebih lengkap (statistik, filter lanjutan, antrean prioritas).
- Penghapusan/penonaktifan akun oleh pengguna.

### Tidak termasuk MVP

- Pembayaran dan monetisasi.
- Chat real-time.
- Video conference.
- Pencocokan AI otomatis.
- Sistem rating kompleks.
- Aplikasi native Android/iOS.

## 7. Aturan bisnis utama

1. Satu pengguna dapat membuat banyak proyek.
2. Setiap proyek memiliki tepat satu pemilik pada MVP.
3. Pemilik proyek otomatis menjadi anggota dengan peran `owner`.
4. Pengguna tidak dapat mengajukan permintaan bergabung ke proyek miliknya sendiri.
5. Satu pengguna hanya boleh memiliki satu permintaan aktif per proyek.
6. Permintaan yang ditolak dapat diajukan kembali hanya jika pemilik mengizinkan atau status sebelumnya sudah ditutup; kebijakan default MVP: pengguna dapat mengajukan kembali setelah penolakan.
7. Hanya pemilik yang dapat menerima/menolak permintaan dan mengubah pengaturan proyek.
8. Hanya anggota proyek yang dapat melihat workspace internal.
9. Tugas: anggota aktif dapat membuat tugas serta memperbarui status dan penanggung jawab tugas mana pun di proyeknya. Menghapus tugas hanya boleh oleh pemilik atau pembuat tugas.
10. Proyek yang berstatus `completed` dapat dipublikasikan sebagai showcase.
11. Proyek yang `closed` tidak menerima permintaan anggota baru.
12. Konten publik harus dapat dilaporkan.
13. Proyek hanya menerima permintaan bergabung saat berstatus `open`, dan permintaan hanya dapat diterima saat proyek masih `open`.
14. Pemilik tidak dapat keluar atau dikeluarkan dari proyeknya. Pemilik dapat mengeluarkan anggota; anggota dapat keluar sendiri. Keanggotaan berstatus `active`, `removed`, atau `left`, dan riwayat tetap tersimpan. Hanya anggota `active` yang punya akses workspace.
15. Showcase tampil publik hanya setelah pemilik mempublikasikannya secara eksplisit dan proyek berstatus `completed`.
16. Proyek yang berstatus `draft`, dihapus (soft delete), atau disembunyikan moderator tidak tampil di halaman publik.
17. Moderator/admin dapat menyembunyikan proyek atau showcase dan membatasi (suspend) akun. Setiap aksi moderasi dan perubahan role dicatat di audit log.
18. "Mengarsipkan" proyek pada MVP berarti mengubah status menjadi `closed`.

## 8. Status utama

### Project

- `draft`: belum dipublikasikan.
- `open`: menerima permintaan anggota.
- `in_progress`: sedang dikerjakan.
- `completed`: selesai.
- `closed`: ditutup dan tidak menerima anggota baru.

### Join request

- `pending`
- `accepted`
- `rejected`
- `withdrawn`

### Task

- `todo`
- `in_progress`
- `done`

### Keanggotaan proyek

- `active`
- `removed`
- `left`

### Transisi status proyek yang sah

| Dari          | Ke            | Oleh    | Catatan                                                  |
| ------------- | ------------- | ------- | -------------------------------------------------------- |
| `draft`       | `open`        | Pemilik | Field wajib lengkap; email terverifikasi bila diaktifkan |
| `open`        | `in_progress` | Pemilik | Penerimaan anggota berhenti                              |
| `open`        | `closed`      | Pemilik | Dengan konfirmasi                                        |
| `in_progress` | `open`        | Pemilik | Membuka kembali penerimaan anggota                       |
| `in_progress` | `completed`   | Pemilik | Dengan konfirmasi; `completed_at` diisi                  |
| `in_progress` | `closed`      | Pemilik | Dengan konfirmasi                                        |
| `closed`      | `open`        | Pemilik | Membuka kembali proyek                                   |
| `draft`       | (dihapus)     | Pemilik | Soft delete                                              |

Transisi lain ditolak oleh server. `completed` bersifat final. Moderator tidak mengubah status proyek; moderator hanya menyembunyikannya.

## 9. Alur pengguna utama

### Project Starter

Daftar/login → lengkapi profil → buat proyek → publikasikan → tinjau permintaan → terima anggota → kelola tugas → tandai proyek selesai → publikasikan showcase.

### Project Seeker

Buka katalog → cari/filter → baca detail → login/daftar jika belum → ajukan permintaan → lihat status → jika diterima, akses workspace → berkontribusi → proyek tampil di showcase.

## 10. Halaman MVP

- Landing page.
- Register, login, forgot password.
- Project discovery/list.
- Project detail.
- Create/edit project.
- User profile.
- My projects.
- Join request management.
- Project workspace.
- Task board/list.
- Project showcase.
- Report form.
- Basic admin/moderation page (akses terbatas).

## 11. Metrik keberhasilan awal

Metrik validasi komunitas kecil, bukan target bisnis yang dijamin:

- Jumlah proyek valid yang dipublikasikan.
- Persentase proyek yang menerima setidaknya satu permintaan.
- Jumlah permintaan bergabung yang diproses.
- Persentase proyek yang membentuk tim.
- Persentase proyek yang mencapai status selesai.
- Pengguna yang kembali dalam 30 hari.

## 12. Risiko dan mitigasi

- **Cold start:** mulai dari satu komunitas/kampus; siapkan beberapa proyek contoh yang jelas diberi label demo.
- **Proyek tidak aktif:** tampilkan tanggal aktivitas dan status; sediakan penutupan proyek.
- **Profil/skill tidak akurat:** skill adalah klaim pengguna, bukan sertifikasi.
- **Penyalahgunaan:** pelaporan, pembatasan akun, moderasi, dan panduan komunitas.
- **Ekspektasi berlebihan:** jelaskan bahwa platform tidak menjamin pekerjaan, penghasilan, atau kualitas rekan.

## 13. Keputusan produk (menggantikan pertanyaan terbuka v0.1.0)

Keputusan berikut berlaku untuk MVP dan dapat diubah dengan mencatatnya di Decision Log (`README.md`):

- **Pendaftaran:** terbuka untuk umum pada uji coba pertama (D-03).
- **Co-owner:** tidak ada pada MVP; satu pemilik per proyek, co-owner masuk backlog P2 (D-04).
- **Diskusi di workspace:** tidak ada pada MVP; tim memakai tautan eksternal. Komentar per proyek masuk P1 (D-05).
- **Showcase:** tidak otomatis publik; pemilik harus mempublikasikan secara eksplisit setelah proyek `completed` (D-06).

## 14. Definition of MVP

MVP dapat dianggap siap diuji jika pengguna dapat membuat akun, menemukan proyek, membuat proyek, mengajukan dan memproses permintaan, mengelola tugas sebagai anggota, serta mempublikasikan hasil proyek; seluruh akses privat terlindungi dan alur utama dapat digunakan di mobile maupun desktop.
