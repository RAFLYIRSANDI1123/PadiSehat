// Cek Data API Supabase: tabel yang boleh dibaca publik vs yang harus tertutup.
// Tidak menampilkan nilai kunci apa pun.
import { loadEnvLocal } from './load-env.mjs';
loadEnvLocal();

const url = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const anon = process.env.SUPABASE_ANON_KEY || '';
if (!url || !anon) { console.log('SUPABASE_URL/ANON_KEY belum ada di .env.local'); process.exit(1); }

async function get(table) {
  const r = await fetch(url + '/rest/v1/' + table + '?select=*&limit=100', {
    headers: { apikey: anon, Authorization: 'Bearer ' + anon }
  });
  let body = null;
  try { body = await r.json(); } catch { body = null; }
  return { status: r.status, count: Array.isArray(body) ? body.length : null, body };
}

const publik = ['conditions', 'symptoms', 'rice_phases'];
const tertutup = ['diagnosis_requests', 'diagnosis_results', 'field_notes'];

let allOk = true;
for (const t of publik) {
  const { status, count } = await get(t);
  const ok = status === 200 && count !== null;
  if (!ok) allOk = false;
  console.log((ok ? 'OK  ' : 'FAIL') + ' tabel publik "' + t + '": HTTP ' + status + (count !== null ? ', ' + count + ' baris' : ''));
}
for (const t of tertutup) {
  const { status } = await get(t);
  // Tertutup = 401/403/404 atau error lain (bukan 200 dengan data)
  const tertutupOk = status !== 200;
  if (!tertutupOk) allOk = false;
  console.log((tertutupOk ? 'OK  ' : 'FAIL') + ' tabel privat "' + t + '": HTTP ' + status + (tertutupOk ? ' (tertutup dari browser)' : ' (TERBUKA PUBLIK!)'));
}

// Bucket diagnosis-photos harus privat: URL publik tanpa kunci harus ditolak.
const pu = await fetch(url + '/storage/v1/object/public/diagnosis-photos/probe.jpg');
const bucketOk = pu.status !== 200;
if (!bucketOk) allOk = false;
console.log((bucketOk ? 'OK  ' : 'FAIL') + ' bucket "diagnosis-photos": URL publik tanpa kunci -> HTTP ' + pu.status + (bucketOk ? ' (tertutup)' : ' (TERBUKA PUBLIK!)'));

console.log(allOk ? 'HASIL: Supabase Data API sesuai aturan (3 tabel publik, sisanya tertutup).' : 'HASIL: ADA MASALAH pada akses Supabase.');
process.exit(allOk ? 0 : 1);