// Mengembalikan config publik untuk baca data referensi Supabase.
// Hanya SUPABASE_URL dan SUPABASE_ANON_KEY (publishable). Jangan pernah kirim service role key.

const PLACEHOLDERS = new Set(['publishable_key_supabase', 'secret_key_supabase_baru', 'kunci_gemini_baru', 'isi_sendiri', 'ganti_dengan_kunci_anda']);

function cleanValue(v) {
  const s = (v || '').trim();
  if (!s || PLACEHOLDERS.has(s.toLowerCase())) return '';
  return s;
}

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    res.statusCode = 405;
    return res.end(JSON.stringify({ ok: false, error: 'Metode tidak didukung.' }));
  }
  const url = cleanValue(process.env.SUPABASE_URL);
  const anonKey = cleanValue(process.env.SUPABASE_ANON_KEY);
  const enabled = Boolean(url && anonKey);
  res.statusCode = 200;
  res.end(JSON.stringify({
    ok: true,
    supabase: { enabled, url: enabled ? url : '', anonKey: enabled ? anonKey : '' },
    catatan: enabled ? '' : 'Sambungan Supabase belum diisi (nama variabel ada, nilai kunci masih penanda tempat/kosong). Website memakai data cadangan lokal.'
  }));
};