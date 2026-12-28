// Cek mojibake di semua file HTML/JS/CSS/JSON proyek.
import fs from 'node:fs';
import path from 'node:path';

const exts = ['.html', '.js', '.css', '.json'];
const skip = ['node_modules', 'referensi-design', '.git'];
const pola = /[\u00c3][\u0080-\u00bf]|â€|Ã¤|Ã¶|Ã¼|Â°|â€™|â€"|â€“|Ã©|Ã¨|Ã±/;

let bad = 0, count = 0;
function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (!skip.includes(e.name)) walk(p); }
    else if (exts.includes(path.extname(e.name))) {
      count++;
      const t = fs.readFileSync(p, 'utf8');
      if (pola.test(t)) { console.log('MOJIBAKE:', p); bad++; }
    }
  }
}
walk('.');
console.log(bad === 0 ? 'Tidak ada mojibake di ' + count + ' file' : bad + ' file bermasalah');

for (const f of ['api/diagnosis.js', 'api/public-config.js']) {
  const t = fs.readFileSync(f, 'utf8');
  console.log(f + ': ' + (t.includes('module.exports = async function handler') ? 'OK format Vercel Function' : 'CEK FORMAT'));
}
process.exit(bad === 0 ? 0 : 1);