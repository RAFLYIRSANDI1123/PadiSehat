// Perbaikan mojibake: ganti urutan karakter rusak (double-encoded UTF-8) jadi karakter bersih.
import fs from 'fs';
import path from 'path';

const exts = ['.html', '.js', '.json', '.css'];
const skip = ['node_modules', '.vercel', '.git'];

// Peta mojibake umum (urutan dibaca sebagai teks UTF-8 yang rusak)
const map = [
  ['â€”', '—'],   // â€” → em dash
  ['â€“', '–'],   // â€“ → en dash
  ['â„¢', '™'],
  ['â€˜', '‘'],
  ['â€™', '’'],
  ['â€œ', '“'],
  ['â€\x9d', '”'],
  ['â€¢', '•'],
  ['Ã©', 'é'],
  ['Ã¨', 'è'],
  ['Ã¢', 'â'],
  ['Ã³', 'ó'],
  ['Ã¡', 'á'],
  ['Ã­', 'í'],
  ['Ãº', 'ú'],
  ['Ã±', 'ñ'],
  ['Â ', ' '],   // Â + spasi → spasi
  ['Â\n', '\n'],
];

let changed = 0;
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skip.includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (exts.includes(path.extname(e.name).toLowerCase())) {
      const src = fs.readFileSync(p, 'utf8');
      let out = src;
      for (const [bad, good] of map) out = out.split(bad).join(good);
      // Rentang angka pakai "sampai"
      out = out.replace(/(\d+)\s*[–—]\s*(\d+)\s*(hari|cm|HST|bulan|minggu)/g, '$1 sampai $2 $3');
      out = out.replace(/(\d+)\s*sampai\s*(\d+)\s*sampai\s*/g, '$1 sampai $2 sampai ');
      if (out !== src) {
        fs.writeFileSync(p, out, 'utf8');
        console.log('fixed:', p);
        changed++;
      }
    }
  }
}
walk('.');
console.log('Files changed:', changed);
