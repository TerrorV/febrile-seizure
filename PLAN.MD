# Febrile Seizure Responder — Plan

Status as of **2026-12-24**. Keep this file short: status, decisions, tasks.
Review logs go to [`docs/reviews/`](docs/reviews/). The previous plan, with its
full history, is in [`docs/history/PLAN-archive-2026-12-24.md`](docs/history/PLAN-archive-2026-12-24.md).
Agent rules: [`AGENTS.md`](AGENTS.md).

## Goal

A lightweight, offline-first, multilingual PWA that helps a stressed parent time
and handle a child's febrile seizure, and hand clear information to the ambulance
crew. Emergency flow first; everything else stays out of its way.

## Status

**Built (phases 1–6 of the archived plan):** a single source of truth (HTML/CSS/JS
split), a settings screen, EN/ES/BG translations, light/dark/system themes, a saved
child profile (age, weight) with clear-data, PWA manifest and offline service
worker, screen wake lock, sound alerts (FS-04), corrected question timings (FS-02),
button colour semantics (FS-03), an optional "what is a febrile seizure" panel
(NHS-based), and the ambulance handover summary and share.

**Not release-ready yet:** needs real-device testing (FS-13) and clinical/language
review of the ES/BG copy (FS-14).

## Owner decisions

| Date | Decision |
|------|----------|
| 2026-11-02 | Blank 192/512 PWA icons are accepted placeholders; final artwork later (FS-15). |
| 2026-12-10 | Country-specific guidance is a gated idea (FS-05); no implementation until researched and reviewed. |
| 2026-12-24 | **Timing model:** 5 min is the action point (call 112). The 15-min (complex febrile seizure) and 30-min (febrile status epilepticus) alerts *explain the state*; they are not the call trigger. 15 min is the definition of a complex febrile seizure. |

## Tasks

### Done 2026-12-24

- [x] **FS-06 — 5-minute action point.** New 5-min alarm, timer phase "Call 112 now",
  waiting card and progress tick. The 15/30-min alerts were reworded to explain the
  state. All three languages. *Accept:* the timer, waiting screen and info panel all
  say to call at 5 min. ✅ `tests/timer.spec.js`
- [x] **FS-07 — Real install flow.** `beforeinstallprompt` → our banner → native
  prompt. iOS gets "Share → Add to Home Screen" instructions. "Not now" is remembered.
  Never shown during a session. ✅ `tests/install.spec.js`
- [x] **FS-08 — Offline fix.** `assets/js/i18n.js` was not precached, so an installed
  app opened offline could fail to load once the browser cache was evicted. The
  static check now verifies every loaded asset is precached.
  ✅ `tests/offline.spec.js` (fails without the fix)
- [x] **FS-09 — Untranslated UI.** The settings panel and the install/update banners
  were always in English. A generic `data-i18n` pass now translates them. The
  embedded English dictionary is now an exact copy of `en.json`
  (`npm run sync:en`, enforced by `npm run check`). ✅ `tests/i18n.spec.js`
- [x] **FS-10 — False "new version" banner.** First-time visitors saw "A new version
  is available". It now shows only when an older version was running.
  ✅ `tests/smoke.spec.js`, `tests/offline.spec.js`
- [x] **FS-11 — Stale deploy workflow removed.** `azure-static-web-apps-happy-smoke-*.yml`
  targeted an empty Azure app.
- [x] **FS-12 — Agent readiness.** `AGENTS.md` / `CLAUDE.md`, static checks, a
  Playwright suite (36 tests, desktop and mobile Chromium), a CI workflow on
  `develop`/PRs, a device checklist, and this plan rewrite.
- [x] Closed: the Oct 31 console warnings (`index.js:1583`,
  `web-client-credentials-overrides.js.map`) don't reproduce in a clean Chromium
  profile. They come from a browser extension (password manager), not app code.

- [x] **FS-19 — Age from birth month.** Settings asks for birth month and year
  instead of age in years. The age is calculated each time, so it stays current
  ("2 years, 5 months"). It's shown in settings and now included, with weight, in
  the ambulance handover text and the shared report. Before this, age and weight
  were saved but never used. Old saved ages (years) still work until a birth month
  is entered. Also fixed: the handover text showed literal `<strong>` tags.
  ✅ `tests/age.spec.js`

### Open

- [ ] **FS-13 — Real-device testing.** Run [`docs/device-testing.md`](docs/device-testing.md)
  on iPhone Safari and Android Chrome. Needs a person with the phones.
  *Accept:* all 12 rows pass on both, results in `docs/reviews/`.
- [ ] **FS-14 — ES/BG clinical and language review.** A fluent reviewer with clinical
  knowledge checks the medical copy: `information.*`, `waiting.*`, `milestones.*`
  (including the new 5/15/30-min wording), `banners.*`, `questions.*`.
  *Accept:* changes applied, reviewer and date recorded.
- [ ] **FS-15 — Final icon artwork.** Owner provides or approves art; replace
  `icon-192.png` / `icon-512.png` and bump the cache.
- [ ] **FS-16 — Release.** Merge `develop` → `main` per `RELEASING.md` once the owner approves.
- [ ] **FS-05 — Country-specific guidance (gated).** FS-05-00 evidence review →
  FS-05-01 qualified review → FS-05-02 requirements → FS-05-03 proposal. See
  [`engineering/FS-05-regional-guidance.md`](engineering/FS-05-regional-guidance.md).
  With the 2026-12-24 decision the app has a single 5-min action point. Regional
  work would only change it if a jurisdiction's guidance clearly differs.

### Proposed — voice (needs owner go-ahead)

**Rule for any permission (owner, 2026-12-24): never ask during an emergency.**
Voice features are switched on in Settings ahead of time, and any permission prompt
happens there. During a session the app only checks permission state silently
(`navigator.permissions.query`). If it isn't granted, it falls back to tap and text
with no prompt. Text-to-speech needs no permission. Microphone persistence must be
verified per platform in FS-13: Android Chrome / installed PWA keeps "Allow" for the
site; iOS home-screen apps may ask again after relaunch.


- [ ] **FS-17 — Spoken announcements (text-to-speech).** Speak milestone alerts and
  question prompts with the browser's built-in `speechSynthesis`. That needs no
  server and usually works offline with on-device voices. Settings toggle (on by
  default?), language-matched voice, short phrases, and the chime still plays before
  speech. *Risks:* Bulgarian voices may be missing on some Android/iOS devices; fall
  back to chime + text. iOS only speaks after a user tap, and the Start tap covers that.
  *Accept:* announcements are heard in EN/ES/BG on both test phones, with a silent
  fallback when no voice exists.
- [ ] **FS-18 — Voice answers for simple questions.** Answer yes/no and short-choice
  questions ("still seizing?", "breathing?", "lips blue?") by voice; tap stays
  available. Option A: browser `SpeechRecognition` (Chrome/Android, Safari iOS 14.5+).
  Easy, but usually needs internet, so it isn't guaranteed during an emergency
  offline. Option B: on-device recognition with a small keyword-spotting model in
  WebAssembly (e.g. Vosk). Works offline, but model files are tens of MB per
  language, and Bulgarian model availability must be checked. Needs: microphone
  permission requested only from Settings before a session, never during an emergency;
  use voice capture only when permission is already granted; a fixed vocabulary per question
  ("yes/no/да/не/sí"); read-back confirmation for danger answers; a noise-tolerant
  design (crying child). *Accept:* defined after a short spike comparing A and B on the test phones.

## Future ideas (not scheduled)

- Age-aware breathing-rate interpretation (now possible: age in months is known when a birth month is saved).
- Optional caregiver notes; generic illness-timeline mode (local only).
- Smartwatch onset detection for children with epilepsy.
- Larger-text / screen-reader accessibility pass.
- Analytics only with explicit privacy expectations.
