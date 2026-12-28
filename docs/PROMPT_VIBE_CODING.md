# PROMPT_VIBE_CODING.md — Prompt Gabungan PadiSehat

Salin prompt di blok bawah ini ke OpenCode, Antigravity, atau AI coding lain setelah membuka folder proyek `PadiSehat`.

```text
Buatkan website PadiSehat di folder ini sampai selesai dan teruji. PadiSehat adalah website sederhana untuk petani Indonesia memeriksa kondisi padi dari foto kamera atau galeri, menjawab gejala singkat, lalu menerima kemungkinan masalah dan tuntunan perawatan dari basis data resmi.

Baca dulu seluruh file ini sebelum coding: README.md, AGENTS.md, DESIGN.md, CONTENT.md, ALUR_STRUKTUR_TEKNOLOGI.md, ARSITEKTUR_AI_KAMERA.md, data/data-penyakit-hama.json, data/data-gejala.json, data/SUMBER_DATA.md, dan skill anti-slop di anti-slop/SKILL.md. Gunakan skill anti-slop mode during selama mendesain dan laporkan Delivery Gate di akhir. Sumber skill anti-slop: https://github.com/miqdadbadjuber/anti-slop

ISI WEBSITE:
Beranda dengan judul Padi sakit? Periksa dulu, rawat dengan tepat. Tombol sangat besar Foto Padi, Pilih dari Galeri, dan Periksa Manual Tanpa Foto. Cara kerja tiga langkah, gejala yang sering terlihat berfoto, jadwal perawatan, bagan warna daun, catatan sawah, sumber data resmi, dan peringatan hasil berupa kemungkinan bukan pengganti penyuluh.

FITUR WAJIB:
1. Kamera HP dan galeri berfungsi, pratinjau foto, foto ulang, panduan foto yang baik, kompres foto sebelum unggah.
2. Pemeriksaan bertahap satu pertanyaan per layar: umur padi, bagian terserang, gejala, penyebaran, kondisi air, pupuk terakhir, obat terakhir.
3. Periksa manual tanpa foto memakai sistem pakar lokal dari data JSON.
4. Diagnosis foto melalui backend Vercel Function /api/diagnosis. Kunci API AI hanya dari environment variable di backend, tidak pernah di frontend. Ikuti skema JSON dan prompt sistem di ARSITEKTUR_AI_KAMERA.md.
5. Hasil diagnosis berupa kemungkinan terurut, tingkat keyakinan tinggi sedang rendah, gejala cocok, gejala belum cocok, langkah hari ini, perawatan lanjutan, pencegahan, tanda bahaya, kemungkinan lain, dan sumber data.
6. Panduan penyakit, hama, dan kekurangan hara dengan filter, pencarian, foto contoh, detail gejala khas, gejala pembeda, pengendalian, pencegahan, dan sumber.
7. Jadwal perawatan berdasarkan tanggal tanam.
8. Bagan warna daun dengan peringatan warna layar adalah perkiraan awal.
9. Catatan sawah localStorage: petak, varietas, tanggal tanam, luas, pupuk, obat, gejala, hasil pemeriksaan, panen, ekspor, hapus.
10. Susun pesan WhatsApp untuk penyuluh, dikirim sendiri oleh petani.
11. Panduan dasar dan periksa manual tetap bisa dipakai saat sinyal lemah. Diagnosis AI menjelaskan butuh internet.
12. Keadaan gagal yang ramah: kamera ditolak, foto buram, bukan padi, file bukan gambar, offline, API gagal, JSON AI tidak valid, keyakinan rendah.

ATURAN DATA:
Basis data resmi adalah sumber kebenaran. AI vision hanya membaca gejala dari foto. Jangan mengarang diagnosis pasti, dosis obat, dosis pupuk, bahan aktif, nama produk, atau ambang pengendalian. Rekomendasi kimia adalah pilihan terakhir sesuai Pengendalian Hama Terpadu, disertai peringatan label, alat pelindung diri, dan anjuran penyuluh setempat. Setiap tuntunan menampilkan sumber. Bila data belum tersedia, tulis belum tersedia dan sarankan penyuluh.

DESAIN:
Ikuti DESIGN.md. Latar krem sawah, hijau padi tua, hijau daun, kuning gabah hemat, foto sawah nyata dari assets/images, teks minimal 18px, tombol utama minimal 56px, target sentuh minimal 48px, kontras tinggi untuk dibaca di sawah, ikon garis profesional satu keluarga, kartu putih foto besar, navigasi bawah mobile. Bahasa Indonesia sederhana. Tanpa gradasi ungu biru, glassmorphism berlebihan, bento generik, badge kapsul berlebihan, rating palsu, testimoni palsu, statistik karangan, emoji ikon, teks Inggris, lorem ipsum, dan kartu identik membosankan.

TEKNOLOGI:
HTML, CSS, JavaScript, data JSON lokal, localStorage, Vercel Function untuk backend diagnosis, service worker sederhana untuk panduan offline. Tanpa login, database, dan pembayaran pada versi pertama. Foto petani tidak disimpan permanen tanpa izin, metadata lokasi dihapus bila memungkinkan, dan ada tombol hapus foto.

PENGUJIAN:
Jalankan website, ambil screenshot desktop dan mobile, uji kamera, galeri, pratinjau, periksa manual, hasil contoh, panduan, jadwal, catatan, offline, dan keadaan gagal. Periksa tidak ada kunci API di frontend. Laporkan file yang dibuat, hasil pengujian, Delivery Gate anti-slop, dan keterbatasan tersisa. Jangan deploy tanpa izin saya.
```
