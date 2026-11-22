# UI/UX Guidelines

## DevConnect

## 1. Prinsip desain

- Clear before clever: pengguna harus langsung memahami apa yang bisa dilakukan.
- Project-first: proyek menjadi konten utama, bukan elemen dekoratif.
- Consistent: pola tombol, form, status, dan navigasi konsisten.
- Responsive: pengalaman mobile dan desktop sama-sama dipikirkan.
- Accessible: kontras, fokus keyboard, label, dan ukuran target interaksi memadai.
- Honest: tampilkan status dan komitmen proyek secara jelas.

## 2. Arah visual

Rekomendasi: modern, produktif, ramah komunitas, tidak terlalu ramai.

- Gunakan latar netral dan satu warna aksen utama.
- Hindari terlalu banyak gradient, glow, dan animasi.
- Gunakan whitespace untuk memisahkan kelompok informasi.
- Gunakan ikon secara konsisten; ikon penting sebaiknya disertai label.
- Jangan mengandalkan warna saja untuk menunjukkan status.

## 3. Design tokens awal

Nilai berikut adalah titik awal dan dapat disesuaikan melalui design review.

- Font: sans-serif yang mudah dibaca.
- Spacing: skala konsisten 4/8/12/16/24/32.
- Radius: kecil untuk input, sedang untuk card, besar untuk panel utama.
- Border: tipis dan kontras rendah.
- Shadow: minimal, hanya untuk hierarki permukaan.
- Lebar konten: batasi agar paragraf panjang tetap mudah dibaca.

Warna status:

- Open: hijau dengan label teks.
- In progress: biru dengan label teks.
- Completed: netral/teal dengan label teks.
- Closed: abu-abu dengan label teks.
- Error: merah dengan pesan yang menjelaskan tindakan perbaikan.

## 4. Navigasi

### Public

- Beranda
- Jelajahi Proyek
- Showcase
- Login
- Daftar

### Authenticated

- Dashboard
- Jelajahi Proyek
- Proyek Saya
- Permintaan Bergabung (untuk pemilik)
- Profil
- Moderasi (hanya tampil untuk moderator/admin)
- Logout

Navigasi desktop dapat berupa top navigation atau sidebar setelah login. Mobile menggunakan navigasi ringkas; jangan memaksakan sidebar desktop ke layar kecil.

## 5. Halaman dan kebutuhan UI

### Landing page

- Hero: value proposition yang spesifik.
- CTA utama: Jelajahi Proyek.
- CTA sekunder: Publikasikan Ide.
- Cara kerja dalam 3–4 langkah.
- Contoh proyek.
- Penjelasan target pengguna.
- Footer dan tautan kebijakan.

### Project discovery

- Search bar terlihat jelas.
- Filter dapat dibuka/tutup pada mobile.
- Kartu proyek menampilkan judul, ringkasan, status, kategori, teknologi, skill, dan kebutuhan anggota.
- Tampilkan hasil dan jumlahnya bila tersedia.
- Empty state memberi tindakan berikutnya.

### Project detail

Urutan informasi:

1. Judul dan status.
2. Ringkasan dan tujuan.
3. Kebutuhan skill dan jumlah anggota.
4. Teknologi.
5. Estimasi komitmen/waktu jika pemilik mengisi.
6. Tentang pemilik.
7. Tombol ajukan bergabung.
8. Informasi aturan dan ekspektasi.

### Create/edit project

- Bagi form menjadi bagian yang mudah dipahami.
- Jelaskan contoh isi untuk field penting.
- Bedakan simpan draft dan publikasikan.
- Tampilkan validasi dekat field.
- Beri konfirmasi untuk tindakan destruktif.

### Workspace

- Header proyek dan status.
- Ringkasan anggota (pemilik memiliki aksi keluarkan; anggota memiliki aksi keluar, keduanya dengan konfirmasi).
- Daftar tugas/kanban sederhana.
- Filter tugas berdasarkan status atau penanggung jawab.
- Tampilkan akses hanya kepada anggota.

### Profile

- Nama tampilan, bio, skill, tautan portofolio.
- Jangan menampilkan informasi privat secara default.
- Beri preview bagaimana profil terlihat oleh publik.

## 6. Komponen UI minimum

- Button: primary, secondary, destructive, ghost.
- Input, textarea, select, multi-select/tag input.
- Project card.
- Skill tag.
- Status badge.
- User avatar.
- Modal/dialog konfirmasi.
- Toast/alert.
- Pagination.
- Empty state.
- Skeleton/loading state.
- Error state.
- Tabs.
- Task item/card.

## 7. State wajib

Setiap halaman data harus menangani:

- Loading.
- Success.
- Empty.
- Error.
- Unauthorized/forbidden.
- Validation error.

Jangan membuat tombol yang terlihat aktif tetapi tidak memiliki aksi. Untuk fitur belum tersedia, jangan tampilkan sebagai fitur aktif.

## 8. Form dan microcopy

- Label selalu terlihat; placeholder bukan pengganti label.
- Pesan error menjelaskan cara memperbaiki.
- Gunakan bahasa Indonesia yang ringkas dan konsisten.
- Hindari pesan teknis seperti SQL error kepada pengguna.
- Tindakan penting harus menyebut konsekuensinya.

## 9. Responsive dan aksesibilitas

- Uji setidaknya pada lebar 360px, 768px, dan 1280px.
- Tidak boleh ada overflow horizontal yang tidak disengaja.
- Semua fungsi utama dapat digunakan dengan keyboard.
- Fokus keyboard terlihat.
- Gambar memiliki alt text.
- Kontras teks memenuhi standar WCAG AA sebagai target.
- Gunakan heading secara hierarkis.
- Target sentuh nyaman pada perangkat mobile.

## 10. Motion

- Animasi singkat dan fungsional.
- Hormati preferensi reduced motion.
- Jangan gunakan animasi yang menghambat tugas.
- Hindari animasi berlebihan pada dashboard.

## 11. Acceptance checklist UI

- [ ] Hirarki visual jelas.
- [ ] CTA utama mudah ditemukan.
- [ ] Semua form memiliki label dan validasi.
- [ ] Semua status memiliki teks, bukan warna saja.
- [ ] Loading, empty, error, dan success tersedia.
- [ ] Mobile layout diuji.
- [ ] Fokus keyboard terlihat.
- [ ] Tidak ada tombol dekoratif tanpa aksi.
- [ ] Konten privat tidak bocor pada halaman publik.
