const { test } = require('@playwright/test');
const { expect, openApp, waitReady } = require('./helpers');

for (const lang of ['es', 'bg']) {
  test(`switching to ${lang} translates start screen and settings, and persists`, async ({ page }) => {
    await openApp(page);
    await page.click('#btn-settings');
    await page.click(`#settings-lang-row [data-lang="${lang}"]`);
    const want = await page.evaluate((l) => {
      const d = I18N.dicts[l];
      return { title: d.app.title, start: d.start.startButton, settings: d.settings.title, clear: d.settings.clearData };
    }, lang);
    await expect(page.locator('#app-title')).toHaveText(want.title);
    await expect(page.locator('.settings-title')).toHaveText(want.settings);
    await expect(page.locator('.settings-clear')).toHaveText(want.clear);

    await page.reload();
    await waitReady(page);
    await expect(page.locator('#btn-start')).toHaveText(want.start);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
  });
}
