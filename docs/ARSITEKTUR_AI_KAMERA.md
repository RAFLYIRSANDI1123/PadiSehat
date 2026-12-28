# ARSITEKTUR_AI_KAMERA.md — AI Diagnosis PadiSehat

## Prinsip utama

AI vision membaca gejala dari foto. Basis data resmi menentukan tuntunan perawatan. AI tidak bebas mengarang diagnosis pasti, obat, atau dosis.

Website publik tidak menyambung langsung ke Muse di chat. Website menyambung ke model AI vision melalui API dari backend.

## Arsitektur

```text
HP petani
  kamera / galeri
  pratinjau dan kompres foto
  jawaban gejala
        |
        v
Frontend PadiSehat
  validasi awal
  kirim ke /api/diagnosis
        |
        v
Backend Vercel Function
  kunci API dari environment variable
  validasi file dan batas permintaan
  prompt diagnosis terstruktur
  panggil AI vision
  validasi JSON hasil
        |
        v
Frontend mencocokkan dengan data resmi JSON
        |
        v
Hasil kemungkinan + keyakinan + tuntunan + sumber
```

## Kamera dan galeri

Gunakan input file yang ramah HP:

```html
<input type="file" accept="image/*" capture="environment">
<input type="file" accept="image/*">
```

Input pertama mengarah ke kamera belakang. Input kedua membuka galeri. Label tombol harus jelas: Foto Padi dan Pilih dari Galeri.

Setelah foto dipilih:

1. Tampilkan pratinjau besar.
2. Tanyakan apakah bagian sakit terlihat jelas.
3. Sediakan tombol Foto Ulang dan Gunakan Foto Ini.
4. Kompres sisi terpanjang foto secukupnya agar hemat kuota, tetapi gejala daun tetap terlihat.
5. Hapus metadata lokasi bila memungkinkan.
6. Jangan menyimpan foto permanen tanpa izin.

Panduan foto untuk petani:

- Dekatkan kamera ke daun, batang, atau malai yang sakit.
- Ambil foto saat cahaya cukup, jangan melawan matahari.
- Sertakan bagian sehat sebagai pembanding.
- Ambil satu foto dekat gejala dan, bila bisa, satu foto rumpun dari agak jauh.
- Jangan memakai filter atau mempercantik foto.

## Backend Vercel Function

Endpoint:

```text
POST /api/diagnosis
```

Isi permintaan dari frontend:

```json
{
  "fotoBase64": "...",
  "mimeType": "image/jpeg",
  "umurPadi": "anakan-aktif",
  "bagianTerserang": "daun",
  "gejalaDipilih": ["bercak-belah-ketupat", "daun-mengering"],
  "penyebaran": "beberapa-rumpun",
  "kondisiAir": "tergenang",
  "pupukTerakhir": "urea-7-hari-lalu",
  "obatTerakhir": "belum"
}
```

Backend wajib:

- Membaca kunci API hanya dari environment variable.
- Menolak file bukan gambar dan file terlalu besar.
- Membatasi jumlah permintaan per alamat IP dan per waktu.
- Tidak mencatat foto atau kunci API ke log.
- Memberi batas waktu permintaan AI.
- Memvalidasi JSON hasil AI sebelum dikirim ke frontend.
- Mengembalikan pesan gagal yang ramah bila AI tidak tersedia.

## Prompt sistem untuk AI vision

Gunakan aturan berikut sebagai dasar prompt backend:

```text
Kamu adalah asisten pengamat gejala padi. Tugasmu hanya melaporkan gejala yang terlihat dari foto dan kemungkinan masalah yang perlu dicocokkan dengan basis data resmi.

Aturan:
1. Jangan memberi diagnosis pasti.
2. Jangan merekomendasikan nama produk, bahan aktif, atau dosis obat dan pupuk.
3. Bedakan gejala yang terlihat, gejala yang tidak terlihat, dan hal yang tidak bisa dipastikan dari foto.
4. Bila foto buram, gelap, bukan padi, atau gejala tidak jelas, katakan kualitas foto rendah dan minta foto ulang.
5. Pertimbangkan umur padi, bagian terserang, dan gejala pilihan petani, tetapi jangan menganggap jawaban petani selalu benar.
6. Kembalikan hanya JSON valid sesuai skema.
7. Bahasa penjelasan bahasa Indonesia sederhana.
```

## Skema JSON hasil AI

```json
{
  "kualitasFoto": "baik",
  "terlihatPadi": true,
  "gejalaTerlihat": [
    {
      "kode": "bercak-belah-ketupat",
      "penjelasan": "Bercak berbentuk belah ketupat dengan tengah keputihan terlihat pada daun."
    }
  ],
  "gejalaTidakTerlihat": ["leher-malai-menghitam"],
  "belumBisaDipastikan": ["Penyebab bercak belum bisa dipastikan hanya dari satu foto daun."],
  "kemungkinanAwal": [
    {
      "idData": "blas-daun",
      "alasan": "Bentuk bercak sesuai gejala khas blas daun.",
      "keyakinan": "sedang"
    }
  ],
  "perluFotoTambahan": ["Foto leher malai", "Foto rumpun dari jarak sedang"],
  "peringatan": "Hasil ini kemungkinan awal dan perlu dicocokkan dengan data resmi serta kondisi sawah."
}
```

Frontend hanya menerima `idData` yang ada di basis data resmi. Bila AI mengembalikan id yang tidak dikenal, abaikan id itu dan tampilkan gejala terlihat saja.

## Pencocokan dengan basis data resmi

Setelah hasil AI diterima, frontend atau backend:

1. Mengambil entri resmi berdasarkan `idData`.
2. Membandingkan gejala AI, jawaban petani, umur padi, dan bagian terserang.
3. Mengurutkan kemungkinan.
4. Menentukan keyakinan tinggi, sedang, atau rendah.
5. Menampilkan tuntunan hanya dari entri resmi.
6. Menampilkan sumber data.

AI tidak menulis tuntunan perawatan bebas. Tuntunan berasal dari data JSON resmi.

## Pilihan teknologi AI

### Versi pertama

API AI vision melalui backend Vercel Function. Cepat dibuat, cocok untuk vibe coding, biaya mengikuti pemakaian.

### Pengembangan berikutnya

Model klasifikasi khusus penyakit padi yang dilatih dari foto berlabel ahli. Syaratnya:

- Dataset foto diverifikasi penyuluh, POPT, atau ahli penyakit tanaman.
- Data latih dan data uji dipisahkan.
- Diuji pada foto sawah nyata, varietas berbeda, umur berbeda, dan cahaya berbeda.
- Akurasi per penyakit dilaporkan, bukan hanya akurasi total.
- Hasil tetap kemungkinan dengan keyakinan.

### Jangka panjang

Gabungan model khusus, AI vision penjelas, dan basis data resmi.

## Privasi dan biaya

- Jelaskan kepada petani bahwa foto dikirim untuk pemeriksaan AI.
- Minta izin terpisah bila foto akan disimpan untuk penelitian atau perbaikan model.
- Sediakan hapus foto dan hapus catatan.
- Kompres foto dan batasi ukuran unggahan untuk menghemat kuota petani dan biaya API.
- Tampilkan perkiraan bahwa diagnosis foto membutuhkan internet.
- Sediakan periksa manual gratis tanpa AI.

## Keadaan gagal

- Foto buram: minta foto ulang dengan contoh foto baik.
- Bukan padi: jelaskan foto belum terlihat sebagai padi.
- AI gagal: tawarkan periksa manual.
- Keyakinan rendah: tampilkan beberapa kemungkinan dan sarankan penyuluh.
- Offline: simpan draf pemeriksaan dan lanjutkan saat online.

## Pengujian wajib

- Foto daun sehat.
- Foto gejala blas, hawar daun bakteri, bercak cokelat, wereng, dan kekurangan nitrogen dari contoh berlabel.
- Foto buram, gelap, bukan padi, dan foto sawah jauh.
- Kamera ditolak izinnya.
- Galeri memilih file bukan gambar.
- Backend tanpa kunci API.
- Hasil AI JSON tidak valid.
- Internet putus di tengah pemeriksaan.
