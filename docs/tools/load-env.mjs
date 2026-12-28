import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

export function loadEnvLocal() {
  try {
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    // .env.local is at project root (two levels up from docs/tools)
    const candidates = [
      path.join(__dirname, '../../.env.local'),
      path.join(__dirname, '.env.local')
    ];
    const p = candidates.find(c => fs.existsSync(c));
    if (!p) return;
    const content = fs.readFileSync(p, 'utf8');
    for (const line of content.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (!m) continue;
      const k = m[1];
      let v = m[2] || '';
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1,-1);
      if (!process.env[k]) process.env[k] = v;
    }
  } catch {}
}
