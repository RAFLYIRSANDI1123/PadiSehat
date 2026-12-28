import fs from 'fs';
const files = ['index.html','periksa.html','periksa-manual.html','panduan.html','catatan.html'];
const oldHeader = /<a href="index\.html" class="brand" aria-label="PadiSehat beranda">\s*<span class="brand-mark" aria-hidden="true">\s*<img src="assets\/images\/logo-header\.jpeg"[^>]*>\s*<\/span>\s*<span class="brand-name">PadiSehat<\/span>\s*<\/a>/;
const newHeader = `<a href="index.html" class="brand" aria-label="PadiSehat beranda">
        <img src="assets/images/logo-header.png" alt="Logo PadiSehat" class="brand-logo">
      </a>`;
for (const f of files) {
  let c = fs.readFileSync(f, 'utf8');
  if (oldHeader.test(c)) { c = c.replace(oldHeader, newHeader); fs.writeFileSync(f, c, 'utf8'); console.log('header updated:', f); }
  else console.log('NO HEADER MATCH:', f);
}
