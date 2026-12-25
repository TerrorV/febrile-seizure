# Febrile Seizure Emergency Guide

Simple static emergency guide app for febrile seizure response. Online version can be found at https://thankful-pebble-0941e1c10.5.azurestaticapps.net/

## File structure

```
febrile-seizure/
├── index.html                          # Canonical entry point (HTML shell)
├── manifest.webmanifest                # PWA manifest
├── sw.js                               # Service worker (offline caching, updates)
├── assets/
│   ├── css/
│   │   └── app.css                     # All application styles
│   ├── js/
│   │   ├── app.js                      # Application logic (timer, questions, summary)
│   │   └── i18n.js                     # Translation helper (I18N.t)
│   ├── i18n/
│   │   ├── en.json                     # English translation dictionary
│   │   ├── es.json                     # Spanish translation dictionary
│   │   └── bg.json                     # Bulgarian translation dictionary
│   └── icons/
│       ├── favicon.svg                 # Site favicon
│       ├── icon-192.png                # PWA icon (192×192 placeholder)
│       └── icon-512.png                # PWA icon (512×512 placeholder)
├── docs/README.md                     # Documentation index
├── docs/reviews/                       # Review logs (never in PLAN.MD)
├── docs/history/                       # Archived plan history
├── docs/device-testing.md              # Real-phone release checklist
├── engineering/                        # Evidence-labelled engineering concepts
├── AGENTS.md / CLAUDE.md               # Rules for coding agents (read first)
├── PLAN.MD                             # Current plan, decisions and task status
├── package.json, playwright.config.js  # Dev-only test tooling (not a build step)
├── tests/                              # Playwright end-to-end tests
├── scripts/check.mjs, sync-en.mjs      # Static checks; sync en.json into app.js
├── PLAN-FS-01-baseline.md              # Baseline audit findings
├── FS-02-trigger-timing-misalignment.md # Question timing fixes
├── FS-03-button-color-inversion.md     # Button color semantics
└── FS-04-sound-notifications.md        # Sound notification feature
└── .github/workflows/
    ├── azure-static-web-apps-thankful-pebble-*.yml  # Deploy on push to main
    └── test.yml                        # npm test on develop and PRs
```

## Development

```bash
npm install && npx playwright install chromium   # once
npm test                                          # static checks + Playwright (desktop + mobile)
npm run serve                                     # http://127.0.0.1:4173/
```

English text lives in `assets/i18n/en.json` and is copied into `assets/js/app.js` with `npm run sync:en`. See `AGENTS.md` for the rules.

## Local files

- `index.html`: site entry point and canonical source (used for deployment)

## Deploy to Azure Static Web Apps

1. Create an Azure Static Web App in the Azure Portal.
2. In the Static Web App, open **Manage deployment token** and copy the token.
3. In GitHub, open this repo settings and add a repository secret:
   - Name: `AZURE_STATIC_WEB_APPS_API_TOKEN`
   - Value: deployment token from Azure
4. Push to `main`.

The workflow file at `.github/workflows/azure-static-web-apps-thankful-pebble-0941e1c10.yml` deploys the app automatically.

## Translation file format

All user-visible strings live in `assets/i18n/*.json`. Each language file is a flat hierarchy of dot-accessible keys.

**Structure:**
```json
{
  "namespace": {
    "key": "Display text",
    "nested": {
      "key": "Text with {placeholder} interpolation"
    }
  }
}
```

**Rules:**
- Every language file must share the same key hierarchy.
- Keys may contain `{name}` placeholders; the JS `I18N.t()` function performs simple string replacement.
- Missing keys fall back to the raw key string (visible as-is in English), so you can add a new language by copying `en.json` and translating values.
- English (`en.json`) is the fallback language.

To add a new language: copy `en.json` to `assets/i18n/<code>.json`, translate all values, and register the file in `index.html`'s `<script>` block.

## PWA behavior

The app is a Progressive Web App that can be installed from a phone's home screen.

**What gets cached:**
- `index.html`, `assets/css/app.css`, `assets/js/app.js`, `assets/js/i18n.js`
- `assets/i18n/*.json`, `assets/icons/*`
- `manifest.webmanifest`

**Cache updates:**
- The service worker (`sw.js`) serves cached assets first and refreshes its versioned cache when a new worker installs.
- When a new version is deployed, the service worker updates in the background and shows a small "New version available" banner with a reload button.
- Users can skip the update via the skip-wait button.

**Offline mode:**
- After the first successful visit, the entire app works offline.
- Saved settings and profile data (localStorage) persist offline.
- No network is required during an active seizure timer.

## Saved data behavior

Settings and child profile data are stored in `localStorage` under namespaced keys.

**What is stored:**
- `febrile-seizure-settings` — language preference, theme mode, and child age/weight with an update timestamp.
- `febrile-seizure-settings-version` — settings schema version.

**Schema versioning:**
- The app records schema version 1 separately. Existing settings without a version are retained and stamped with the current version; malformed settings are cleared.

**Privacy:**
- All data stays on the user's device. Nothing is sent to any server.
- The settings panel shows a consent line: "Stored only on this device."
- A "Clear saved data" button removes all stored settings and profile data.

## Recent fixes

- **2026-11-18** — `sw.js`: removed duplicate `activate` event listener that caused redundant cache cleanup and `clients.claim()` calls.
- **2026-11-17** — `assets/js/app.js`, `index.html`: added `id` attributes to milestone tick elements (`ms-2min`, `ms-15min`, `ms-30min`) and replaced index-based `querySelectorAll` selectors with `getElementById` for clearer targeting. `a11y`: added `aria-label` to showQuestion button rendering so screen readers announce each option's text.
- **2026-11-06** — `assets/js/app.js`: fixed wake-lock release handle; `startSession()` now stores the returned lock object so `seizureStopped()` can release it. `summary.subtitle` localization wired to `I18N.t()`.

## Project records

- [Development plan and gated workstreams](PLAN.MD)
- [FS-05 concept: country-specific emergency guidance](engineering/FS-05-regional-guidance.md) — evidence-gated proposal; no clinical threshold or implementation is approved.
- [Documentation index](docs/README.md)
