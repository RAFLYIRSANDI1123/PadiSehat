import { chromium } from 'playwright';

const pages = ['index.html', 'periksa.html', 'periksa-manual.html', 'panduan.html', 'catatan.html'];

const browser = await chromium.launch({ headless: true });
const errors = [];

// Desktop
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
page.on('requestfailed', r => errors.push('REQ FAILED: ' + r.url()));
page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
for (const p of pages) {
  await page.goto('http://localhost:8123/' + p);
  await page.waitForLoadState('networkidle');
  const footer = page.locator('.site-footer');
  await footer.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await footer.screenshot({ path: `docs/screenshot/footer-${p.replace('.html','')}-desktop.png` });
  console.log('OK footer desktop:', p);
}

// Mobile
const mctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const mpage = await mctx.newPage();
mpage.on('requestfailed', r => errors.push('REQ FAILED: ' + r.url()));
for (const p of pages) {
  await mpage.goto('http://localhost:8123/' + p);
  await mpage.waitForLoadState('networkidle');
  const footer = mpage.locator('.site-footer');
  await footer.scrollIntoViewIfNeeded();
  await mpage.waitForTimeout(300);
  await footer.screenshot({ path: `docs/screenshot/footer-${p.replace('.html','')}-mobile.png` });
  console.log('OK footer mobile:', p);
}

if (errors.length) { console.log('ERRORS:'); errors.forEach(e => console.log(' ', e)); }
else console.log('No network/console errors.');

await browser.close();
console.log('DONE');
