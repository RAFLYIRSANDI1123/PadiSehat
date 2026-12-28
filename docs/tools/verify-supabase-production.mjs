// Bukti nyata: data production harus dari Supabase, bukan fallback JSON lokal.
// Membandingkan kartu yang terender dengan isi tabel Supabase langsung.
import { chromium } from 'playwright';
import { loadEnvLocal } from './load-env.mjs';

loadEnvLocal();
const BASE = process.env.AUDIT_BASE || 'http://localhost:8123';
const url = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const anon = process.env.SUPABASE_ANON_KEY || '';

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(BASE + '/panduan.html', { waitUntil: 'networkidle' });
await page.waitForFunction(() => document.querySelectorAll('.p-card').length > 0, { timeout: 10000 });

// 1. Kartu ter-render di halaman
const kartu = await page.$$eval('.p-card h3', els => els.map(e => e.textContent.trim()));
console.log('Kartu ter-render (' + kartu.length + '):', kartu.join(', '));

// 2. Detail panel: buka satu kondisi dan pastikan isian tidak kosong
await page.locator('.p-card').first().click();
await page.waitForSelector('.detail-panel', { timeout: 5000 });
const detail = await page.$eval('.detail-panel', el => el.textContent);
console.log('Detail panjang teks:', detail.length, ' karakter');
if (detail.length < 200) { console.log('FAIL: detail terlalu pendek, kemungkinan mapping gagal'); process.exit(1); }

// 3. Bukti sumber: cek data yang dimuat modul langsung via evaluate
const sumber = await page.evaluate(async () => {
  const c = await window.PadiSehatData.loadConditions();
  const s = await window.PadiSehatData.loadSymptoms();
  return { condSource: c.source, condCount: c.data.length, symSource: s.source, symCount: s.data.length,
           contohNama: c.data[0] && c.data[0].nama, contohGejala: c.data[0] && Array.isArray(c.data[0].gejala_khas) ? c.data[0].gejala_khas.length : -1 };
});
console.log('Conditions: sumber=' + sumber.condSource + ', jumlah=' + sumber.condCount + ', contoh nama="' + sumber.contohNama + '", gejala_khas=' + sumber.contohGejala + ' item');
console.log('Symptoms: sumber=' + sumber.symSource + ', jumlah=' + sumber.symCount);

// 4. Bandingkan dengan Supabase langsung
let sbOk = false;
if (url && anon) {
  const r = await fetch(url + '/rest/v1/conditions?select=id,name', { headers: { apikey: anon, Authorization: 'Bearer ' + anon } });
  const rows = await r.json();
  const sbNames = rows.map(x => x.name);
  const cocok = sbNames.every(n => kartu.includes(n)) && sumber.condSource === 'supabase' && sbNames.length === sumber.condCount;
  console.log('Supabase langsung: ' + rows.length + ' kondisi. Semua nama sama dengan kartu ter-render: ' + (sbNames.every(n => kartu.includes(n)) ? 'YA' : 'TIDAK'));
  sbOk = cocok;
} else {
  console.log('SUPABASE_URL/ANON_KEY tidak tersedia untuk pembanding.');
}

await browser.close();
const lulus = sumber.condSource === 'supabase' && sumber.symSource === 'supabase' && sumber.condCount === 13 && sbOk;
console.log(lulus ? 'LULUS: production memakai data Supabase nyata (bukan fallback JSON).' : 'GAGAL: data production bukan dari Supabase / mapping bermasalah.');
process.exit(lulus ? 0 : 1);
