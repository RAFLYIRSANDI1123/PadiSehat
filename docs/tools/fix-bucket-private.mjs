// Jadikan bucket diagnosis-photos privat (pakai service role key, nilai tidak ditampilkan).
import { loadEnvLocal } from './load-env.mjs';
loadEnvLocal();

const url = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const service = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
if (!url || !service) { console.log('SUPABASE_URL/SERVICE_ROLE_KEY belum ada di .env.local'); process.exit(1); }

const r = await fetch(url + '/storage/v1/bucket/diagnosis-photos', {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json', apikey: service, Authorization: 'Bearer ' + service },
  body: JSON.stringify({ id: 'diagnosis-photos', name: 'diagnosis-photos', public: false })
});
console.log('Upsert bucket (public:false): HTTP ' + r.status);

// Verifikasi dengan anon key: akses publik harus ditolak
const anon = process.env.SUPABASE_ANON_KEY || '';
const v = await fetch(url + '/storage/v1/object/list/diagnosis-photos', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', apikey: anon, Authorization: 'Bearer ' + anon },
  body: JSON.stringify({ prefix: '', limit: 10 })
});
console.log('Verifikasi anon list bucket: HTTP ' + v.status + (v.status !== 200 ? ' (tertutup)' : ' (masih terbuka!)'));
process.exit(v.status !== 200 ? 0 : 1);