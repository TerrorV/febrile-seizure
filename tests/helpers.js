// Shared helpers. App state lives in top-level globals (elapsed, startSession,
// checkMilestones, I18N, …), so tests drive the timer directly instead of waiting
// real minutes.
const { expect } = require('@playwright/test');

async function waitReady(page) {
  await page.waitForFunction(() => typeof startSession === 'function' && typeof I18N !== 'undefined');
}

/** Opens the app and returns a live array of page errors / console errors. */
async function openApp(page, path = '/') {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(path);
  await waitReady(page);
  return errors;
}

/** Start a session and freeze the real clock so tests control `elapsed`. */
async function startFrozenSession(page) {
  await page.click('#btn-start');
  await page.evaluate(() => clearInterval(timerInterval));
}

/** Jump the timer to `seconds` and return what the user would see. */
async function timerAt(page, seconds) {
  return page.evaluate((t) => {
    elapsed = t; checkMilestones(); updateTimerStrip();
    const strip = document.getElementById('strip-timer');
    return {
      phase: document.getElementById('strip-phase').textContent,
      warn: strip.classList.contains('phase-warn'),
      alert: strip.classList.contains('phase-alert'),
      banner: document.getElementById('banner-label').textContent,
      waitingTitle: getWaitingPhase().title,
      ticks: [...document.querySelectorAll('#milestone-bar .ms-tick.reached')].map((e) => e.id.replace('ms-tick-', '')),
    };
  }, seconds);
}

const t = (page, key) => page.evaluate((k) => I18N.t(k), key);

module.exports = { expect, openApp, waitReady, startFrozenSession, timerAt, t };
