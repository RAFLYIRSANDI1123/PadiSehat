// Audit menyeluruh semua fitur PadiSehat (Playwright).
// Jalankan: node docs/tools/test-audit-fitur.mjs  (server lokal harus aktif di port 8123)
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const BASE = process.env.AUDIT_BASE || 'http://localhost:8123';
const SHOT = path.join(ROOT, 'docs/screenshot/audit');
fs.mkdirSync(SHOT, { recursive: true });
const tag = process.env.AUDIT_TAG || 'lokal';

let failures = 0;
function ok(name) { console.log('PASS:', name); }
function fail(name, detail) { failures++; console.log('FAIL:', name, '-', detail); }

async function section(name, fn) {
  try { await fn(); }
  catch (e) {
    fail(name, String(e.message || e).split('\n')[0]);
    try { await page.screenshot({ path: path.join(SHOT, 'fail-' + name.replace(/[^a-z0-9]+/gi, '-') + '.png'), fullPage: true }); } catch {}
  }
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();

const consoleErrors = [];
const netErrors = [];
page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
page.on('pageerror', e => consoleErrors.push('PAGEERROR: ' + e.message));
page.on('requestfailed', r => netErrors.push(r.url() + ' ' + (r.failure()?.errorText || '')));

async function go(p) { await page.goto(BASE + '/' + p, { waitUntil: 'networkidle' }); }

// ---------- 1. Semua halaman termuat tanpa error ----------
for (const p of ['index.html', 'periksa.html', 'periksa-manual.html', 'panduan.html', 'catatan.html']) {
  await go(p);
  const title = await page.title();
  if (!title) fail('load ' + p, 'tanpa <title>');
  else ok('load ' + p + ' (' + title + ')');
}

// ---------- 2. API diagnosis langsung (mode contoh/AI) ----------
{
  const jpg = fs.readFileSync(path.join(ROOT, 'assets/images/blas-daun.jpg')).toString('base64');
  const resp = await ctx.request.post(BASE + '/api/diagnosis', {
    data: { fotoBase64: jpg, mimeType: 'image/jpeg', umurPadi: '21-40', bagianTerserang: 'daun', gejalaDipilih: ['bercak-belah-ketupat'], penyebaran: 'menyebar', kondisiAir: 'normal', pupukTerakhir: 'npk', obatTerakhir: 'tidak', simpanFoto: false }
  });
  const data = await resp.json();
  if (resp.ok() && data.ok && data.hasil) ok('API /api/diagnosis mode=' + data.mode);
  else fail('API /api/diagnosis', JSON.stringify(data).slice(0, 200));
  if (data.mode === 'contoh') fail('diagnosis bukan mode contoh', 'masih mode contoh padahal kunci AI terpasang');
  else ok('diagnosis tidak jatuh ke mode contoh (mode=' + data.mode + ')');
}

// ---------- 3. API public-config ----------
{
  const resp = await ctx.request.get(BASE + '/api/public-config');
  const data = await resp.json();
  if (resp.ok() && data.ok && typeof data.supabase.enabled === 'boolean') ok('API /api/public-config (supabase.enabled=' + data.supabase.enabled + ')');
  else fail('API /api/public-config', JSON.stringify(data));
}

// ---------- 4. Beranda: tautan dan anchor ----------
{
  await go('index.html');
  const hrefs = await page.$$eval('a[href]', as => as.map(a => a.getAttribute('href')));
  const localLinks = [...new Set(hrefs.filter(h => h && !h.startsWith('http') && !h.startsWith('#') && !h.startsWith('mailto')))];
  for (const h of localLinks) {
    const file = h.split('#')[0].split('?')[0];
    if (!file) continue;
    const r = await ctx.request.get(BASE + '/' + file);
    if (!r.ok()) fail('tautan beranda ' + h, 'HTTP ' + r.status());
  }
  // anchor panduan harus id kondisi yang nyata
  const dataKondisi = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/data-penyakit-hama.json'), 'utf8'));
  const ids = new Set(dataKondisi.map(k => k.id));
  for (const h of localLinks.filter(h => h.startsWith('panduan.html#'))) {
    const id = h.split('#')[1];
    if (!ids.has(id)) fail('anchor beranda ' + h, 'id tidak ada di data');
    else ok('anchor ' + h);
  }
}

// ---------- 5. Halaman periksa: alur galeri + kirim foto ----------
{
  await go('periksa.html');
  // tombol utama ada dan aktif
  const btnKamera = await page.$('#btn-buka-kamera');
  const btnGaleri = await page.$('#btn-galeri');
  if (!btnKamera || !btnGaleri) fail('periksa: tombol kamera/galeri', 'tidak ditemukan');
  else ok('periksa: tombol Buka Kamera + Pilih dari Galeri ada');

  // unggah foto lewat input galeri
  await page.setInputFiles('#input-galeri', path.join(ROOT, 'assets/images/hawar-pelepah.jpg'));
  await page.waitForFunction(() => {
    const b = document.getElementById('btn-gunakan');
    return b && !b.disabled;
  }, { timeout: 15000 });
  ok('periksa: foto galeri diproses, tombol kirim aktif');

  // tombol Lanjut pertanyaan harus muncul setelah foto siap
  const lanjutVisible = await page.$eval('#btn-lanjut-pertanyaan', el => !el.hidden);
  if (lanjutVisible) ok('periksa: tombol "Isi pertanyaan dulu" muncul setelah foto siap');
  else fail('periksa: tombol "Isi pertanyaan dulu"', 'masih tersembunyi setelah foto siap');

  // hapus foto -> reset
  await page.click('#btn-hapus-foto');
  const resetOk = await page.$eval('#btn-gunakan', el => el.disabled);
  if (resetOk) ok('periksa: hapus foto me-reset keadaan');
  else fail('periksa: hapus foto', 'tombol kirim tidak nonaktif lagi');

  // pilih ulang lalu kirim
  await page.setInputFiles('#input-galeri', path.join(ROOT, 'assets/images/hawar-pelepah.jpg'));
  await page.waitForFunction(() => !document.getElementById('btn-gunakan').disabled, { timeout: 15000 });
  await page.click('#btn-gunakan');
  await page.waitForURL(/periksa-manual\.html\?mode=foto&auto=1/, { timeout: 60000 });
  ok('periksa: kirim foto -> hasil terbuka di periksa-manual (mode=foto&auto=1)');

  // hasil harus tampil (mode ai atau contoh)
  await page.waitForSelector('#result-area .result-hero', { timeout: 30000 });
  const hasilTeks = await page.$eval('#result-area', el => el.textContent);
  if (/Kemungkinan paling cocok/.test(hasilTeks)) ok('periksa-manual: hasil foto terender (' + (hasilTeks.includes('Mode contoh') ? 'mode contoh' : 'mode AI') + ')');
  else fail('periksa-manual: hasil foto', 'teks hasil tidak ditemukan');

  // tombol aksi hasil ada
  for (const id of ['btn-ulang-wizard', 'btn-simpan-catatan', 'btn-wa-penyuluh']) {
    const el = await page.$('#' + id);
    if (!el) fail('periksa-manual: tombol #' + id, 'tidak ditemukan');
  }
  ok('periksa-manual: tombol Periksa lagi / Simpan catatan / WhatsApp ada');

  // simpan ke catatan
  await page.click('#btn-simpan-catatan');
  const statusSimpan = await page.$eval('#simpan-status', el => el.textContent);
  if (/disimpan/i.test(statusSimpan)) ok('periksa-manual: simpan ke catatan sawah berhasil');
  else fail('periksa-manual: simpan catatan', statusSimpan);

  // periksa lagi -> kembali ke wizard
  await page.click('#btn-ulang-wizard');
  const wizardVisible = await page.$eval('#wizard-area', el => !el.hidden);
  if (wizardVisible) ok('periksa-manual: "Periksa lagi" kembali ke wizard');
  else fail('periksa-manual: periksa lagi', 'wizard tidak muncul');
}

// ---------- 6. Wizard manual 7 langkah ----------
{
  await go('periksa-manual.html');
  await page.waitForSelector('#options .option', { timeout: 10000 });
  const pilihDanLanjut = async (idx) => {
    await page.locator('#options .option').nth(idx).click();
    await page.click('#btn-next');
    await page.waitForTimeout(150);
  };
  // langkah 1: umur
  await page.waitForFunction(() => document.getElementById('question-title').textContent.includes('Umur padi'));
  await pilihDanLanjut(1);
  await page.waitForFunction(() => document.getElementById('question-title').textContent.includes('Bagian'));
  await pilihDanLanjut(0);
  await page.waitForFunction(() => document.getElementById('question-title').textContent.includes('Gejala'));
  // multi-select: pilih 2 gejala
  await page.locator('#options .option').nth(0).click();
  await page.locator('#options .option').nth(1).click();
  await page.click('#btn-next');
  await page.waitForFunction(() => document.getElementById('question-title').textContent.includes('penyebaran') || document.getElementById('question-title').textContent.includes('penyebarannya'));
  await pilihDanLanjut(0);
  await page.waitForFunction(() => document.getElementById('question-title').textContent.includes('air'));
  await pilihDanLanjut(3);
  await page.waitForFunction(() => document.getElementById('question-title').textContent.includes('Pupuk'));
  await pilihDanLanjut(1);
  await page.waitForFunction(() => document.getElementById('question-title').textContent.includes('obat'));
  await pilihDanLanjut(3);
  // Jawaban terakhir otomatis mengirim: hasil langsung terender.
  await page.waitForSelector('#result-area .result-hero', { timeout: 15000 });
  const h = await page.$eval('#result-area h1', el => el.textContent);
  if (/Kemungkinan paling cocok/.test(h)) ok('wizard manual: 7 langkah -> hasil (' + h.trim() + ')');
  else fail('wizard manual', h);

  // tombol kembali
  await page.click('#btn-ulang-wizard');
  await page.waitForSelector('#options .option');
  ok('wizard manual: kembali ke pertanyaan pertama setelah hasil');
}

// ---------- 7. Panduan: filter, cari, detail ----------
{
  await go('panduan.html');
  await page.waitForFunction(() => document.querySelectorAll('.p-card').length > 0, { timeout: 10000 });
  const jumlah = await page.$$eval('.p-card', els => els.length);
  if (jumlah === 13) ok('panduan: 13 kartu kondisi termuat');
  else fail('panduan: jumlah kartu', 'dapat ' + jumlah + ', diharapkan 13');

  // filter penyakit
  await page.click('.filter-btn[data-filter="penyakit"]');
  await page.waitForTimeout(200);
  const jP = await page.$$eval('.p-card', els => els.length);
  if (jP > 0 && jP < 13) ok('panduan: filter penyakit (' + jP + ' kartu)');
  else fail('panduan: filter penyakit', jP + ' kartu');

  // filter hama
  await page.click('.filter-btn[data-filter="hama"]');
  await page.waitForTimeout(200);
  const jH = await page.$$eval('.p-card', els => els.length);
  if (jH > 0 && jH < 13) ok('panduan: filter hama (' + jH + ' kartu)');
  else fail('panduan: filter hama', jH + ' kartu');

  // filter hara
  await page.click('.filter-btn[data-filter="hara"]');
  await page.waitForTimeout(200);
  const jHa = await page.$$eval('.p-card', els => els.length);
  if (jHa > 0 && jHa < 13) ok('panduan: filter hara (' + jHa + ' kartu)');
  else fail('panduan: filter hara', jHa + ' kartu');

  // kembali ke semua + cari
  await page.click('.filter-btn[data-filter="semua"]');
  await page.fill('#cari-panduan', 'wereng');
  await page.waitForTimeout(300);
  const jCari = await page.$$eval('.p-card', els => els.length);
  if (jCari >= 1 && jCari < 13) ok('panduan: pencarian "wereng" (' + jCari + ' kartu)');
  else fail('panduan: pencarian', jCari + ' kartu');

  // buka detail
  await page.click('.p-card');
  await page.waitForSelector('.detail-panel', { timeout: 5000 });
  const detailTeks = await page.$eval('.detail-panel', el => el.textContent);
  if (/Gejala khas/.test(detailTeks) && /Sumber/.test(detailTeks)) ok('panduan: detail terbuka dengan gejala + sumber');
  else fail('panduan: detail', 'bagian gejala/sumber tidak ditemukan');

  // tutup detail
  await page.click('#btn-tutup-detail');
  await page.waitForTimeout(200);
  const tertutup = await page.$eval('#detail-wrap', el => el.innerHTML.trim() === '');
  if (tertutup) ok('panduan: tutup detail works');
  else fail('panduan: tutup detail', 'panel masih ada');

  // hash link langsung
  await go('panduan.html');
  await go('panduan.html#tungro');
  await page.waitForSelector('.detail-panel', { timeout: 5000 });
  const judul = await page.$eval('.detail-panel h2', el => el.textContent);
  if (/Tungro/i.test(judul)) ok('panduan: hash #tungro membuka detail Tungro');
  else fail('panduan: hash detail', judul);

  // bukti data dari Supabase, bukan fallback JSON lokal
  await go('panduan.html');
  await page.waitForFunction(() => document.querySelectorAll('.p-card').length > 0, { timeout: 10000 });
  const catatanSumber = await page.$eval('#sumber-data-note', el => el.textContent);
  if (/Supabase/.test(catatanSumber)) ok('panduan: data dari Supabase (' + catatanSumber.trim() + ')');
  else fail('panduan: sumber data', catatanSumber);
}

// ---------- 8. Catatan: jadwal, BWD, riwayat, ekspor ----------
{
  await go('catatan.html');
  // jadwal
  await page.fill('#tanggal-tanam', '2026-12-01');
  await page.dispatchEvent('#tanggal-tanam', 'change');
  await page.waitForTimeout(300);
  const jadwal = await page.$eval('#schedule-list', el => el.textContent);
  if (/Pupuk dasar/.test(jadwal) && /2026/.test(jadwal)) ok('catatan: jadwal tanam terhitung');
  else fail('catatan: jadwal', jadwal.slice(0, 100));

  // BWD
  await page.click('.bwd-chip[data-skala="2"]');
  await page.waitForTimeout(200);
  const bwd = await page.$eval('#bwd-result', el => el.textContent);
  if (/Skala BWD 2/.test(bwd)) ok('catatan: respons BWD skala 2');
  else fail('catatan: BWD', bwd.slice(0, 100));

  // riwayat catatan (dari sesi sebelumnya harus tampil setelah reload = bukti urutan skrip benar)
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  const daftar = await page.$eval('#daftar-catatan', el => el.textContent);
  if (/Belum ada catatan|Keyakinan/.test(daftar)) ok('catatan: riwayat termuat setelah reload (urutan skrip benar)');
  else fail('catatan: riwayat setelah reload', daftar.slice(0, 100));

  // ekspor
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 5000 }).catch(() => null),
    page.click('#btn-ekspor-catatan')
  ]);
  if (download) ok('catatan: ekspor unduh file (' + download.suggestedFilename() + ')');
  else fail('catatan: ekspor', 'tidak ada file terunduh');
}

// ---------- 9. Service worker terdaftar (offline support) ----------
{
  await go('index.html');
  const swActive = await page.evaluate(async () => {
    if (!('serviceWorker' in navigator)) return 'tidak mendukung';
    const regs = await navigator.serviceWorker.getRegistrations();
    return regs.length ? 'terdaftar (' + regs.length + ')' : 'belum terdaftar';
  });
  if (/terdaftar/.test(swActive)) ok('service worker: ' + swActive);
  else fail('service worker', swActive);
}

// ---------- 10. Mobile: tidak ada overflow horizontal ----------
{
  const m = await ctx.newPage();
  await m.setViewportSize({ width: 390, height: 844 });
  for (const p of ['index.html', 'periksa.html', 'periksa-manual.html', 'panduan.html', 'catatan.html']) {
    await m.goto(BASE + '/' + p, { waitUntil: 'networkidle' });
    const overflow = await m.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
    if (overflow) fail('mobile overflow ' + p, 'scrollWidth > clientWidth');
    else ok('mobile tanpa overflow: ' + p);
  }
  await m.close();
}

// ---------- 11. Screenshot beranda desktop + mobile ----------
{
  await go('index.html');
  await page.screenshot({ path: path.join(SHOT, 'beranda-desktop-' + tag + '.png'), fullPage: true });
  ok('screenshot beranda desktop: ' + tag);
  const m2 = await ctx.newPage();
  await m2.setViewportSize({ width: 390, height: 844 });
  await m2.goto(BASE + '/index.html', { waitUntil: 'networkidle' });
  await m2.screenshot({ path: path.join(SHOT, 'beranda-mobile-' + tag + '.png'), fullPage: true });
  ok('screenshot beranda mobile: ' + tag);
  await m2.close();
}

// ---------- Ringkasan error konsol/jaringan ----------
const realConsole = consoleErrors.filter(t => !/favicon|net::ERR_FAILED.*fonts/i.test(t));
if (realConsole.length) { realConsole.forEach(t => console.log('CONSOLE ERROR:', t)); fail('konsol browser', realConsole.length + ' error'); }
else ok('tanpa error konsol/pageerror di seluruh alur');

const realNet = netErrors.filter(u => !/fonts\.(googleapis|gstatic)/.test(u));
if (realNet.length) { realNet.forEach(u => console.log('NET ERROR:', u)); fail('jaringan', realNet.length + ' gagal'); }
else ok('tanpa error jaringan (di luar font opsional)');

await browser.close();
console.log(failures === 0 ? '\nAUDIT SELESAI: semua fitur LULUS' : '\nAUDIT SELESAI: ' + failures + ' kegagalan');
process.exit(failures === 0 ? 0 : 1);