# STATUS PadiSehat (root — catatan OpenCode, maks 20 baris)

## Selesai
- **Logo PadiSehat**: Dipasang di header & footer semua 5 halaman (index, periksa, periksa-manual, panduan, catatan). Favicon 32x32 + apple-touch-icon 180x180 dibuat dari logo asli (1024x1024 JPEG). Logo dioptimasi ke `logo-header.jpeg` (3 KB, 200x200).
- **Struktur folder**: `api/`, `assets/`, `css/`, `data/`, `docs/`, `js/`, `lib/` rapi. HTML root: index, periksa, periksa-manual, panduan, catatan.
- **Supabase online**: conditions=13, symptoms=17, rice_phases=7 (REST API 200 OK).
- **Gemini AI**: foto padi → 200 mode "ai", idData blas-daun (tinggi). `api/diagnosis.js` + retry.
- **Kamera**: Buka Kamera → getUserMedia live preview; Pilih dari Galeri → file explorer.
- **Encoding**: mojibake diperbaiki ("0 sampai 20 hari", sumber data pakai "—").
- **Badge**: "Kelebihan hara" benar.
- **.gitignore**: melindungi `.env.local`, `node_modules/`; `.env.example` boleh commit.
- **sw.js** cache v5 (logo + favicon baru).
- **Verifikasi screenshot**: logo tampil di 10 halaman (5 desktop + 5 mobile), tidak ada 404/console error.

## Error yang masih ada
- Frontend belum baca tabel rice_phases dari Supabase (baru conditions + symptoms via data-source.js).
- Uji HP nyata (kamera HP, WhatsApp, offline) belum.
- Env Vercel production belum diisi; belum deploy (butuh izin).
- Repo Git khusus PadiSehat belum dibuat (root repo = home dir).

## Langkah berikutnya
1. Tambah baca rice_phases (7 fase) ke `js/data-source.js`.
2. Uji izin kamera ditolak + galeri + periksa manual sampai hasil.
3. Minta izin owner untuk deploy Vercel.
