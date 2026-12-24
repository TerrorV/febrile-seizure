# Device testing checklist (FS-13)

Automated tests run in desktop and mobile-emulated Chromium. They can't prove
install, wake lock, audio or iOS behaviour. Do these on real phones before a release.
Record results in `docs/reviews/YYYY-MM-DD-device-test.md`, with device, OS and browser versions.

| # | Check | iPhone Safari | Android Chrome |
|---|-------|---------------|----------------|
| 1 | Fresh visit: no "new version" banner; Start is visible without scrolling | | |
| 2 | Install: Android shows Install → native prompt; iOS shows "Share → Add to Home Screen" hint | | |
| 3 | Installed app opens full-screen from the home-screen icon | | |
| 4 | Airplane mode → open installed app → Start works; switch to BG/ES works | | |
| 5 | Screen stays on for 6+ minutes during a session (wake lock) | | |
| 6 | Sounds: 2-min chime, 5-min alarm, 15/30-min alarm audible with the phone not muted | | |
| 7 | 5-min alert says call 112; 15/30-min alerts explain the state | | |
| 8 | Breathing tap counter: 15-s window, result shown | | |
| 9 | "Stopped" → post-seizure questions → summary → Share/copy works | | |
| 10 | Settings: age/weight saved after reload; Clear saved data works | | |
| 11 | Theme: light/dark readable outdoors; System follows phone appearance | | |
| 12 | New deployment: returning user sees "new version" banner, Reload picks it up | | |

Tip: to check timings quickly without waiting, open the site in desktop Chrome
DevTools device mode and use the console commands in `AGENTS.md`.
