# ALUR_STRUKTUR_TEKNOLOGI.md — PadiSehat

## Tujuan

Website satu halaman responsif untuk petani memeriksa kondisi padi dari foto kamera atau galeri, menjawab gejala, menerima kemungkinan masalah dan tuntunan perawatan dari basis data resmi, membuka panduan, melihat jadwal, dan menyimpan catatan sawah.

## Teknologi yang disarankan

Versi pertama yang gampang di-vibe coding:

- HTML5, CSS3, JavaScript vanilla ES6+ atau React ringan bila AI coding lebih stabil.
- Data JSON lokal untuk penyakit, hama, kekurangan hara, gejala, dan jadwal.
- localStorage untuk catatan sawah dan hasil pemeriksaan yang disimpan petani.
- Vercel untuk hosting frontend dan backend function.
- Backend Vercel Function `/api/diagnosis` untuk memanggil AI vision.
- Environment variable untuk kunci API AI.
- Service worker sederhana untuk panduan dasar offline.

Jangan memakai database, login, atau pembayaran pada versi pertama.

## Struktur folder hasil coding

```text
PadiSehat/
  index.html
  css/
    style.css
  js/
    app.js
    kamera.js
    diagnosis.js
    panduan.js
    catatan.js
    offline.js
  api/
    diagnosis.js
  data/
    data-penyakit-hama.json
    data-gejala.json
    data-fase-padi.json
    SUMBER_DATA.md
  assets/
    images/
    icons/
  README.md
  AGENTS.md
  DESIGN.md
  CONTENT.md
  ALUR_STRUKTUR_TEKNOLOGI.md
  ARSITEKTUR_AI_KAMERA.md
  anti-slop/
    SKILL.md
```

Bila memakai React, struktur komponen boleh menyesuaikan, tetapi batas frontend, backend API, data, dan aset harus tetap jelas.

## Alur pengguna

### Alur foto

1. Petani menekan Foto Padi atau Pilih dari Galeri.
2. Website menampilkan pratinjau dan panduan kualitas foto.
3. Petani memilih umur padi dan bagian yang bermasalah.
4. Petani memilih gejala dan kondisi sawah.
5. Website mengompres foto dan mengirimnya ke `/api/diagnosis`.
6. Backend memanggil AI vision dan menerima JSON terstruktur.
7. Frontend mencocokkan gejala AI dan jawaban petani dengan basis data resmi.
8. Website menampilkan kemungkinan terurut, keyakinan, alasan, tuntunan, tanda bahaya, dan sumber.
9. Petani bisa menyimpan hasil, menyusun pesan penyuluh, atau memeriksa lagi.

### Alur manual

1. Petani memilih Periksa Manual Tanpa Foto.
2. Menjawab umur, bagian tanaman, gejala, penyebaran, air, pupuk, dan obat terakhir.
3. Sistem pakar lokal memberi skor kecocokan terhadap basis data.
4. Hasil ditampilkan dengan keyakinan dan alasan yang sama jujurnya.

### Alur offline

1. Panduan, foto contoh, jadwal, dan catatan tetap terbuka.
2. Periksa manual tetap berjalan dari data lokal.
3. Diagnosis foto ditunda dan foto bisa disimpan untuk diperiksa saat online.
4. Website menjelaskan keadaan offline dengan bahasa sederhana.

## Skema data penyakit dan hama

Setiap entri di `data/data-penyakit-hama.json` memakai bentuk:

```json
{
  "id": "blas-daun",
  "nama": "Blas daun",
  "namaIlmiah": "Pyricularia oryzae",
  "kategori": "penyakit",
  "penyebab": "Jamur",
  "faseTanaman": ["vegetatif", "generatif"],
  "bagianTerserang": ["daun", "leher-malai", "buku-batang"],
  "gejalaKhas": [],
  "gejalaPembeda": [],
  "kondisiPendukung": [],
  "fotoContoh": "assets/images/gejala-blas-daun.jpg",
  "langkahHariIni": [],
  "pengendalianBudaya": [],
  "pengendalianHayati": [],
  "pengendalianKimia": {
    "catatan": "Pilihan terakhir. Ikuti label pestisida terdaftar dan anjuran penyuluh setempat.",
    "bahanAktifDariSumber": []
  },
  "pencegahan": [],
  "tandaBahaya": [],
  "sumber": [
    {
      "lembaga": "Kementerian Pertanian Republik Indonesia",
      "judul": "",
      "tahun": "",
      "url": ""
    }
  ]
}
```

Tidak ada entri yang boleh terbit tanpa sumber. Dosis hanya boleh masuk bila sumber resmi atau label terdaftar menyebutkannya secara eksplisit dan konteksnya dicatat.

## Logika skor manual

Skor hanya alat bantu mengurutkan kemungkinan, bukan bukti diagnosis.

- Gejala khas cocok: bobot besar.
- Gejala pembeda cocok: bobot besar.
- Fase tanaman cocok: bobot sedang.
- Bagian terserang cocok: bobot sedang.
- Kondisi pendukung cocok: bobot kecil.
- Gejala yang bertentangan: mengurangi skor dan ditampilkan sebagai belum cocok.

Keyakinan:

- Tinggi: beberapa gejala khas dan pembeda cocok, tidak ada pertentangan besar.
- Sedang: gejala utama cocok, tetapi data foto atau jawaban belum lengkap.
- Rendah: gejala umum saja, banyak kemungkinan mirip, atau foto tidak jelas.

Jangan menampilkan persen keyakinan palsu.

## Keadaan yang wajib ditangani

- Kamera ditolak izinnya.
- Foto terlalu besar, buram, gelap, atau bukan tanaman padi.
- Galeri kosong atau file bukan gambar.
- Internet putus saat diagnosis.
- API AI gagal, lambat, atau mengembalikan JSON tidak valid.
- Hasil keyakinan rendah.
- Data panduan belum tersedia.
- Catatan sawah kosong.
- Layar HP kecil dan teks diperbesar.

## Kriteria selesai

- Beranda, periksa foto, periksa manual, hasil, panduan, jadwal, bagan warna daun, dan catatan berfungsi.
- Kamera dan galeri teruji di HP atau emulator mobile.
- Backend diagnosis tidak membocorkan kunci API.
- Hasil contoh menampilkan kemungkinan, keyakinan, alasan, tuntunan, tanda bahaya, dan sumber.
- Panduan dasar bisa dibuka offline setelah kunjungan pertama.
- Screenshot desktop dan mobile diperiksa.
- Delivery Gate anti-slop dilaporkan.
- Tidak deploy tanpa izin pemilik proyek.
