const { test } = require('@playwright/test');
const { expect, openApp, waitReady, startFrozenSession } = require('./helpers');

test('works offline after the first visit, including translations', async ({ page, context }) => {
  await openApp(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  const bgTitle = await page.evaluate(() => I18N.dicts.bg.app.title);

  // Only the service worker may serve files offline: drop the HTTP cache, which
  // phones evict freely, so a missing precache entry fails this test.
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.clearBrowserCache');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  await context.setOffline(true);
  await page.reload();
  await waitReady(page);
  await page.click('#btn-settings');
  await page.click('#settings-lang-row [data-lang="bg"]');
  await expect(page.locator('#app-title')).toHaveText(bgTitle);
  await page.click('.settings-close');
  await startFrozenSession(page);
  await expect(page.locator('#timer-strip')).toBeVisible();
  await context.setOffline(false);
});

test('a new deployment shows the update banner to returning users', async ({ page }) => {
  await openApp(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await expect(page.locator('#update-banner')).toBeHidden();
  // Simulate the message a newly activated worker sends to controlled pages.
  await page.evaluate(() => navigator.serviceWorker.dispatchEvent(
    new MessageEvent('message', { data: { type: 'UPDATE_AVAILABLE' } })));
  await expect(page.locator('#update-banner')).toBeVisible();
});
