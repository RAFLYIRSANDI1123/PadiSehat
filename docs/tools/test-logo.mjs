import { chromium } from 'playwright';

async function testLogo() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();

  console.log('Testing PadiSehat logo...');
  const errors = [];
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('pageerror', err => errors.push('PAGEERROR: ' + err.message));
  page.on('requestfailed', req => errors.push('REQ FAILED: ' + req.url()));

  // Test all pages
  const pages = ['index.html', 'periksa.html', 'periksa-manual.html', 'panduan.html', 'catatan.html'];
  for (const p of pages) {
    await page.goto(`http://localhost:8123/${p}`);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: `docs/screenshot/logo-${p.replace('.html','')}-desktop.png` });
    console.log(`OK ${p} desktop`);
  }

  // Mobile test
  const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const mobilePage = await mobileContext.newPage();
  for (const p of pages) {
    await mobilePage.goto(`http://localhost:8123/${p}`);
    await mobilePage.waitForLoadState('networkidle');
    await mobilePage.screenshot({ path: `docs/screenshot/logo-${p.replace('.html','')}-mobile.png` });
    console.log(`OK ${p} mobile`);
  }

  // Check for 404s on logo files
  if (errors.length) {
    console.log('\nERRORS found:');
    errors.forEach(e => console.log('  ' + e));
  } else {
    console.log('\n✓ No errors (no 404s, no console errors)');
  }

  await browser.close();
  console.log('\nLogo test complete');
}

testLogo().catch(console.error);
