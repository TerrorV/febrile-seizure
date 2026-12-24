// Owner decision 2026-12-24: 5 min is the call-112 action point; 15 min (complex
// febrile seizure) and 30 min (febrile status epilepticus) explain the state.
const { test } = require('@playwright/test');
const { expect, openApp, startFrozenSession, timerAt, t } = require('./helpers');

for (const lang of ['en', 'es', 'bg']) {
  test(`milestones at 2 / 5 / 15 / 30 min (${lang})`, async ({ page }) => {
    await openApp(page);
    await page.evaluate((l) => switchLanguage(l), lang);
    await startFrozenSession(page);

    let s = await timerAt(page, 60);
    expect(s.ticks).toEqual([]);
    expect(s.alert).toBe(false);

    s = await timerAt(page, 150);
    expect(s.ticks).toEqual(['2min']);
    expect(s.warn).toBe(true);
    expect(s.phase).toBe(await t(page, 'timer.phaseMedication'));

    s = await timerAt(page, 299);
    expect(s.ticks).toEqual(['2min']);
    expect(s.alert).toBe(false);

    s = await timerAt(page, 300);
    expect(s.ticks).toEqual(['2min', '5min']);
    expect(s.alert).toBe(true);
    expect(s.phase).toBe(await t(page, 'timer.phaseCall'));
    expect(s.banner).toBe(await t(page, 'milestones.5min.label'));
    expect(s.waitingTitle).toBe(await t(page, 'waiting.phase2.title'));

    s = await timerAt(page, 900);
    expect(s.ticks).toEqual(['2min', '5min', '15min']);
    expect(s.phase).toBe(await t(page, 'timer.phaseComplex'));
    expect(s.banner).toBe(await t(page, 'milestones.15min.label'));

    s = await timerAt(page, 1800);
    expect(s.ticks).toEqual(['2min', '5min', '15min', '30min']);
    expect(s.phase).toBe(await t(page, 'timer.phaseStatus'));
    expect(s.banner).toBe(await t(page, 'milestones.30min.label'));
  });
}

test('the call instruction is at 5 minutes everywhere in the UI', async ({ page }) => {
  await openApp(page);
  const copy = await page.evaluate(() => ({
    urgent: I18N.t('information.urgent'),
    five: I18N.t('milestones.5min.label') + ' ' + I18N.t('milestones.5min.text'),
    fifteen: I18N.t('milestones.15min.label'),
    waiting: I18N.t('waiting.phase2.body'),
  }));
  expect(copy.urgent).toMatch(/5 minutes/);
  expect(copy.five).toMatch(/5 minutes/);
  expect(copy.five).toMatch(/112/);
  expect(copy.waiting).toMatch(/5 minutes/);
  expect(copy.fifteen).not.toMatch(/call/i); // 15 min explains the state, it is not the action point
});

test('restart clears all milestone ticks', async ({ page }) => {
  await openApp(page);
  await startFrozenSession(page);
  await timerAt(page, 1800);
  await page.evaluate(() => restart());
  await expect(page.locator('#milestone-bar .ms-tick.reached')).toHaveCount(0);
});
