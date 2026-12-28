import { loadEnvLocal } from './load-env.mjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

loadEnvLocal();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');

// Use a real rice photo from assets
const photoPath = path.join(ROOT, 'assets/images/blas-daun.jpg');
const photoBuffer = fs.readFileSync(photoPath);
const base64 = photoBuffer.toString('base64');

console.log('Photo size:', photoBuffer.length, 'bytes');
console.log('API key loaded:', process.env.PADISEHAT_AI_API_KEY ? 'yes' : 'no');
console.log('Model:', process.env.PADISEHAT_AI_MODEL || 'gemini-3-flash-preview');

const payload = {
  fotoBase64: base64,
  mimeType: 'image/jpeg',
  umurPadi: '21-40',
  bagianTerserang: 'daun',
  gejalaDipilih: ['bercak-belah-ketupat'],
  penyebaran: 'menyebar',
  kondisiAir: 'normal',
  pupukTerakhir: 'npk',
  obatTerakhir: 'tidak',
  simpanFoto: false
};

try {
  const resp = await fetch('http://localhost:8123/api/diagnosis', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await resp.json();
  console.log('\nStatus:', resp.status);
  console.log('Mode:', data.mode);
  if (data.hasil) {
    console.log('Kualitas foto:', data.hasil.kualitasFoto);
    console.log('Terlihat padi:', data.hasil.terlihatPadi);
    console.log('Kemungkinan awal:', data.hasil.kemungkinanAwal?.length || 0);
    if (data.hasil.kemungkinanAwal?.length > 0) {
      data.hasil.kemungkinanAwal.forEach((k, i) => {
        console.log(`  ${i+1}. ${k.idData} (${k.keyakinan})`);
      });
    }
  }
  if (data.error) console.log('Error:', data.error);
} catch (e) {
  console.error('Request failed:', e.message);
}
