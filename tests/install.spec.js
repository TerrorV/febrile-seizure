const { test, devices } = require('@playwright/test');
const { expect, openApp, waitReady, startFrozenSession } = require('./helpers');

const firePrompt = (page) => page.evaluate(() => {
  window.__prompted = 0;
  const e = new Event('beforeinstallprompt', { cancelable: true });
  e.prompt = () => { window.__prompted++; return Promise.resolve(); };
  e.userChoice = Promise.resolve({ outcome: 'accepted' });
  window.dispatchEvent(e);
});

test('Install opens the browser install prompt', async ({ page }) => {
  await openApp(page);
  await firePrompt(page);
  await expect(page.locator('#install-banner')).toBeVisible();
  await page.click('#btn-install');
  await expect(page.locator('#install-banner')).toBeHidden();
  expect(await page.evaluate(() => window.__prompted)).toBe(1);
});

test('"Not now" hides the banner and remembers it', async ({ page }) => {
  await openApp(page);
  await firePrompt(page);
  await page.click('#btn-install-dismiss');
  await expect(page.locator('#install-banner')).toBeHidden();
  await page.reload();
  await waitReady(page);
  await firePrompt(page);
  await expect(page.locator('#install-banner')).toBeHidden();
});

test('install banner never appears during an active session', async ({ page }) => {
  await openApp(page);
  await startFrozenSession(page);
  await firePrompt(page);
  await expect(page.locator('#install-banner')).toBeHidden();
});

test('iOS gets add-to-home-screen instructions and Start still works', async ({ browser }) => {
  const iphone = devices['iPhone 13'];
  const context = await browser.newContext({
    userAgent: iphone.userAgent, viewport: iphone.viewport, deviceScaleFactor: iphone.deviceScaleFactor,
    isMobile: true, hasTouch: true,
  });
  const page = await context.newPage();
  await openApp(page);
  await expect(page.locator('#install-banner')).toBeVisible();
  await expect(page.locator('#install-text')).toHaveText(await page.evaluate(() => I18N.t('install.iosHint')));
  await expect(page.locator('#btn-install')).toBeHidden();
  await startFrozenSession(page);
  await expect(page.locator('#install-banner')).toBeHidden();
  await context.close();
});
