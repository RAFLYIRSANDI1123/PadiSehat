# PadiSehat

Website sederhana untuk membantu petani memeriksa kondisi padi, mengenali kemungkinan hama, penyakit, atau kekurangan hara, lalu mendapat tuntunan perawatan yang bertanggung jawab.

Petani bisa memotret padi langsung dari kamera HP atau memilih foto dari galeri. Foto diperiksa AI vision melalui backend yang aman, lalu hasilnya dicocokkan dengan basis data resmi. Hasil diagnosis selalu berupa **kemungkinan dengan tingkat keyakinan**, bukan kepastian.

## Nama folder proyek

Buat folder proyek bernama:

```text
PadiSehat
```

Ekstrak ZIP paket ini langsung ke dalam folder `PadiSehat`. ZIP tidak memakai folder pembungkus, jadi isinya langsung berada di folder proyek.

## Isi paket

```text
PadiSehat/
  README.md
  AGENTS.md
  DESIGN.md
  CONTENT.md
  ALUR_STRUKTUR_TEKNOLOGI.md
  ARSITEKTUR_AI_KAMERA.md
  PROMPT_VIBE_CODING.md
  PROMPT_BERTAHAP.md
  PROMPT_STITCH.md
  anti-slop/
    SKILL.md
  data/
    data-penyakit-hama.json
    data-gejala.json
    data-fase-padi.json
    data-pupuk-bwd.json
    SUMBER_DATA.md
  assets/
    images/
      foto sawah, petani, daun sehat, dan gejala padi
      daftar persisnya ada di folder assets/images
```

Bila sebagian foto belum ada, AI coding wajib memakai placeholder berlabel jujur dan melaporkannya. Jangan mengarang foto gejala dari gambar yang tidak jelas sumbernya.

## Cara memakai paket ini untuk vibe coding

1. Ekstrak ZIP ke folder `PadiSehat`.
2. Buka folder itu di OpenCode, Antigravity, atau AI coding lain.
3. Kirim perintah pendek:

```text
Baca README.md, AGENTS.md, DESIGN.md, CONTENT.md, ALUR_STRUKTUR_TEKNOLOGI.md, dan ARSITEKTUR_AI_KAMERA.md di folder ini, lalu kerjakan PROMPT_VIBE_CODING.md sampai website PadiSehat selesai dan teruji. Gunakan skill anti-slop di folder anti-slop. Jangan deploy tanpa izin saya.
```

Bila AI coding sering putus koneksi, pakai `PROMPT_BERTAHAP.md` dan kirim satu tahap setiap kali.

## Prinsip yang tidak boleh dilanggar

- Teks besar, tombol besar, bahasa Indonesia sederhana.
- Kamera dan galeri harus berfungsi di HP.
- Kunci API AI hanya di backend Vercel Function, tidak pernah di frontend, GitHub, atau chat.
- AI vision hanya membaca gejala dari foto. Tuntunan perawatan berasal dari basis data resmi.
- Jangan mengarang diagnosis pasti, dosis obat, dosis pupuk, atau nama produk.
- Foto petani tidak disimpan tanpa izin dan bisa dihapus.
- Panduan dasar tetap bisa dibuka saat sinyal lemah.
- Hasil selalu menampilkan kemungkinan, tingkat keyakinan, alasan, tanda bahaya, dan sumber data.
- Bila keyakinan rendah atau foto buram, minta foto ulang atau sarankan menghubungi penyuluh pertanian dan petugas POPT.

## Sumber kebenaran data

Urutan sumber:

1. Kementerian Pertanian Republik Indonesia, Balai Besar Padi, dan Balai Pengujian Standar Instrumen Padi.
2. IRRI Rice Knowledge Bank.
3. Petunjuk teknis POPT dan penyuluh pertanian Indonesia.
4. Label pestisida terdaftar untuk bahan aktif dan dosis.
5. Jurnal dan buku pertanian sebagai pendukung.

Setiap data penyakit, hama, dan kekurangan hara wajib mencantumkan sumber dan tahun sumber di `data/SUMBER_DATA.md`.
