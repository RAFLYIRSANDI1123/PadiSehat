import { chromium } from 'playwright';

const pages = ['index.html', 'periksa.html', 'periksa-manual.html', 'panduan.html', 'catatan.html'];
const browser = await chromium.launch({ headless: true });
const errors = [];

// Desktop header + footer + Bagan Warna Daun
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
page.on('requestfailed', r => errors.push('REQ FAILED: ' + r.url()));
page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));

for (const p of pages) {
  await page.goto('http://localhost:8123/' + p);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(300);

  // Header
  const header = page.locator('.site-header');
  await header.screenshot({ path: `docs/screenshot/logo-header-${p.replace('.html','')}-desktop.png` });

  // Footer
  const footer = page.locator('.site-footer');
  await footer.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await footer.screenshot({ path: `docs/screenshot/logo-footer-${p.replace('.html','')}-desktop.png` });

  // Bagan Warna Daun section (panduan.html only)
  if (p === 'panduan.html') {
    const bwdSection = page.locator('section:has-text("Bagan Warna Daun")').first();
    if (await bwdSection.count() > 0) {
      await bwdSection.scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      await bwdSection.screenshot({ path: 'docs/screenshot/bagan-warna-daun-desktop.png' });
    }
  }
  console.log('OK desktop:', p);
}

// Mobile
const mctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const mpage = await mctx.newPage();
mpage.on('requestfailed', r => errors.push('REQ FAILED: ' + r.url()));

for (const p of pages) {
  await mpage.goto('http://localhost:8123/' + p);
  await mpage.waitForLoadState('networkidle');
  await mpage.waitForTimeout(300);

  const header = mpage.locator('.site-header');
  await header.screenshot({ path: `docs/screenshot/logo-header-${p.replace('.html','')}-mobile.png` });

  const footer = mpage.locator('.site-footer');
  await footer.scrollIntoViewIfNeeded();
  await mpage.waitForTimeout(300);
  await footer.screenshot({ path: `docs/screenshot/logo-footer-${p.replace('.html','')}-mobile.png` });

  if (p === 'panduan.html') {
    const bwdSection = mpage.locator('section:has-text("Bagan Warna Daun")').first();
    if (await bwdSection.count() > 0) {
      await bwdSection.scrollIntoViewIfNeeded();
      await mpage.waitForTimeout(300);
      await bwdSection.screenshot({ path: 'docs/screenshot/bagan-warna-daun-mobile.png' });
    }
  }
  console.log('OK mobile:', p);
}

if (errors.length) {
  console.log('\nERRORS:');
  errors.forEach(e => console.log(' ', e));
} else {
  console.log('\nNo network/console errors.');
}

await browser.close();
console.log('DONE');
