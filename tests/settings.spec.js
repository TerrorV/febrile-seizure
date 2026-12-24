const { test } = require('@playwright/test');
const { expect, openApp, waitReady, startFrozenSession } = require('./helpers');

test('child profile persists and can be cleared', async ({ page }) => {
  await openApp(page);
  await page.click('#btn-settings');
  await page.fill('#settings-birth', '2023-06');
  await page.fill('#settings-weight', '14.5');
  await page.click('.settings-close');

  await page.reload();
  await waitReady(page);
  await page.click('#btn-settings');
  await expect(page.locator('#settings-birth')).toHaveValue('2023-06');
  await expect(page.locator('#settings-weight')).toHaveValue('14.5');

  page.once('dialog', (d) => d.accept());
  await page.click('.settings-clear');
  await expect(page.locator('#settings-birth')).toHaveValue('');
  expect(await page.evaluate(() => localStorage.getItem('febrile-seizure-settings'))).toBeNull();
});

test('corrupt saved data does not break the emergency flow', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('febrile-seizure-settings', '{not json'));
  const errors = await openApp(page);
  await startFrozenSession(page);
  await expect(page.locator('#timer-strip')).toBeVisible();
  expect(errors).toEqual([]);
});

test('light theme persists; system theme follows the device', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await openApp(page);
  await page.click('#btn-settings');
  await page.click('#settings-theme-row [data-theme="light"]');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await waitReady(page);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  await page.evaluate(() => setTheme('system'));
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});
