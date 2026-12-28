// Vercel Function: POST /api/diagnosis
// Kunci API dibaca dari environment variable. Jangan pernah hardcode.

const { getSupabaseServerConfig, insertRow, uploadDiagnosisPhoto } = require('../lib/supabase-server');

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_BODY_BYTES = 2_500_000; // ~2.5MB (base64 sudah dikompres di browser)
const MAX_REQ_PER_WINDOW = 12;
const WINDOW_MS = 10 * 60 * 1000;
const TIMEOUT_MS = 20000;

const rateMap = new Map(); // ip -> {count, resetAt}

function getIp(req) {
  const h = req.headers || {};
  return (h['x-forwarded-for'] || h['x-real-ip'] || req.socket?.remoteAddress || 'unknown').toString().split(',')[0].trim();
}

function rateLimit(ip) {
  const now = Date.now();
  const entry = rateMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateMap.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return { ok: true };
  }
  entry.count += 1;
  if (entry.count > MAX_REQ_PER_WINDOW) {
    return { ok: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }
  return { ok: true };
}

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

function safeStr(v, max = 120) {
  return typeof v === 'string' ? v.slice(0, max) : '';
}
function safeArr(v, max = 20) {
  return Array.isArray(v) ? v.slice(0, max).map(x => safeStr(x, 80)).filter(Boolean) : [];
}

function validateBody(body) {
  if (!body || typeof body !== 'object') return 'Permintaan tidak valid.';
  const { fotoBase64, mimeType } = body;
  if (!fotoBase64 || typeof fotoBase64 !== 'string') return 'Foto belum dipilih.';
  if (!ALLOWED_MIME.has(mimeType)) return 'Format foto harus JPG, PNG, atau WebP.';
  // rough size check of base64 payload
  const approxBytes = Math.floor((fotoBase64.length * 3) / 4);
  if (approxBytes > MAX_BODY_BYTES) return 'Ukuran foto terlalu besar. Gunakan foto yang lebih kecil atau lebih dekat.';
  if (fotoBase64.length < 1000) return 'Foto tidak terbaca. Coba ambil foto ulang.';
  // basic mime sniff from base64 header
  if (mimeType === 'image/jpeg' && !fotoBase64.startsWith('/9j/')) return 'File foto tidak sesuai format JPG.';
  if (mimeType === 'image/png' && !fotoBase64.startsWith('iVBOR')) return 'File foto tidak sesuai format PNG.';
  if (mimeType === 'image/webp' && !fotoBase64.startsWith('UklGR')) return 'File foto tidak sesuai format WebP.';
  return null;
}

const ALLOWED_IDS = new Set([
  'blas-daun','blas-leher','hawar-daun-bakteri','tungro','hawar-pelepah',
  'bercak-cokelat','busuk-batang','wereng-cokelat','penggerek-batang',
  'keong-mas','tikus-sawah','kekurangan-nitrogen','kelebihan-nitrogen'
]);
const ALLOWED_KEYAKINAN = new Set(['tinggi','sedang','rendah']);
const ALLOWED_KUALITAS = new Set(['baik','cukup','buruk']);

function normalizeResult(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw;
  const kualitasRaw = obj.kualitasFoto || obj.kualitas_foto || 'cukup';
  const kualitas = ['baik', 'cukup', 'buruk'].includes(kualitasRaw) ? kualitasRaw : 'cukup';
  const terlihatPadi = typeof obj.terlihatPadi === 'boolean' ? obj.terlihatPadi : (typeof obj.terlihat_padi === 'boolean' ? obj.terlihat_padi : true);
  const gejalaSrc = Array.isArray(obj.gejalaTerlihat) ? obj.gejalaTerlihat : (Array.isArray(obj.gejala_terlihat) ? obj.gejala_terlihat : (Array.isArray(obj.gejala) ? obj.gejala : []));
  const gejalaTerlihat = gejalaSrc.slice(0, 8).map(x => {
    if (typeof x === 'string') return { kode: '', penjelasan: safeStr(x, 220) };
    return { kode: safeStr(x && (x.kode || x.id || x.nama || ''), 60), penjelasan: safeStr(x && (x.penjelasan || x.deskripsi || x.keterangan || x.gejala || ''), 220) };
  }).filter(x => x.kode || x.penjelasan);

  let kemungkinanSrc = Array.isArray(obj.kemungkinanAwal) ? obj.kemungkinanAwal : (Array.isArray(obj.kemungkinan_awal) ? obj.kemungkinan_awal : (Array.isArray(obj.kemungkinan) ? obj.kemungkinan : []));
  let kemungkinanAwal = kemungkinanSrc.map(x => ({
    idData: safeStr(x && (x.idData || x.id_data || x.id || x.kode || ''), 60),
    keyakinan: ['tinggi','sedang','rendah'].includes(((x && x.keyakinan) || '').toString().toLowerCase()) ? ((x && x.keyakinan) || '').toString().toLowerCase() : 'rendah',
    alasan: safeStr(x && (x.alasan || x.penjelasan || x.deskripsi || ''), 220)
  })).filter(x => ALLOWED_IDS.has(x.idData)).slice(0, 3);

  if (!kemungkinanAwal.length) {
    const blob = JSON.stringify(obj).toLowerCase();
    const nameMap = [
      ['blas-leher','blas leher'],['blas-leher','neck blast'],['blas-leher','busuk leher'],
      ['blas-daun','blas daun'],['blas-daun','leaf blast'],['blas-daun','blas'],['blas-daun','pyricularia'],
      ['hawar-daun-bakteri','hawar daun bakteri'],['hawar-daun-bakteri','kresek'],['hawar-daun-bakteri','bacterial leaf blight'],['hawar-daun-bakteri','xanthomonas'],
      ['tungro','tungro'],
      ['hawar-pelepah','hawar pelepah'],['hawar-pelepah','sheath blight'],['hawar-pelepah','rhizoctonia'],
      ['bercak-cokelat','bercak cokelat'],['bercak-cokelat','brown spot'],['bercak-cokelat','bipolaris'],
      ['busuk-batang','busuk batang'],
      ['wereng-cokelat','wereng cokelat'],['wereng-cokelat','wereng batang cokelat'],['wereng-cokelat','brown planthopper'],['wereng-cokelat','wereng'],
      ['penggerek-batang','penggerek batang'],['penggerek-batang','sundep'],['penggerek-batang','beluk'],
      ['keong-mas','keong mas'],['keong-mas','pomacea'],
      ['tikus-sawah','tikus'],
      ['kekurangan-nitrogen','kekurangan nitrogen'],['kekurangan-nitrogen','defisiensi nitrogen'],['kekurangan-nitrogen','kurang nitrogen'],
      ['kelebihan-nitrogen','kelebihan nitrogen'],['kelebihan-nitrogen','nitrogen berlebih']
    ];
    const seen = new Set();
    for (const [id, name] of nameMap) {
      if (blob.includes(name) && !seen.has(id)) { seen.add(id); kemungkinanAwal.push({ idData: id, keyakinan: 'rendah', alasan: 'Disebut dalam hasil AI; perlu dicek ulang dengan gejala di lapangan.' }); }
      if (kemungkinanAwal.length >= 3) break;
    }
    if (!kemungkinanAwal.length) {
      for (const id of ALLOWED_IDS) { if (blob.includes(id.toLowerCase())) kemungkinanAwal.push({ idData: id, keyakinan: 'rendah', alasan: 'Disebut dalam hasil AI; perlu dicek ulang dengan gejala di lapangan.' }); if (kemungkinanAwal.length>=3) break; }
    }
  }

  const belumBisaDipastikan = safeArr(obj.belumBisaDipastikan || obj.belum_bisa_dipastikan || obj.belum_pasti, 8);
  const perluFotoTambahan = safeArr(obj.perluFotoTambahan || obj.perlu_foto_tambahan, 5);
  const peringatan = safeStr(obj.peringatan || obj.catatan, 300) || 'Hasil ini hanya kemungkinan awal, bukan diagnosis pasti.';
  if (!kemungkinanAwal.length && !gejalaTerlihat.length && terlihatPadi !== false) return null;
  return { kualitasFoto: kualitas, terlihatPadi, gejalaTerlihat, kemungkinanAwal, belumBisaDipastikan, perluFotoTambahan, peringatan };
}

function buildPrompt() {
  return [
    'Kamu asisten pengamatan gejala padi untuk PadiSehat.',
    'Tugas: lihat foto padi dan laporkan gejala yang TERLIHAT saja.',
    'Aturan keras:',
    '- Jangan diagnosis pasti. Hanya kemungkinan awal.',
    '- Jangan menyebut dosis obat/pupuk, bahan aktif, merek, atau angka takaran.',
    '- Jika foto buram/gelap/bukan padi/gejala tidak jelas: set kualitasFoto="buruk" atau terlihatPadi=false, kemungkinanAwal kosong, dan isi perluFotoTambahan.',
    '- idData HANYA boleh dari daftar ini: blas-daun, blas-leher, hawar-daun-bakteri, tungro, hawar-pelepah, bercak-cokelat, busuk-batang, wereng-cokelat, penggerek-batang, keong-mas, tikus-sawah, kekurangan-nitrogen, kelebihan-nitrogen.',
    '- Kembalikan HANYA JSON valid dengan skema persis:',
    '{"kualitasFoto":"baik|cukup|buruk","terlihatPadi":true,"gejalaTerlihat":[{"kode":"string","penjelasan":"string"}],"kemungkinanAwal":[{"idData":"salah-satu-id-di-atas","keyakinan":"tinggi|sedang|rendah","alasan":"string singkat"}],"belumBisaDipastikan":["string"],"perluFotoTambahan":["string"],"peringatan":"string"}'
  ].join('\n');
}

async function callGemini({ apiKey, model, input }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  
  // One retry on INVALID_JSON or INVALID_SCHEMA
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: buildPrompt() }] },
          contents: [{ role: 'user', parts: [
            { text: JSON.stringify({ instruksi: 'Analisis foto padi ini dan kembalikan JSON sesuai skema.', gejalaDipilih: input.gejalaDipilih, umurPadi: input.umurPadi, bagianTerserang: input.bagianTerserang, penyebaran: input.penyebaran, kondisiAir: input.kondisiAir, pupukTerakhir: input.pupukTerakhir, obatTerakhir: input.obatTerakhir }) },
            { inline_data: { mime_type: input.mimeType, data: input.fotoBase64 } }
          ]}],
          generationConfig: { temperature: 0.2, responseMimeType: 'application/json' }
        })
      });
      if (!resp.ok) { const err = new Error('AI_HTTP_ERROR'); err.status = resp.status; throw err; }
      const data = await resp.json();
      const content = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
      if (!content) throw new Error('AI_EMPTY');
      let parsed; try { parsed = JSON.parse(content); } catch { if (attempt === 0) continue; throw new Error('INVALID_JSON'); }
      const normalized = normalizeResult(parsed);
      if (!normalized) { if (attempt === 0) continue; throw new Error('INVALID_SCHEMA'); }
      return { mode: 'ai', ...normalized };
    } catch (e) {
      if (attempt === 1 || !['INVALID_JSON', 'INVALID_SCHEMA'].includes(e.message)) {
        clearTimeout(timer);
        throw e;
      }
      // attempt 0 failed with retryable error, continue loop
    }
  }
  clearTimeout(timer);
  throw new Error('INVALID_SCHEMA'); // should not reach here
}

async function callOpenAICompatible({ apiKey, baseUrl, model, input }) {
  const url = baseUrl.replace(/\/$/, '') + '/chat/completions';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
      signal: controller.signal,
      body: JSON.stringify({
        model, temperature: 0.2, response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: buildPrompt() },
          { role: 'user', content: [
            { type: 'text', text: JSON.stringify({ gejalaDipilih: input.gejalaDipilih, umurPadi: input.umurPadi, bagianTerserang: input.bagianTerserang, penyebaran: input.penyebaran, kondisiAir: input.kondisiAir, pupukTerakhir: input.pupukTerakhir, obatTerakhir: input.obatTerakhir }) },
            { type: 'image_url', image_url: { url: `data:${input.mimeType};base64,${input.fotoBase64}` } }
          ]}
        ]
      })
    });
    if (!resp.ok) { const err = new Error('AI_HTTP_ERROR'); err.status = resp.status; throw err; }
    const data = await resp.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content || typeof content !== 'string') throw new Error('AI_EMPTY');
    let parsed; try { parsed = JSON.parse(content); } catch { throw new Error('INVALID_JSON'); }
    const normalized = normalizeResult(parsed);
    if (!normalized) throw new Error('INVALID_SCHEMA');
    return { mode: 'ai', ...normalized };
  } finally { clearTimeout(timer); }
}

function contohMode(input) {
  // Simple example result when no API key
  return {
    kualitasFoto: 'cukup',
    terlihatPadi: true,
    gejalaTerlihat: [
      { kode: 'bercak-daun', penjelasan: 'Bercak pada daun padi (contoh)' }
    ],
    kemungkinanAwal: [
      { idData: 'blas-daun', keyakinan: 'sedang', alasan: 'Contoh hasil: bercak belah ketupat umum pada blas daun.' }
    ],
    belumBisaDipastikan: ['Fase tanaman', 'Kondisi air', 'Riwayat pemupukan'],
    perluFotoTambahan: ['Foto dekat daun yang sakit', 'Foto keseluruhan rumpun'],
    peringatan: 'Ini contoh hasil karena kunci API belum dipasang. Pasang PADISEHAT_AI_API_KEY untuk diagnosis AI asli.'
  };
}

async function callAI({ apiKey, baseUrl, model, provider, input }) {
  if (provider === 'openai') return callOpenAICompatible({ apiKey, baseUrl, model, input });
  return callGemini({ apiKey, model, input });
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body; // vercel may pre-parse
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > MAX_BODY_BYTES + 200000) throw new Error('BODY_TOO_LARGE');
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw) return {};
  return JSON.parse(raw);
}

module.exports = async function handler(req, res) {
  // CORS minimal (same-origin preferred)
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  if (req.method !== 'POST') return json(res, 405, { ok: false, error: 'Metode tidak didukung.' });

  const ip = getIp(req);
  const rl = rateLimit(ip);
  if (!rl.ok) return json(res, 429, { ok: false, error: 'Terlalu banyak permintaan. Coba lagi beberapa menit lagi.' });

  let body;
  try {
    body = await readBody(req);
  } catch (e) {
    if (e && e.message === 'BODY_TOO_LARGE') return json(res, 413, { ok: false, error: 'Ukuran foto terlalu besar. Coba foto yang lebih kecil.' });
    return json(res, 400, { ok: false, error: 'Data yang dikirim tidak bisa dibaca. Coba ulangi.' });
  }

  const errMsg = validateBody(body);
  if (errMsg) return json(res, 400, { ok: false, error: errMsg });

  const apiKeyRaw = (process.env.PADISEHAT_AI_API_KEY || process.env.OPENAI_API_KEY || '').trim();
  const PLACEHOLDERS = new Set(['kunci_gemini_baru', 'isi_sendiri', 'ganti_dengan_kunci_anda', 'publishable_key_supabase', 'secret_key_supabase_baru']);
  const apiKey = (apiKeyRaw && !PLACEHOLDERS.has(apiKeyRaw.toLowerCase())) ? apiKeyRaw : '';
  const provider = (process.env.PADISEHAT_AI_PROVIDER || 'gemini').toLowerCase();
  const baseUrl = process.env.PADISEHAT_AI_BASE_URL || process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
  const model = process.env.PADISEHAT_AI_MODEL || process.env.OPENAI_MODEL || (provider === 'openai' ? 'gpt-4o-mini' : 'gemini-3-flash-preview');

  const input = {
    fotoBase64: body.fotoBase64,
    mimeType: body.mimeType,
    umurPadi: body.umurPadi,
    bagianTerserang: body.bagianTerserang,
    gejalaDipilih: body.gejalaDipilih,
    penyebaran: body.penyebaran,
    kondisiAir: body.kondisiAir,
    pupukTerakhir: body.pupukTerakhir,
    obatTerakhir: body.obatTerakhir
  };

  const simpanFoto = body.simpanFoto === true; // izin eksplisit dari pengguna
  const supa = getSupabaseServerConfig();
  let requestId = null;
  let photoPath = null;

  // Simpan request (tanpa foto kecuali diizinkan)
  if (supa.enabled) {
    try {
      if (simpanFoto) {
        const ext = input.mimeType === 'image/png' ? 'png' : (input.mimeType === 'image/webp' ? 'webp' : 'jpg');
        const fileName = `req-${Date.now()}-${Math.random().toString(36).slice(2,8)}.${ext}`;
        const buffer = Buffer.from(input.fotoBase64, 'base64');
        const up = await uploadDiagnosisPhoto({ fileName, buffer, contentType: input.mimeType });
        photoPath = up.path;
      }
      const reqRow = await insertRow('diagnosis_requests', {
        umur_padi: safeStr(input.umurPadi, 40) || null,
        bagian_terserang: safeStr(input.bagianTerserang, 40) || null,
        gejala_dipilih: safeArr(input.gejalaDipilih, 10),
        penyebaran: safeStr(input.penyebaran, 40) || null,
        kondisi_air: safeStr(input.kondisiAir, 40) || null,
        pupuk_terakhir: safeStr(input.pupukTerakhir, 60) || null,
        obat_terakhir: safeStr(input.obatTerakhir, 60) || null,
        photo_path: photoPath,
        photo_saved: Boolean(photoPath),
        mode: apiKey ? 'ai' : 'contoh'
      });
      requestId = reqRow && reqRow.id ? reqRow.id : null;
    } catch (e) {
      // Jangan gagalkan pemeriksaan hanya karena penyimpanan gagal.
      requestId = null;
      photoPath = null;
    }
  }

  async function simpanHasil(hasil, mode) {
    if (!supa.enabled || !requestId) return;
    try {
      await insertRow('diagnosis_results', {
        request_id: requestId,
        mode,
        kualitas_foto: hasil.kualitasFoto || null,
        terlihat_padi: typeof hasil.terlihatPadi === 'boolean' ? hasil.terlihatPadi : null,
        hasil_json: hasil,
        peringatan: hasil.peringatan || null
      });
    } catch (e) { /* jangan gagalkan respons */ }
  }

  // Tanpa kunci API: mode contoh berlabel jelas.
  if (!apiKey) {
    const hasil = contohMode(input);
    await simpanHasil(hasil, 'contoh');
    return json(res, 200, { ok: true, mode: 'contoh', catatan: 'Mode contoh aktif karena kunci API belum dipasang. Ini bukan hasil AI vision.', hasil, meta: { requestId, photoSaved: Boolean(photoPath) } });
  }

  try {
    const hasil = await callAI({ apiKey, baseUrl, model, provider, input });
    await simpanHasil(hasil, 'ai');
    return json(res, 200, { ok: true, mode: 'ai', hasil, meta: { requestId, photoSaved: Boolean(photoPath) } });
  } catch (e) {
    // Jangan bocorkan detail internal.
    if (e && e.name === 'AbortError') {
      return json(res, 504, { ok: false, error: 'Pemeriksaan AI terlalu lama. Coba lagi, atau gunakan periksa manual tanpa foto.' });
    }
    if (e && e.message === 'INVALID_JSON') {
      return json(res, 502, { ok: false, error: 'Hasil AI tidak bisa dibaca. Coba lagi, atau gunakan periksa manual tanpa foto.' });
    }
    return json(res, 502, { ok: false, error: 'Pemeriksaan AI sedang tidak tersedia. Coba lagi sebentar lagi, atau gunakan periksa manual tanpa foto.' });
  }
};
