# PadiSehat

Website bantu cek kondisi padi untuk petani Indonesia. Hasil selalu berupa **kemungkinan** (bukan diagnosis pasti) dan mengacu ke data resmi.

## Jalankan lokal
```bash
node docs/tools/server.mjs
```
Buka `http://localhost:8123`. Catatan: `docs/tools/server.mjs` dan `docs/tools/load-env.mjs` adalah alat bantu pengujian lokal dan tidak dipakai di produksi Vercel.

## Environment variable (tanpa nilai)
Isi di `.env.local` (lokal) atau Vercel Project Settings. **Jangan commit nilai asli.**
```env
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
PADISEHAT_AI_API_KEY=
PADISEHAT_AI_PROVIDER=gemini
PADISEHAT_AI_MODEL=gemini-3-flash-preview
```

## Struktur folder
- `api/` — Vercel Function (`/api/diagnosis`, `/api/public-config`)
- `assets/images/`, `assets/panduan/` — gambar
- `css/`, `js/`, `data/`, `lib/` — kode & data
- `docs/` — dokumen kerja, referensi desain, screenshot, alat lokal (`docs/tools/`)
- HTML utama di root: `index.html`, `periksa.html`, `periksa-manual.html`, `panduan.html`, `catatan.html`

## Catatan keamanan
- `.env` / `.env.local` jangan di-commit. Service role & kunci AI hanya di backend.
- Tanpa kunci AI, aplikasi berjalan pada mode contoh berlabel (bukan AI vision).
