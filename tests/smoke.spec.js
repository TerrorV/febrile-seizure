const { test } = require('@playwright/test');
const { expect, openApp, startFrozenSession } = require('./helpers');

test('loads without errors, shows disclaimer, start is one tap', async ({ page }) => {
  const errors = await openApp(page);
  await expect(page.locator('#btn-start')).toBeVisible();
  await expect(page.locator('#start-disclaimer')).toContainText(/not reviewed/i);
  await startFrozenSession(page);
  await expect(page.locator('#timer-strip')).toBeVisible();
  await page.waitForTimeout(300);
  expect(errors).toEqual([]);
});

test('install and update banners stay hidden on a normal load', async ({ page }) => {
  await openApp(page);
  await expect(page.locator('#install-banner')).toBeHidden();
  await expect(page.locator('#update-banner')).toBeHidden();
});
