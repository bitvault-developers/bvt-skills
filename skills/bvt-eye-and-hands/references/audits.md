# EYE audits

`node S/scripts/eye.mjs <audit> <url> [flags]`. Exit 0 = pass, 1 = problems found, 2 = could not run.
Check many pages with `--sitemap https://site/sitemap.xml` or `--crawl 20` (same site only). Check a logged-in page with `--state login.json`.

| Audit | Fails when | Notes and limits |
|---|---|---|
| `look` | page crashed or status 400+ | First look. Desktop and phone screenshots plus the page structure file. Then Read the PNGs. |
| `marks` | never (it is a look, not a test) | Numbered picture of every visible control (`--full-page` for the whole page) and a JSON map from number to stable target. Warns about controls with no name or label. |
| `errors` | any console error, uncaught error, failed request, 4xx/5xx, http on https | Scrolls once to wake lazy content. A missing favicon counts. |
| `links` | broken link or image, or a `#anchor` with no target | Same site by default. `--external` checks other sites with one light request each. `--pages 30` sets crawl size. |
| `a11y` | serious or critical axe rule, or a focus trap | Uses axe-core (WCAG 2.0/2.1/2.2 A and AA) when installed, else built-in checks. Always does a keyboard Tab walk. Automatic checks cover only part of WCAG. |
| `responsive` | sideways scroll at any size | iPhone SE, iPhone 15, Pixel 7, iPad Mini, 1366, 1920. Counts tap targets under 24px. `--devices "Pixel 7,iPad Mini"`. |
| `seo` | no title, no description, broken JSON-LD, h1 count not 1 | Also: canonical, Open Graph, hreflang, robots.txt, sitemap.xml, llms.txt (optional), thin content. |
| `security` | secret in JS, seed phrase or key in storage, mixed content, unsafe cookie | PASSIVE: reads what every visitor gets. Headers (CSP, HSTS, nosniff, frame rules), cookie flags, storage, own scripts. Own sites only. Not a pentest. |
| `i18n` | wrong `lang`, RTL language without `dir="rtl"`, cut-off text, sideways scroll | `--locales en,hi,ar`. Switch language by URL: `https://site/{locale}/` or `--query lang`. |
| `perf` | over budget | LCP, CLS, TBT, weight, requests, unused JavaScript. Median of `--runs 3`. Lab numbers: compare trends. `--budget file.json` with keys `lcp, cls, tbt, transferKB, requests`. Chromium only for LCP/CLS/TBT. |
| `consent` | trackers before a choice, or after reject; accept without reject | Three fresh visits: before, accept, reject. Evidence, not legal advice. |
| `visual` | more than `--max-diff 0.2` percent of pixels changed, or page size changed | On a change it also writes one side-by-side picture: before, now, changes in red (Read that one). First run saves baselines in `.bvt-eye-hands/baselines/`. `--mask ".price,.clock"` hides moving parts. `--update` after an intended change. Baselines differ per machine: compare on the same runtime. |
| `design` | page differs from the design image by more than `--max-diff 8` percent, or more than `--max-off 15` percent of colour uses are outside the theme | `--ref design.png` (PNG export of the frame; `--ref-scale 2` for a 2x export) compares pixels at the same size. `--theme theme.json` (or `--theme bitvault`) checks colours, fonts and text sizes in use. With neither, it lists what the page uses, to build a theme file. |
| `browsers` | an uncaught error only in some browsers, sideways scroll in one, fewer buttons / inputs / links in one, much less text in one, an image that does not show | Chromium, Firefox and WebKit (Safari's engine) in the same window size. Pixel difference is a warning only (fonts differ), unless `--strict`. Needs the other browsers installed (`doctor.mjs`). `--browsers chromium,webkit`, `--viewport 390x844`. |
| `ws` | no WebSocket, socket error, socket closed early, reconnect loop, too few messages, long silence, broken JSON | Watches `--seconds 10`. `--min-messages 10`, `--max-gap 5000` (ms). Lists message kinds and rates. `--allow-none` for pages that may have no feed. |
| `memory` | memory still held after clean-up grows more than `--max-growth-mb 3` and keeps rising; or elements / listeners only grow | Chromium only. On a leak it also lists the code (function, file, line) that allocated the memory still held. `--heap` adds two heap snapshots: which kinds of objects grew and how many removed page elements are still held (detached); more than 50 new detached elements fails. Default: lets the page run `--rounds 8` x `--interval 2000` ms (finds leaks from live feeds and timers). `--flow round.json` repeats steps instead (open and close a dialog, switch tabs). |
| `lighthouse` | only when `--min-perf`, `--min-a11y`, `--min-bp`, `--min-seo` are given and a score is lower | Optional package, Node 22+. Phone profile by default, `--desktop` for desktop. Writes the full HTML report. Public pages only (no saved login). |
| `resilience` | the page throws or goes blank when the API answers 500, when the API is slow, or when the network drops | Three fresh visits with faults injected in the browser only (nothing is sent to the server that a normal visit would not send). Warns when there is no error message or no loading sign. Screenshots show what the user would see. |
| `pwa` | no manifest, missing name / start_url / display / 192 and 512 icons, icon does not load, no service worker, reload fails offline | Only for apps meant to be installable. |
| `map` | a page cannot load or answers 5xx | Follows same-site links (`--crawl 30`) and lists each page's forms, fields and buttons. `--flows <dir>` writes a draft flow per form. `--remember` saves routes to the app memory. With `--state login.json` it maps the logged-in area. |
| `electron` | a HIGH finding: Node on in the page, isolation off, web security off, insecure content allowed, Node reachable from the page, an Electron line without security fixes | Needs `--electron <app>`. Reads every window's real settings from the main process, lists the functions the preload gives the page (`window.bvt.greet()` and so on: each is a door into the app), checks the page's CSP, and makes one harmless test: does `window.open()` create a new app window. Not covered: fuses, signing, auto-update, the IPC handlers' own code. |
| `all` | any of: errors, a11y, seo, security, responsive, perf, links (with `--electron`: electron, errors, a11y, perf) | One scoreboard. Then open the FAIL reports. |

Desktop apps: with `--electron` these audits run inside the app window: look (one window picture), marks, errors, a11y, perf, design, visual, memory, resilience, ws, electron. Website-only audits (links, seo, security, responsive, consent, pwa, map, browsers, lighthouse, i18n) are refused with a clear message; run them on the app's web build URL instead.

## New in 1.9

| Audit | What it checks | Notes |
|---|---|---|
| `leaks` | seed phrases (12-24 BIP-39 words in a row), private keys (PEM, 64-hex next to a key-like name), AWS, Stripe, GitHub, Slack, Telegram, Anthropic, OpenAI, SendGrid secrets in localStorage, sessionStorage, IndexedDB, script-readable cookies, every script and JSON response, the console and request URLs. Login tokens in storage and Firebase web keys are NOTE | values are masked; a transaction hash is not a key. Offline: `eye.mjs leaks --har recording.har` |
| `dpdp` | the consent check made stricter for India's DPDP Rules: no tracker before a choice, a privacy-notice link on the first screen, Reject next to Accept, no tracker or third-party cookie after Reject, a "cookie settings / withdraw" control, page language | evidence, not legal advice; notice and consent duties apply from about May 2027 |
| `zap` | OWASP ZAP baseline: a passive scan of your own site (headers, cookies, info leaks), High/Medium/Low counts and the HTML report | needs Docker; without it, it prints the command and `templates/zap-baseline.yml` (GitHub Action) |

## Real-world conditions (any audit)

`--network slow3g|3g|4g|offline` (or `down/up/latency` like `1000/500/200` in kbit/s and ms) and `--cpu 4` (4 times slower) slow the browser down; Chromium only, except `offline`. Use them with `perf`, `look`, `resilience`, `ws` and flows to see the app the way a user on a cheap phone and a weak mobile network sees it. The perf report says when it was slowed down. `--geo 28.61,77.21` sets the location; `--permissions notifications,clipboard-read` grants permissions.

## Reading results

- The command prints the short Markdown report. The JSON next to it has everything (all nodes, all URLs).
- `[HIGH]` in security: tell the user at once. A seed phrase or private key in browser storage or in a JS file is urgent.
- A Google/Firebase web API key in JS is normal. Rules and key restrictions protect it, not secrecy.
- Missing security headers are warnings: list them with the fix (which header to add).
- For a11y, group by rule and give one example per rule, not every node.

## What these audits do not do

- Heap snapshots (which object holds the memory) and CPU profiles: see ai-agents.md (Chrome DevTools MCP). `eye.mjs memory` says that it leaks and which code allocated it.
- Active security scans (ZAP and similar): not included. Passive checks only.
- Real screen-reader runs, real Safari, real phones.
