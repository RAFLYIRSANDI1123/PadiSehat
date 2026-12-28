# STATUS PadiSehat

## LIVE (teruji)
- GitHub: https://github.com/RAFLYIRSANDI1123/PadiSehat (branch main, commit 4029544).
- Vercel: https://padisehat.vercel.app (project rafli-irsandi/padisehat, Hobby, terhubung ke GitHub; push main = deploy otomatis).
- Env Vercel terpasang (production/preview/development): SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, PADISEHAT_AI_API_KEY. Nilai tidak pernah ditampilkan/di-commit; .env.local + node_modules diabaikan git.
- Supabase: conditions 13, symptoms 17, rice_phases 7 baca publik; diagnosis_requests/diagnosis_results/field_notes tertutup (401); bucket diagnosis-photos privat. Production terbukti memakai Supabase, bukan fallback JSON.
- Audit fitur production (Playwright, docs/tools/test-audit-fitur.mjs): 5 halaman, API diagnosis mode=ai (bukan contoh), alur galeri→hasil AI→simpan catatan, wizard 7 langkah, panduan filter/cari/detail, jadwal+BWD+ekspor, service worker, mobile 390px tanpa overflow, 0 error konsol/jaringan. Screenshot: docs/screenshot/audit/.
- Perbaikan terakhir: pemetaan skema Supabase→skema aplikasi di js/data-source.js (kolom name/category/phases/characteristic_symptoms/example_photo dll.), cache SW padisehat-v13.

## Sisa pekerjaan (minor)
- Uji kamera nyata (getUserMedia) belum dilakukan di perangkat berkamera; kode sudah punya fallback izin ditolak.
- Deploy ulang manual tidak diperlukan lagi; GitHub↔Vercel aktif.
