# AGENTS.md — Febrile Seizure Responder

Instructions for coding agents (and humans) working in this repo. Read it fully
before changing anything. `CLAUDE.md` points here.

## What this is

A static, build-free PWA that guides a stressed parent through a child's febrile
seizure: one-tap timer, timed check-in questions, milestone alerts, and an
ambulance handover summary. English, Spanish and Bulgarian. No backend, no build
step, no runtime dependencies. It must keep working offline after the first visit.

Live site (deployed from `main`): https://thankful-pebble-0941e1c10.5.azurestaticapps.net/

## Safety rules — do not break these

1. **Clinical timings are owner decisions.** Current decision (Vladimir, 2026-12-24):
   - 2 min — give prescribed rescue medication if available.
   - **5 min — action point: call 112.**
   - 15 min — explanatory alert: now a *complex febrile seizure*.
   - 30 min — explanatory alert: now *febrile status epilepticus*.
   Do not change thresholds, emergency wording or the emergency number unless the
   owner asks in writing. Record the request in `PLAN.MD` → Owner decisions.
   `tests/timer.spec.js` enforces this.
2. **Never weaken the disclaimer** or imply medical review.
3. **Emergency flow first.** "Start timer now" stays one tap from the start screen.
   No banner, prompt, permission request or setting may block or delay it.
   Permissions (microphone etc.) are requested only from Settings, never during a session.
4. **Medical copy in es/bg is unreviewed.** If you change English medical text,
   update es/bg too and add the key to the FS-14 review list in `PLAN.MD`.
5. **FS-05 (country-specific guidance) is gated.** Research only, no implementation.

## Layout

```
index.html               entry point, banners, service-worker registration, install flow
assets/js/app.js         all app logic + the embedded English dictionary (const EN)
assets/js/i18n.js        I18N.t() helper
assets/i18n/{en,es,bg}.json  translations (en.json is the source for const EN)
assets/css/app.css       styles (semantic colour tokens, light/dark)
sw.js                    service worker: precache list + cache-first fetch
manifest.webmanifest     PWA manifest
tests/                   Playwright end-to-end tests
scripts/check.mjs        static checks (no dependencies)
scripts/sync-en.mjs      copies en.json into const EN
PLAN.MD                  current plan and task status (keep it short)
docs/reviews/            review logs (automated and manual)
docs/history/            archived plans and old notes
engineering/             evidence-labelled concept docs (FS-05)
```

## Invariants (`npm run check` enforces most of them)

- **English is served from `const EN` in app.js, not from en.json.** Edit
  `assets/i18n/en.json`, then run `npm run sync:en`. The check fails if they differ.
- All three locales have the same keys and the same `{placeholders}`.
- Every file the app loads must be in `STATIC_ASSETS` in `sw.js`, or the app breaks offline.
- **Bump `CACHE_NAME` in `sw.js` whenever any shipped file changes.** Installed
  copies keep the old files until you do. (Not enforced, so reviewers check it.)
- `.hidden` is only defined for specific classes in app.css. Check before relying
  on it, or use `style.display`.
- App state is in top-level globals (`elapsed`, `running`, `milestonesFired`,
  `startSession`, `checkMilestones`, …). Tests use them, so rename with care.

## Commands

```bash
npm install                      # once; dev-only (Playwright)
npx playwright install chromium  # once per Playwright version
npm run check                    # static checks, about 1 s
npm test                         # check + full Playwright suite (desktop + mobile Chromium)
PORT=18932 npm test              # use another port if 4173 is busy
npm run serve                    # http://127.0.0.1:4173/
```

## Testing with the Playwright MCP tools

Use them for exploratory checks and screenshots. The suite in `tests/` is the regression gate.

1. Serve the worktree: `python3 -m http.server <port> --bind 0.0.0.0` from the repo root.
   On the engineering node, **port 8765 is taken by the project review viewer**,
   so use e.g. 18931. The OpenClaw Gateway browser reaches the node at
   `http://<node-ip>:<port>/`; get `<node-ip>` from `hostname -I` (it can change).
2. `browser_navigate` to it, then `browser_console_messages` (level `error`). Expect none.
3. You don't need to wait real minutes to drive the timer. Use `browser_evaluate`:
   ```js
   async () => { await startSession(); clearInterval(timerInterval);
     elapsed = 300; checkMilestones(); updateTimerStrip();
     return [document.getElementById('strip-phase').textContent,
             document.getElementById('banner-label').textContent,
             getWaitingPhase().title]; }
   ```
4. Language: `await switchLanguage('bg')`. Theme: `setTheme('light'|'dark'|'system')`.
   Settings: `showSettings()` / `closeSettings()`.
5. Mobile layout: `browser_resize` to 390×844 and take a screenshot.
6. Install banner: dispatch a synthetic `beforeinstallprompt` (see `tests/install.spec.js`).
7. Stop the server when done. A browser test doesn't replace testing on a real phone
   (see `docs/device-testing.md`).

## Workflow

- Work on `develop` (or a short branch off it, via `git worktree add`). `main` is
  the release branch, and **pushing to `main` deploys**. Release only when the owner
  asks or approves (see `RELEASING.md`).
- One task per commit. Put the task id in the message, e.g.
  `fix(FS-08): precache i18n.js`, and update its status in `PLAN.MD` in the same commit.
- Run `npm test` before pushing and report the result (passed/failed counts).
- Review logs go to `docs/reviews/YYYY-MM-DD-<agent>.md`. **Never append reviews to `PLAN.MD`.**
- New work gets the next free `FS-NN` id in `PLAN.MD`, with acceptance criteria.
- Don't commit `node_modules/`, `test-results/` or `playwright-report/`.
- Report what you verified (tests, browser checks) separately from what you only
  inferred. Device behaviour (wake lock, audio, install, speech) needs a real phone.
