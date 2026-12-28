import { chromium } from 'playwright';

async function runTests() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();

  console.log('Testing PadiSehat final structure...');
  const errors = [];
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('pageerror', err => errors.push('PAGEERROR: ' + err.message));

  // 1. Beranda
  await page.goto('http://localhost:8123/index.html');
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: 'docs/screenshot/final-beranda-desktop.png' });
  console.log('OK beranda-desktop');

  // Mobile beranda
  const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const mobilePage = await mobileContext.newPage();
  await mobilePage.goto('http://localhost:8123/index.html');
  await mobilePage.waitForLoadState('networkidle');
  await mobilePage.screenshot({ path: 'docs/screenshot/final-beranda-mobile.png' });
  console.log('OK beranda-mobile');

  // 2. Periksa foto (kamera)
  await page.goto('http://localhost:8123/periksa.html');
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: 'docs/screenshot/final-periksa-kamera-desktop.png' });
  console.log('OK periksa-kamera-desktop');

  await mobilePage.goto('http://localhost:8123/periksa.html');
  await mobilePage.waitForLoadState('networkidle');
  await mobilePage.screenshot({ path: 'docs/screenshot/final-periksa-kamera-mobile.png' });
  console.log('OK periksa-kamera-mobile');

  // 3. Periksa manual (wizard)
  await page.goto('http://localhost:8123/periksa-manual.html');
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: 'docs/screenshot/final-periksa-manual-desktop.png' });
  console.log('OK periksa-manual-desktop');

  // Answer wizard to get result
  await page.locator('#options button').first().click();
  await page.locator('#btn-next').click();
  await page.locator('#options button').first().click();
  await page.locator('#btn-next').click();
  await page.locator('#options button').nth(0).click();
  await page.locator('#options button').nth(1).click();
  await page.locator('#btn-next').click();
  await page.locator('#options button').first().click();
  await page.locator('#btn-next').click();
  await page.locator('#options button').first().click();
  await page.locator('#btn-next').click();
  await page.locator('#options button').first().click();
  await page.locator('#btn-next').click();
  await page.locator('#options button').first().click();
  await page.locator('#btn-next').click();
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'docs/screenshot/final-hasil-desktop.png', fullPage: true });
  console.log('OK hasil-desktop');

  // Mobile manual
  await mobilePage.goto('http://localhost:8123/periksa-manual.html');
  await mobilePage.waitForLoadState('networkidle');
  await mobilePage.locator('#options button').first().click();
  await mobilePage.locator('#btn-next').click();
  await mobilePage.locator('#options button').first().click();
  await mobilePage.locator('#btn-next').click();
  await mobilePage.locator('#options button').nth(0).click();
  await mobilePage.locator('#options button').nth(1).click();
  await mobilePage.locator('#btn-next').click();
  await mobilePage.locator('#options button').first().click();
  await mobilePage.locator('#btn-next').click();
  await mobilePage.locator('#options button').first().click();
  await mobilePage.locator('#btn-next').click();
  await mobilePage.locator('#options button').first().click();
  await mobilePage.locator('#btn-next').click();
  await mobilePage.locator('#options button').first().click();
  await mobilePage.locator('#btn-next').click();
  await mobilePage.waitForTimeout(1000);
  await mobilePage.screenshot({ path: 'docs/screenshot/final-hasil-mobile.png', fullPage: true });
  console.log('OK hasil-mobile');

  // 4. Panduan
  await page.goto('http://localhost:8123/panduan.html');
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: 'docs/screenshot/final-panduan-desktop.png' });
  console.log('OK panduan-desktop');

  await mobilePage.goto('http://localhost:8123/panduan.html');
  await mobilePage.waitForLoadState('networkidle');
  await mobilePage.screenshot({ path: 'docs/screenshot/final-panduan-mobile.png' });
  console.log('OK panduan-mobile');

  // 5. Check no console errors
  if (errors.length) console.log('CONSOLE ERRORS:', errors.slice(0, 5));
  else console.log('OK no console errors');

  await browser.close();
  console.log('ALL DONE');
}

runTests().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
