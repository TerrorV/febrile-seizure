// Child age is stored as a birth month so it stays current (owner request 2026-12-24).
const { test } = require('@playwright/test');
const { expect, openApp, waitReady, startFrozenSession } = require('./helpers');

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-24T10:00:00'));
});

test('age is calculated from the birth month and shown in settings', async ({ page }) => {
  await openApp(page);
  await page.click('#btn-settings');
  await page.fill('#settings-birth', '2024-07');
  await expect(page.locator('#settings-age-now')).toHaveText('Age today: 2 years, 5 months');
  await page.fill('#settings-birth', '2026-11');
  await expect(page.locator('#settings-age-now')).toHaveText('Age today: 1 month');
  await page.fill('#settings-birth', '2025-12');
  await expect(page.locator('#settings-age-now')).toHaveText('Age today: 1 year');
});

test('age updates automatically as time passes', async ({ page }) => {
  await openApp(page);
  await page.click('#btn-settings');
  await page.fill('#settings-birth', '2024-07');
  await page.click('.settings-close');
  await page.clock.setFixedTime(new Date('2027-08-02T10:00:00'));
  await page.reload();
  await waitReady(page);
  await page.click('#btn-settings');
  await expect(page.locator('#settings-age-now')).toHaveText('Age today: 3 years, 1 month');
});

test('Bulgarian age wording', async ({ page }) => {
  await openApp(page);
  await page.evaluate(() => switchLanguage('bg'));
  expect(await page.evaluate(() => [formatAge({ years: 2, months: 5 }), formatAge({ years: 1, months: 1 })]))
    .toEqual(['2 години и 5 месеца', '1 година и 1 месец']);
});

test('age and weight appear in the ambulance handover text', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('febrile-seizure-settings',
    JSON.stringify({ birthMonth: '2024-07', weight: 14.5 })));
  await openApp(page);
  await startFrozenSession(page);
  await page.evaluate(() => { elapsed = 200; buildSummary(200); });
  const script = page.locator('#ambulance-script');
  await expect(script).toContainText('My child is 2 years, 5 months old.');
  await expect(script).toContainText('They weigh about 14.5 kg.');
  await expect(script).not.toContainText('<strong>');
});

test('an old saved age (years only) still works and is replaced by a birth month', async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem('febrile-seizure-settings', JSON.stringify({ age: 3 }));
      sessionStorage.setItem('seeded', '1');
    }
  });
  await openApp(page);
  expect(await page.evaluate(() => childAgeText())).toBe('3 years');
  await page.click('#btn-settings');
  await expect(page.locator('#settings-age-now')).toContainText('Saved age: 3 years');
  await page.fill('#settings-birth', '2023-06');
  await page.click('.settings-close');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('febrile-seizure-settings')));
  expect(saved.birthMonth).toBe('2023-06');
  expect(saved.age).toBeUndefined();
});

test('future or over-18 birth months are rejected', async ({ page }) => {
  await openApp(page);
  expect(await page.evaluate(() => [parseBirthMonth('2027-01'), parseBirthMonth('2008-12'), parseBirthMonth('garbage')]))
    .toEqual([null, null, null]);
});
