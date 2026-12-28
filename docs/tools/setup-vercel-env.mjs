// Pasang Environment Variables di Vercel dari .env.local tanpa menampilkan nilai.
// Pemakaian: node docs/tools/setup-vercel-env.mjs [scope: production|preview|development]
import { loadEnvLocal } from './load-env.mjs';
import { execFileSync } from 'node:child_process';

loadEnvLocal();
const scope = process.argv[2] || 'production';

const vars = [
  'SUPABASE_URL',
  'SUPABASE_ANON_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
  'PADISEHAT_AI_API_KEY'
];

let gagal = 0;
for (const nama of vars) {
  const nilai = (process.env[nama] || '').trim();
  if (!nilai) { console.log('LEWAT (kosong di .env.local): ' + nama); gagal++; continue; }
  try {
    execFileSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['vercel', 'env', 'add', nama, scope, '--force'], {
      input: nilai + '\n',
      stdio: ['pipe', 'ignore', 'pipe'],
      shell: process.platform === 'win32'
    });
    console.log('PASANG OK: ' + nama + ' (' + scope + ')');
  } catch (e) {
    console.log('GAGAL: ' + nama + ' - ' + String(e.message).split('\n')[0]);
    gagal++;
  }
}
console.log(gagal === 0 ? 'Semua environment variables terpasang (' + scope + ').' : gagal + ' variabel bermasalah.');
process.exit(gagal === 0 ? 0 : 1);