# PROMPT_BERTAHAP.md — Prompt Bertahap PadiSehat

Cara pakai: buka folder proyek `PadiSehat` di AI coding, pakai reasoning low bila tersedia, kirim satu tahap, tunggu selesai, periksa laporannya, lalu kirim tahap berikutnya. Setiap tahap wajib menyelesaikan tahap sebelumnya yang belum tuntas dulu. Bila koneksi putus, buka sesi baru dan kirim ulang tahap terakhir yang belum selesai.

## Tahap 1 — Periksa paket dan rencana

```text
Tahap 1 PadiSehat. Periksa saja dulu, jangan mengubah file. Baca README.md, AGENTS.md, DESIGN.md, CONTENT.md, ALUR_STRUKTUR_TEKNOLOGI.md, ARSITEKTUR_AI_KAMERA.md, data JSON, sumber data, daftar foto assets/images, dan anti-slop/SKILL.md. Laporkan isi paket, data yang tersedia, foto yang tersedia atau hilang, teknologi yang akan dipakai, struktur file hasil coding, dan rencana bertahap. Berhenti setelah laporan.
```

## Tahap 2 — Fondasi desain dan beranda

```text
Tahap 2 PadiSehat. Selesaikan tahap sebelumnya yang belum tuntas dulu. Buat fondasi website dan beranda mengikuti DESIGN.md dan CONTENT.md, memakai skill anti-slop mode during. Header, judul Padi sakit? Periksa dulu, rawat dengan tepat, tombol besar Foto Padi, Pilih dari Galeri, Periksa Manual Tanpa Foto, foto hero sawah, cara kerja, gejala sering terlihat, jadwal, bagan warna daun, catatan, sumber data, dan peringatan kemungkinan diagnosis. Teks minimal 18px, tombol utama minimal 56px, mobile rapi. Ambil screenshot desktop dan mobile, laporkan file yang dibuat. Berhenti setelah laporan.
```

## Tahap 3 — Kamera, galeri, dan pratinjau foto

```text
Tahap 3 PadiSehat. Selesaikan tahap sebelumnya yang belum tuntas dulu. Buat fitur kamera HP, pilih foto galeri, pratinjau besar, foto ulang, gunakan foto ini, panduan foto yang baik, kompres foto sebelum unggah, hapus metadata lokasi bila memungkinkan, dan keadaan gagal kamera ditolak atau file bukan gambar. Foto belum dikirim ke AI pada tahap ini. Uji di tampilan mobile, ambil screenshot, laporkan hasilnya. Berhenti setelah laporan.
```

## Tahap 4 — Pemeriksaan gejala dan periksa manual

```text
Tahap 4 PadiSehat. Selesaikan tahap sebelumnya yang belum tuntas dulu. Buat pemeriksaan bertahap satu pertanyaan per layar: umur padi, bagian terserang, gejala berfoto, penyebaran, kondisi air, pupuk terakhir, obat terakhir. Buat periksa manual tanpa foto memakai skor kecocokan dari data/data-penyakit-hama.json dan data/data-gejala.json. Hasil berupa kemungkinan terurut, keyakinan tinggi sedang rendah, gejala cocok, gejala belum cocok, langkah hari ini, perawatan, pencegahan, tanda bahaya, dan sumber. Jangan mengarang dosis. Uji tiga contoh gejala, ambil screenshot hasil, laporkan. Berhenti setelah laporan.
```

## Tahap 5 — Backend AI vision

```text
Tahap 5 PadiSehat. Selesaikan tahap sebelumnya yang belum tuntas dulu. Buat backend Vercel Function /api/diagnosis mengikuti ARSITEKTUR_AI_KAMERA.md. Kunci API hanya dari environment variable, validasi gambar dan ukuran, batas permintaan, batas waktu, prompt sistem anti karang dosis, skema JSON hasil AI, validasi JSON, dan pesan gagal ramah. Frontend mengirim foto terkompres dan jawaban gejala ke backend, lalu mencocokkan idData AI dengan basis data resmi. Bila kunci API belum tersedia, buat mode contoh yang jelas berlabel data contoh dan jangan mengklaim AI asli sudah bekerja. Uji keadaan tanpa kunci, JSON tidak valid, foto buram, dan bukan padi. Laporkan file dan cara mengisi environment variable tanpa menulis kunci asli. Berhenti setelah laporan.
```

## Tahap 6 — Panduan, jadwal, dan bagan warna daun

```text
Tahap 6 PadiSehat. Selesaikan tahap sebelumnya yang belum tuntas dulu. Buat panduan penyakit, hama, dan kekurangan hara dari data JSON dengan filter, pencarian, foto contoh, detail gejala khas, gejala pembeda, pengendalian budaya, hayati, kimia pilihan terakhir, pencegahan, tanda bahaya, dan sumber. Buat jadwal perawatan dari tanggal tanam dan bagan warna daun dengan peringatan warna layar adalah perkiraan awal. Ambil screenshot desktop dan mobile, laporkan. Berhenti setelah laporan.
```

## Tahap 7 — Catatan sawah, pesan penyuluh, dan offline

```text
Tahap 7 PadiSehat. Selesaikan tahap sebelumnya yang belum tuntas dulu. Buat catatan sawah localStorage, simpan hasil pemeriksaan, ekspor dan hapus catatan, susun pesan WhatsApp untuk penyuluh yang dikirim sendiri oleh petani, hapus foto, dan panduan dasar serta periksa manual yang tetap bisa dipakai saat sinyal lemah. Diagnosis AI saat offline harus menjelaskan butuh internet dan menyimpan draf pemeriksaan. Uji offline dan catatan kosong, ambil screenshot, laporkan. Berhenti setelah laporan.
```

## Tahap 8 — Pemeriksaan akhir

```text
Tahap 8 pemeriksaan akhir PadiSehat. Selesaikan tahap sebelumnya yang belum tuntas dulu. Uji beranda, kamera, galeri, pratinjau, periksa manual, diagnosis foto atau mode contoh berlabel, hasil, panduan, jadwal, bagan warna daun, catatan, pesan penyuluh, offline, dan semua keadaan gagal. Periksa tidak ada kunci API di frontend, tidak ada dosis karangan, tidak ada diagnosis pasti, setiap tuntunan punya sumber, teks terbaca di mobile, dan tidak ada gulir horizontal. Ambil screenshot akhir desktop dan mobile. Laporkan Delivery Gate anti-slop, file yang dibuat, hasil pengujian, dan keterbatasan tersisa. Jangan deploy tanpa izin saya.
```
