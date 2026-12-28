// Server-only Supabase helper. Jangan import file ini dari frontend.

const PLACEHOLDERS = new Set(['publishable_key_supabase', 'secret_key_supabase_baru', 'kunci_gemini_baru', 'isi_sendiri', 'ganti_dengan_kunci_anda']);

function cleanValue(v) {
  const s = (v || '').trim();
  if (!s || PLACEHOLDERS.has(s.toLowerCase())) return '';
  return s;
}

function getSupabaseServerConfig() {
  const url = cleanValue(process.env.SUPABASE_URL);
  const serviceRoleKey = cleanValue(process.env.SUPABASE_SERVICE_ROLE_KEY);
  return { url, serviceRoleKey, enabled: Boolean(url && serviceRoleKey) };
}

async function supabaseServerFetch(path, options = {}) {
  const { url, serviceRoleKey, enabled } = getSupabaseServerConfig();
  if (!enabled) throw new Error('SUPABASE_NOT_CONFIGURED');
  const endpoint = url.replace(/\/$/, '') + path;
  const headers = {
    'apikey': serviceRoleKey,
    'Authorization': `Bearer ${serviceRoleKey}`,
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  return fetch(endpoint, { ...options, headers });
}

async function insertRow(table, row) {
  const resp = await supabaseServerFetch(`/rest/v1/${encodeURIComponent(table)}`, {
    method: 'POST',
    headers: { 'Prefer': 'return=representation' },
    body: JSON.stringify(row)
  });
  const text = await resp.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!resp.ok) {
    const err = new Error('SUPABASE_INSERT_FAILED');
    err.status = resp.status;
    err.safeMessage = 'Gagal menyimpan data ke server.';
    throw err;
  }
  return Array.isArray(data) ? data[0] : data;
}

async function uploadDiagnosisPhoto({ fileName, buffer, contentType }) {
  const { url, serviceRoleKey, enabled } = getSupabaseServerConfig();
  if (!enabled) throw new Error('SUPABASE_NOT_CONFIGURED');
  const endpoint = url.replace(/\/$/, '') + `/storage/v1/object/diagnosis-photos/${fileName}`;
  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'apikey': serviceRoleKey,
      'Authorization': `Bearer ${serviceRoleKey}`,
      'Content-Type': contentType || 'image/jpeg',
      'x-upsert': 'false'
    },
    body: buffer
  });
  if (!resp.ok) {
    const err = new Error('SUPABASE_UPLOAD_FAILED');
    err.status = resp.status;
    throw err;
  }
  return { path: `diagnosis-photos/${fileName}` };
}

module.exports = { getSupabaseServerConfig, insertRow, uploadDiagnosisPhoto };