import { chromium } from 'playwright';

async function answerWizard(page) {
  // Answer all 7 questions by clicking the first option and Next.
  // Question 1: umur -> click first option (0-20 hari)
  await page.locator('#options button').first().click();
  await page.locator('#btn-next').click();
  // Question 2: bagian -> first option (Daun)
  await page.locator('#options button').first().click();
  await page.locator('#btn-next').click();
  // Question 3: gejala (multi) -> select two options then next
  await page.locator('#options button').nth(0).click();
  await page.locator('#options button').nth(1).click();
  await page.locator('#btn-next').click();
  // Question 4: penyebaran -> first
  await page.locator('#options button').first().click();
  await page.locator('#btn-next').click();
  // Question 5: air -> first
  await page.locator('#options button').first().click();
  await page.locator('#btn-next').click();
  // Question 6: pupuk -> first
  await page.locator('#options button').first().click();
  await page.locator('#btn-next').click();
  // Question 7: obat -> first (ya-insektisida)
  await page.locator('#options button').first().click();
  await page.locator('#btn-next').click();
}

async function runTests() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();

  console.log('Testing PadiSehat UI...');
  const errors = [];
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('pageerror', err => errors.push('PAGEERROR: ' + err.message));

  // 1. Beranda
  await page.goto('http://localhost:8123/index.html');
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: 'docs/screenshot/beranda-desktop.png' });
  console.log('OK beranda-desktop');

  // Mobile beranda
  const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const mobilePage = await mobileContext.newPage();
  await mobilePage.goto('http://localhost:8123/index.html');
  await mobilePage.waitForLoadState('networkidle');
  await mobilePage.screenshot({ path: 'docs/screenshot/beranda-mobile.png' });
  console.log('OK beranda-mobile');

  // 2. Periksa manual wizard
  await page.goto('http://localhost:8123/periksa-manual.html');
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: 'docs/screenshot/alur-desktop.png' });
  console.log('OK alur-desktop');

  await mobilePage.goto('http://localhost:8123/periksa-manual.html');
  await mobilePage.waitForLoadState('networkidle');
  await mobilePage.screenshot({ path: 'docs/screenshot/alur-mobile.png' });
  console.log('OK alur-mobile');

  // 3. Answer wizard on desktop -> manual result (no photo)
  await answerWizard(page);
  await page.waitForTimeout(1000);
  const resultVisible = await page.locator('#result-area').isVisible();
  console.log('Result area visible (manual):', resultVisible);
  await page.screenshot({ path: 'docs/screenshot/hasil-desktop.png', fullPage: true });
  console.log('OK hasil-desktop');

  // Mobile: answer wizard -> result
  await mobilePage.goto('http://localhost:8123/periksa-manual.html');
  await mobilePage.waitForLoadState('networkidle');
  await answerWizard(mobilePage);
  await mobilePage.waitForTimeout(1000);
  await mobilePage.screenshot({ path: 'docs/screenshot/hasil-mobile.png', fullPage: true });
  console.log('OK hasil-mobile');

  // 4. Verify badge label on panduan page
  await page.goto('http://localhost:8123/panduan.html');
  await page.waitForLoadState('networkidle');
  const badges = await page.locator('.p-badge').allTextContents();
  console.log('Panduan badges:', [...new Set(badges)].join(' | '));

  // 5. Check no console errors
  if (errors.length) console.log('CONSOLE ERRORS:', errors.slice(0, 5));
  else console.log('OK no console errors');

  await browser.close();
  console.log('ALL DONE');
}

runTests().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
