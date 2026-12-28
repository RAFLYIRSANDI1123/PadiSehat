import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);

function makeRes() {
  return { statusCode: 200, headers: {}, setHeader(k, v) { this.headers[k] = v; }, end(body) { this.body = body; this.ended = true; } };
}
function makeReq(body) {
  return {
    method: 'POST', headers: { 'content-type': 'application/json' }, socket: { remoteAddress: '127.0.0.1' },
    async *[Symbol.asyncIterator]() { yield Buffer.from(JSON.stringify(body)); }
  };
}

// Simulate placeholder values
process.env.SUPABASE_URL = 'publishable_key_supabase';
process.env.SUPABASE_ANON_KEY = 'publishable_key_supabase';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'secret_key_supabase_baru';
process.env.PADISEHAT_AI_API_KEY = 'kunci_gemini_baru';

// Test public-config
delete require.cache[require.resolve('../../api/public-config.js')];
const pc = require('../../api/public-config.js');
const res1 = makeRes();
await pc({ method: 'GET' }, res1);
const cfg = JSON.parse(res1.body);
console.log('[public-config placeholder] enabled:', cfg.supabase.enabled, '| catatan:', cfg.catatan || '(kosong)');

// Test diagnosis (no key -> contoh mode)
delete require.cache[require.resolve('../../api/diagnosis.js')];
const diag = require('../../api/diagnosis.js');
const res2 = makeRes();
await diag(makeReq({ fotoBase64: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==' + 'B'.repeat(1100), mimeType: 'image/png' }), res2);
const d = JSON.parse(res2.body);
console.log('[diagnosis placeholder] status:', res2.statusCode, '| mode:', d.mode, '| catatan:', d.catatan || '-');
console.log('[diagnosis placeholder] hasil ada:', !!d.hasil, '| kunci hasil:', d.hasil ? Object.keys(d.hasil).join(',') : '-');
