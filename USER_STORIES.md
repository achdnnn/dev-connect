# User Stories & Acceptance Criteria

## DevConnect MVP

Format: **Sebagai [aktor], saya ingin [aksi], sehingga [manfaat].**

## Epic 1 — Akun dan profil

### US-001 Registrasi

Sebagai pengunjung, saya ingin membuat akun agar dapat berpartisipasi.

- Email harus valid dan unik.
- Password memenuhi kebijakan di `SECURITY.md` §2.
- Pesan validasi jelas dan tidak membocorkan informasi sensitif.
- Setelah berhasil, pengguna diarahkan ke onboarding/profil.

### US-002 Login, logout, dan reset password

Sebagai pengguna terdaftar, saya ingin login, logout, dan memulihkan akses dengan aman.

- Kredensial valid membuka sesi.
- Kredensial salah menampilkan pesan umum.
- Logout mengakhiri sesi.
- Halaman privat tidak dapat diakses setelah logout.
- Pengguna dapat meminta reset password; pesan tidak mengungkap apakah email terdaftar.
- Token reset hanya berlaku sekali dan kedaluwarsa.
- Akun yang disuspend tidak dapat login dan menerima pesan umum.

### US-003 Mengelola profil

Sebagai pengguna, saya ingin memperbarui bio, skill, dan tautan portofolio.

- Pengguna hanya dapat mengubah profil sendiri.
- Field memiliki batas panjang dan validasi format.
- Skill dapat ditambah dan dihapus.
- Tautan eksternal divalidasi.

## Epic 2 — Discovery proyek

### US-004 Melihat daftar proyek

Sebagai pengunjung, saya ingin melihat proyek publik.

- Hanya proyek yang boleh tampil publik yang ditampilkan.
- Kartu proyek memuat judul, ringkasan, status, kategori, teknologi, dan skill yang dibutuhkan.
- Tersedia empty state jika belum ada hasil.

### US-005 Mencari dan memfilter proyek

Sebagai pengguna, saya ingin mencari proyek yang sesuai.

- Pencarian dapat menggunakan judul dan deskripsi.
- Filter kategori, status, teknologi, dan skill dapat digabung.
- Filter dapat dihapus.
- Pagination tersedia.

### US-006 Melihat detail proyek

Sebagai pengguna, saya ingin membaca detail sebelum bergabung.

- Detail menampilkan tujuan, ruang lingkup, teknologi, skill yang dibutuhkan, komitmen, pemilik, dan anggota.
- Tombol ajukan bergabung tampil hanya jika memenuhi aturan.
- Workspace internal tidak ditampilkan kepada nonanggota.

## Epic 3 — Manajemen proyek

### US-007 Membuat proyek

Sebagai pengguna login, saya ingin membuat proyek.

- Judul, ringkasan, deskripsi, kategori, status publikasi, dan skill yang dibutuhkan divalidasi.
- Proyek baru terkait dengan pemilik yang membuatnya.
- Pengguna tidak dapat menetapkan pemilik lain melalui request.
- Draft tidak tampil di katalog publik.

### US-008 Mengubah proyek

Sebagai pemilik, saya ingin mengubah informasi proyek.

- Hanya pemilik yang dapat mengubah pengaturan proyek.
- Field divalidasi.
- Perubahan status mengikuti tabel transisi di PRD §8.

### US-009 Menutup atau mengarsipkan proyek

Sebagai pemilik, saya ingin menghentikan penerimaan anggota.

- Mengarsipkan pada MVP berarti status `closed`; pemilik dapat membuka kembali sesuai PRD §8.
- Proyek closed tidak menerima join request baru.
- Riwayat dan data anggota tetap tersimpan.
- Pengguna mendapat konfirmasi sebelum tindakan penting.

## Epic 4 — Permintaan bergabung

### US-010 Mengajukan permintaan

Sebagai pencari proyek, saya ingin mengajukan diri.

- Pengguna harus login.
- Pemilik tidak dapat mengajukan diri ke proyek sendiri.
- Proyek harus berstatus open.
- Tidak boleh ada permintaan pending/accepted lain dari pengguna yang sama.
- Pesan pengantar memiliki batas panjang.
- Pengguna yang sudah menjadi anggota aktif tidak dapat mengajukan lagi.
- Pengguna dapat mengajukan kembali setelah permintaan ditolak atau ditarik (PRD §7 aturan 6).
- Pengajuan dibatasi rate limit.

### US-011 Meninjau permintaan

Sebagai pemilik, saya ingin menerima atau menolak calon anggota.

- Hanya pemilik dapat memproses permintaan.
- Permintaan pending berubah menjadi accepted atau rejected.
- Permintaan hanya dapat diproses saat proyek masih `open`.
- Saat accepted, keanggotaan proyek dibuat satu kali (atau diaktifkan kembali jika sebelumnya `left`/`removed`).
- Aksi ganda tidak membuat anggota duplikat.

### US-012 Menarik permintaan

Sebagai pemohon, saya ingin menarik permintaan yang masih pending.

- Hanya pemilik permintaan dapat menariknya.
- Permintaan accepted tidak dapat ditarik dengan aksi ini.

### US-021 Mengelola anggota

Sebagai pemilik, saya ingin mengeluarkan anggota; sebagai anggota, saya ingin keluar dari proyek.

- Hanya pemilik dapat mengeluarkan anggota.
- Pemilik tidak dapat dikeluarkan dan tidak dapat keluar dari proyeknya.
- Status keanggotaan menjadi `removed` atau `left`; riwayat tetap tersimpan.
- Mantan anggota langsung kehilangan akses workspace.
- Tugas yang ditugaskan kepadanya menjadi tanpa penanggung jawab.
- Pengguna mendapat konfirmasi sebelum tindakan dijalankan.

## Epic 5 — Workspace dan tugas

### US-013 Melihat workspace

Sebagai anggota, saya ingin melihat ruang kerja proyek.

- Hanya anggota aktif proyek yang dapat mengaksesnya.
- Nonanggota menerima respons akses ditolak/halaman tidak ditemukan sesuai kebijakan aplikasi.
- Informasi tugas dan anggota ditampilkan.

### US-014 Membuat tugas

Sebagai anggota, saya ingin membuat tugas agar pekerjaan terbagi.

- Tugas harus terkait proyek tempat pengguna menjadi anggota.
- Judul wajib dan memiliki batas panjang.
- Penanggung jawab, jika dipilih, harus anggota aktif proyek.

### US-015 Memperbarui tugas

Sebagai anggota, saya ingin memperbarui status tugas.

- Pengguna harus anggota aktif.
- Status hanya boleh menggunakan nilai yang ditentukan.
- Perubahan disimpan dan ditampilkan konsisten.

## Epic 6 — Showcase dan moderasi

### US-016 Mempublikasikan showcase

Sebagai pemilik, saya ingin menampilkan hasil proyek.

- Proyek harus memenuhi syarat status completed.
- Pemilik dapat mengatur ringkasan hasil, gambar, demo URL, dan repository URL.
- Showcase tidak tampil publik sampai pemilik mempublikasikannya secara eksplisit.
- Showcase yang disembunyikan moderator tidak tampil publik.
- Upload gambar mengikuti aturan `SECURITY.md` §6.
- URL divalidasi dan ditampilkan dengan aman.

### US-017 Melaporkan konten

Sebagai pengguna, saya ingin melaporkan proyek atau profil bermasalah.

- Laporan memiliki kategori dan keterangan.
- Pengguna tidak dapat mengakses data laporan privat pengguna lain.
- Laporan tersimpan untuk ditinjau moderator.
- Pengguna tidak dapat melaporkan proyek atau profil miliknya sendiri.
- Pembuatan laporan dibatasi rate limit.

### US-018 Meninjau laporan

Sebagai moderator, saya ingin meninjau laporan.

- Hanya role moderator/admin yang dapat mengakses.
- Moderator dapat menandai laporan sebagai reviewed/resolved/rejected.
- Moderator dapat menyembunyikan proyek/showcase dan membatasi (suspend) akun dari halaman moderasi.
- Setiap aksi moderasi tercatat di audit log (pelaku, aksi, target, alasan, waktu).
- Moderator tidak otomatis menjadi anggota proyek.

## Epic 7 — Kualitas pengalaman

### US-019 Responsif

Sebagai pengguna mobile, saya ingin menggunakan alur utama tanpa horizontal scrolling yang tidak perlu.

- Navigasi dan form dapat digunakan pada layar kecil.
- Komponen memiliki state loading, error, empty, dan success.
- Target interaksi mudah disentuh.

### US-020 Aksesibilitas dasar

Sebagai pengguna, saya ingin antarmuka mudah dipahami.

- Form memiliki label.
- Fokus keyboard terlihat.
- Kontras teks memadai.
- Informasi tidak hanya dibedakan melalui warna.

## Catatan

Story ini merupakan kebutuhan MVP. Perubahan acceptance criteria harus diperbarui di dokumen ini dan PRD terkait.
