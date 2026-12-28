# AGENTS.md — Aturan AI Coding PadiSehat

Baca file ini sebelum mengubah kode apa pun.

## Tujuan proyek

PadiSehat adalah website untuk petani memeriksa kondisi padi dari foto kamera atau galeri, menjawab pertanyaan gejala singkat, lalu menerima kemungkinan masalah dan tuntunan perawatan dari basis data resmi.

Pengguna utama adalah petani Indonesia yang memakai HP, mungkin di sawah, dengan cahaya terang, tangan kotor, sinyal tidak selalu bagus, dan tidak semuanya terbiasa dengan teknologi.

## Aturan pengalaman pengguna

- Bahasa antarmuka seluruhnya bahasa Indonesia sederhana.
- Ukuran teks isi minimal 18px, judul besar dan tegas.
- Tombol utama tinggi minimal 56px, target sentuh minimal 48px.
- Satu layar satu keputusan utama. Jangan menumpuk banyak pilihan kecil.
- Setiap langkah pemeriksaan memakai foto contoh, ikon jelas, dan label teks.
- Kontras tinggi agar terbaca di bawah matahari.
- Tidak ada teks Inggris, lorem ipsum, rating palsu, testimoni palsu, atau statistik karangan.
- Tidak ada emoji sebagai ikon. Gunakan satu keluarga ikon garis profesional.

## Aturan data dan diagnosis

- Basis data resmi adalah sumber kebenaran. AI vision bukan sumber kebenaran.
- AI vision hanya boleh melaporkan gejala yang terlihat dari foto dan kemungkinan yang perlu dicocokkan.
- Hasil diagnosis selalu berupa kemungkinan terurut dengan tingkat keyakinan tinggi, sedang, atau rendah.
- Tampilkan alasan gejala yang cocok, gejala yang belum cocok, dan hal yang belum bisa dipastikan dari foto.
- Jangan pernah menulis diagnosis pasti dari satu foto.
- Jangan mengarang dosis obat, dosis pupuk, bahan aktif, nama produk, atau ambang pengendalian.
- Rekomendasi kimia adalah pilihan terakhir sesuai Pengendalian Hama Terpadu. Wajib disertai peringatan membaca label, memakai alat pelindung diri, dan mengikuti anjuran penyuluh setempat.
- Bila data tidak ada di basis data resmi paket ini, tulis belum tersedia dan sarankan menghubungi penyuluh. Jangan mengisi kekosongan dengan karangan.
- Setiap rekomendasi menampilkan sumber data.

## Aturan AI dan keamanan

- Kunci API AI hanya disimpan sebagai environment variable di Vercel.
- Frontend tidak pernah memanggil API AI secara langsung.
- Frontend mengirim foto dan jawaban gejala ke backend `/api/diagnosis`.
- Backend memvalidasi ukuran dan jenis file, membatasi jumlah permintaan, lalu memanggil AI vision.
- Hasil AI wajib berbentuk JSON terstruktur sesuai skema di `ARSITEKTUR_AI_KAMERA.md`. Bila JSON tidak valid, tampilkan pesan gagal yang ramah dan pilihan periksa manual.
- Jangan mencatat kunci API, foto petani, atau data pribadi ke log.
- Foto petani tidak disimpan permanen tanpa izin eksplisit. Sediakan tombol hapus foto.
- Hapus metadata lokasi dari foto sebelum dikirim bila memungkinkan.

## Aturan kamera dan galeri

- Tombol Foto Padi membuka kamera HP.
- Tombol Pilih dari Galeri membuka pemilih foto.
- Tampilkan pratinjau foto sebelum dikirim.
- Beri panduan foto: dekat ke bagian sakit, cahaya cukup, tidak buram, sertakan bagian sehat sebagai pembanding.
- Kompres foto di browser sebelum unggah agar hemat kuota, tanpa membuat gejala hilang.
- Bila kamera ditolak izinnya, jelaskan cara mengizinkan dan tetap sediakan galeri serta periksa manual.

## Aturan offline

- Panduan gejala, foto contoh, checklist perawatan, dan catatan sawah dasar harus tetap bisa dibuka saat sinyal lemah.
- Diagnosis AI membutuhkan internet. Bila offline, tampilkan periksa manual berbasis gejala dan simpan foto untuk diperiksa saat online.
- Catatan sawah tersimpan di localStorage.

## Aturan desain

- Baca dan ikuti `DESIGN.md`.
- Gunakan skill anti-slop di `anti-slop/SKILL.md` mode during selama mendesain.
- Sumber skill: https://github.com/miqdadbadjuber/anti-slop
- Laporkan Delivery Gate anti-slop di akhir.
- Tanpa gradasi ungu biru, glassmorphism berlebihan, bento generik, badge kapsul berlebihan, kartu identik membosankan, dan animasi yang mengganggu petani.

## Aturan pengerjaan

- Kerjakan bertahap kecil. Selesaikan tahap sebelumnya yang belum tuntas sebelum tahap baru.
- Jangan deploy tanpa izin pemilik proyek.
- Jangan menghapus data, foto, atau dokumen paket tanpa izin.
- Setelah mengubah tampilan, ambil screenshot desktop dan mobile.
- Uji kamera, galeri, pratinjau foto, periksa manual, hasil diagnosis contoh, keadaan offline, dan catatan sawah.
- Laporkan file yang diubah, hasil pengujian, dan keterbatasan yang tersisa dengan jujur.
