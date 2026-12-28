// Diagnosis bucket: cek status publik lewat service key dan anon key.
import { loadEnvLocal } from './load-env.mjs';
loadEnvLocal();
const url = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const service = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const anon = process.env.SUPABASE_ANON_KEY || '';

const g = await fetch(url + '/storage/v1/bucket/diagnosis-photos', {
  headers: { apikey: service, Authorization: 'Bearer ' + service }
});
const gj = await g.json().catch(() => null);
console.log('GET bucket (service):', g.status, gj ? JSON.stringify({ id: gj.id ?? gj.name, public: gj.public }) : '');

const a = await fetch(url + '/storage/v1/object/list/diagnosis-photos', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', apikey: anon, Authorization: 'Bearer ' + anon },
  body: JSON.stringify({ prefix: '', limit: 5 })
});
const at = await a.text();
console.log('POST list (anon):', a.status, at.slice(0, 200));

const u = url + '/storage/v1/object/public/diagnosis-photos/test.jpg';
const p = await fetch(u);
console.log('GET public URL (tanpa kunci):', p.status);
