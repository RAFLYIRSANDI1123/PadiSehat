# DESIGN.md — Desain PadiSehat

## Gagasan utama

PadiSehat terasa seperti pendamping sawah yang tenang dan bisa dipercaya: hijau padi segar, tanah hangat, langit pagi, foto sawah nyata, teks besar, dan tombol yang mudah ditekan di lapangan.

Desain harus profesional untuk portofolio, tetapi yang utama adalah mudah dipakai petani. Keindahan tidak boleh mengorbankan keterbacaan.

## Skill desain wajib

Gunakan skill anti-slop dari https://github.com/miqdadbadjuber/anti-slop, salinannya ada di `anti-slop/SKILL.md`. Mode during selama mendesain, Delivery Gate dilaporkan di akhir.

## Warna

- Hijau padi tua `#1B4332` untuk teks judul dan header.
- Hijau daun `#2D6A4F` untuk tombol utama.
- Hijau muda `#D8F3DC` untuk permukaan pendukung.
- Kuning gabah `#E9C46A` untuk aksen hemat dan peringatan ringan.
- Tanah `#7F5539` untuk teks sekunder hangat.
- Krem sawah `#FAF6EC` untuk latar utama.
- Putih `#FFFFFF` untuk kartu.
- Merah bata `#B23A2E` hanya untuk tanda bahaya.
- Biru air `#1D6F8E` hanya untuk informasi air dan tautan.

Teks di atas hijau tua memakai putih atau krem. Teks di atas kuning gabah memakai hijau tua. Jangan memakai hijau dan pink sebagai pasangan utama. Jangan memakai gradasi ungu biru.

## Tipografi

- Judul: font tegas berkarakter, misalnya Fraunces atau Plus Jakarta Sans ExtraBold.
- Isi: Plus Jakarta Sans atau Inter, minimal 18px.
- Label kecil huruf kapital berjarak untuk kategori, misalnya PERIKSA PADI, PANDUAN, CATATAN SAWAH.
- Angka dosis, umur padi, dan skor harus besar dan mudah dibaca.

## Tata letak

### Beranda

- Header bersih: logo PadiSehat, menu Periksa, Panduan, Jadwal, Catatan.
- Judul besar: Padi sakit? Periksa dulu, rawat dengan tepat.
- Teks pendukung singkat tentang foto, gejala, dan tuntunan dari data resmi.
- Dua tombol sangat besar: Foto Padi dan Pilih dari Galeri.
- Tombol ketiga: Periksa Manual Tanpa Foto.
- Foto hero sawah dan petani memeriksa daun padi.
- Kartu langkah: Foto, Jawab Gejala, Lihat Tuntunan.
- Bagian gejala yang sering terlihat dengan foto contoh.
- Bagian jadwal perawatan dan bagan warna daun.
- Catatan kejujuran: hasil berupa kemungkinan, bukan pengganti penyuluh.

### Pemeriksaan

- Satu pertanyaan per layar.
- Pilihan jawaban berupa kartu besar berfoto atau berikon.
- Bilah kemajuan langkah yang jelas.
- Tombol Kembali dan Lanjut besar.
- Pratinjau foto petani selalu terlihat kecil di sudut agar konteks tidak hilang.

### Hasil diagnosis

- Kemungkinan terbesar tampil paling atas dengan foto pembanding.
- Tingkat keyakinan ditampilkan sebagai Tinggi, Sedang, atau Rendah, bukan persen palsu.
- Alasan gejala yang cocok dan yang belum cocok.
- Langkah hari ini, perawatan lanjutan, pencegahan, tanda bahaya.
- Kemungkinan lain di bawahnya.
- Sumber data dan tombol susun pesan WhatsApp untuk penyuluh.
- Tombol Periksa Lagi dan Simpan ke Catatan Sawah.

### Panduan

- Grid foto gejala, penyakit, hama, dan kekurangan hara.
- Filter: Semua, Penyakit, Hama, Kekurangan Hara.
- Pencarian nama dan gejala.
- Detail berisi foto, gejala khas, gejala pembeda, pengendalian, pencegahan, sumber.

### Mobile

- Tombol kamera dan galeri tetap mudah dijangkau jempol.
- Navigasi bawah: Beranda, Periksa, Panduan, Catatan.
- Tanpa gulir horizontal, tanpa teks terpotong.
- Target sentuh minimal 48px.

## Komponen

- Kartu putih sudut melengkung besar, bayangan lembut, foto besar.
- Tombol utama hijau daun, tombol sekunder putih bergaris hijau.
- Ikon garis profesional satu keluarga: kamera, galeri, daun, serangga, tetes air, kalender, buku catatan, tanda bahaya, panah.
- Garis rute sawah atau garis pematang sebagai motif pembatas hemat.
- Label tingkat keyakinan memakai warna dan teks, bukan warna saja.

## Gerak

- Transisi halaman halus dan singkat.
- Foto hasil pemeriksaan muncul dengan fade lembut.
- Tidak ada animasi berputar, melayang berlebihan, atau yang membuat petani menunggu.
- Hormati prefers-reduced-motion.

## Larangan anti-slop

Tanpa gradasi ungu biru, glassmorphism berlebihan, bento generik, badge kapsul berlebihan, rating palsu, testimoni palsu, statistik karangan, emoji ikon, ikon 3D glossy, teks Inggris, lorem ipsum, kartu identik membosankan, dan foto stok yang tidak berhubungan dengan padi.

## Pemeriksaan akhir desain

- Terbaca di bawah cahaya terang.
- Tombol kamera dan galeri terlihat tanpa menggulir jauh di mobile.
- Foto gejala cukup besar untuk dibandingkan.
- Hasil diagnosis tidak terlihat seperti vonis pasti.
- Peringatan obat dan tanda bahaya mudah ditemukan.
- Screenshot desktop dan mobile diperiksa sebelum selesai.
