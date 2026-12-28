import { loadEnvLocal } from './load-env.mjs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);

loadEnvLocal();

// State 1: missing key -> should return mode contoh (labeled)
function freshHandler() {
  delete require.cache[require.resolve('../../api/diagnosis.js')];
  return require('../../api/diagnosis.js');
}

function makeRes() {
  return {
    statusCode: 200,
    headers: {},
    setHeader(k, v) { this.headers[k] = v; },
    end(body) { this.body = body; this.ended = true; }
  };
}

function makeReq(body) {
  return {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    socket: { remoteAddress: '127.0.0.1' },
    async *[Symbol.asyncIterator]() { yield Buffer.from(JSON.stringify(body)); }
  };
}

const base64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==' + 'B'.repeat(1100);

async function run(label, envSetup) {
  const saved = { ...process.env };
  envSetup();
  const handler = freshHandler();
  const req = makeReq({
    fotoBase64: base64, mimeType: 'image/png',
    umurPadi: '21-40', bagianTerserang: 'daun', gejalaDipilih: [],
    penyebaran: '', kondisiAir: '', pupukTerakhir: '', obatTerakhir: '', simpanFoto: false
  });
  const res = makeRes();
  await handler(req, res);
  let parsed; try { parsed = JSON.parse(res.body); } catch { parsed = { raw: res.body }; }
  console.log(`\n[${label}] status=${res.statusCode} mode=${parsed.mode || '-'} ok=${parsed.ok}`);
  if (parsed.catatan) console.log('  catatan:', parsed.catatan);
  if (parsed.error) console.log('  error:', parsed.error);
  if (parsed.hasil) console.log('  hasil keys:', Object.keys(parsed.hasil).join(','));
  // restore env
  for (const k of Object.keys(process.env)) if (!(k in saved)) delete process.env[k];
  Object.assign(process.env, saved);
}

await run('missing key (contoh mode)', () => {
  delete process.env.PADISEHAT_AI_API_KEY;
  delete process.env.OPENAI_API_KEY;
});

await run('invalid body', () => {
  process.env.PADISEHAT_AI_API_KEY = 'test-key';
});

console.log('\nDone.');
