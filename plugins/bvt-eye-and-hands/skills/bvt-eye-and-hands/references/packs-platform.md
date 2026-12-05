# Packs for desktop, mobile, remote browsers, canvas and 3D

## Where the browser runs

| Runtime | Good for | How |
|---|---|---|
| Cloud workspace (default) | audits, flows, tests, headless Chromium | all scripts work as they are |
| User's Windows PC | `--headed`, real GPU, Edge (`--channel msedge`), real extensions, Android emulator | same scripts with Node 22+ and Playwright installed |
| Remote browsers | many browsers at once, or a network the workspace cannot reach | `--remote cloudflare` (below), or `--cdp <endpoint>` (or `BVT_CDP`, with `BVT_CDP_HEADERS` for auth). `--connect <ws>` for a Playwright server. |
| Real devices | real Safari, real iPhone/Android browsers | a device service; out of scope for the scripts |

The cloud workspace reaches localhost and whatever its network allow-list permits. Check a site first with `node S/scripts/doctor.mjs --reach <url>`. If it cannot be reached, say so and suggest the user's PC or a remote browser. Do not try other routes.

`--cdp` also works with a Chrome the user started on their PC with a remote debugging port and a separate test profile. Do not point it at their everyday profile.

## Cloudflare Browser Run (remote browser)

A Chromium that runs in Cloudflare's cloud. Use it when this workspace cannot reach a site, to watch a run live, or to replay it later.

1. The user makes an API token with **Browser Rendering - Edit** and sets `CF_ACCOUNT_ID` and `CF_API_TOKEN` (or `CLOUDFLARE_ACCOUNT_ID` / `CLOUDFLARE_API_TOKEN`). Never invent them; never print the token.
2. Test the keys: `node S/scripts/remote.mjs check`
3. Add `--remote cloudflare` to any eye or hands command:
   - `--live-view`: prints a link to watch (and click) the tab while it runs. Anyone with the link can see it until it expires.
   - `--recording`: records the run. After the browser closes, `node S/scripts/remote.mjs recording <sessionId>` saves the events; the dashboard (Browser Run > Runs) replays it.
   - `--keep-alive 600000`: how long an idle browser stays open (ms).
4. `node S/scripts/remote.mjs sessions` lists running remote browsers; `live <sessionId>` prints watch links for one.

How it connects: `wss://api.cloudflare.com/client/v4/accounts/<ACCOUNT_ID>/browser-run/devtools/browser` with `Authorization: Bearer <token>` (Playwright `connectOverCDP`). Any other CDP service: `--cdp <wss url>` plus `BVT_CDP_HEADERS='{"Authorization":"Bearer ..."}'`.

Proven: the real API was reached and fake keys got a clear "refused" message; the success path is proven on a stand-in in the self-test. A real session needs the user's own keys. It has a small free allowance and then costs per browser hour: check Cloudflare's current limits and prices. If the user's own bot protection blocks test traffic, the legit fix is a WAF skip rule for that traffic and Turnstile test keys on staging (safety.md).

## Tauri desktop apps

Test the real desktop app (web page + Rust together) with WebdriverIO. One command sets it up:
`node S/scripts/hands.mjs init-tauri <project> [--apply-rust]` (run where `src-tauri` is; ask the user before `npm install`).

| | Route A: tauri-driver | Route B: embedded driver |
|---|---|---|
| Works on | Windows, Linux | Windows, Linux, macOS |
| App change | none | test builds only, behind an `e2e` cargo feature |
| Extras | none | `browser.tauri.execute()`, `browser.tauri.mock('rust_command')` |
| Run | `cargo build` then `npm run test:e2e` | `npm run build:e2e` then `npm run test:e2e:embedded` |

- `init-tauri` reads Cargo.lock and picks the plugin line: Tauri up to 2.12 → `1.5.1` with WebdriverIO 9; Tauri 2.13+ → `2.0.0-next.1` with WebdriverIO 10 (1.5.1 fails there with a `gtk` link error). It keeps the app's own capabilities and window labels in `src-tauri/tauri.e2e.conf.json`.
- Route B's build copies the built frontend to `dist-e2e`, adds the WDIO frontend plugin there and builds into `src-tauri/target-e2e`. The normal build is never touched. The test plugins are a remote control for the app: never in `default` features, never ship `target-e2e`.
- A flow becomes a desktop test: `hands.mjs codify flow.json e2e/specs/x.e2e.mjs --to wdio`. `goto` steps become comments (the app opens on its start page); fake-API and clock steps are Playwright-only and become comments. A missing env var stops the test with "Set NAME before running this test".
- Linux with no screen: `xvfb-run -a npm run test:e2e`. Before a screenshot, `await browser.pause(300)` (WebKit repaints late).
- Proven here (Linux, Tauri 2.13.0, WebdriverIO 9.33.1 and 10.2.0): both routes pass on a real app, including a Rust command over IPC and a faked Rust command; a normal build contains none of the test plugin. **Not run here: Windows and macOS.** Starter guide: templates/tauri-e2e/README.md.
- Still useful: test the web UI with `--browser webkit` first, because Tauri uses WebKit on macOS and Linux. Native menus, tray, OS dialogs: desktop computer use, if connected.

## Electron desktop apps

Add `--electron <app>` to any eye or hands command and it runs inside the app's own window. `<app>` is the app folder (package.json with `main`), its main `.js` file, or a packaged app's executable.

```bash
node S/scripts/eye.mjs electron --electron ./my-app        # security settings (see audits.md)
node S/scripts/eye.mjs all --electron ./my-app             # electron, errors, a11y, perf
node S/scripts/hands.mjs flow login.json --electron ./my-app
node S/scripts/hands.mjs eval "return await electronApp.evaluate(({ app }) => app.getVersion())" --electron ./my-app
node S/scripts/hands.mjs monkey --electron ./my-app --seconds 20
node S/scripts/hands.mjs codify login.json tests/login.electron.spec.ts --electron
node S/scripts/hands.mjs init-tests . --electron            # adds tests/support/electron.ts
```

- Uses the app's own `electron` package; if it has none, the skill's copy (`npm i --prefix ~/.bvt-eye-and-hands electron`). Missing binary: run `node node_modules/electron/install.js` in that folder.
- No screen on a Linux server: a virtual screen (Xvfb) is started for the run if Xvfb is installed. As root, `--no-sandbox` is added for Chromium.
- In a flow the app opens on its own page: no `goto` needed. A `goto` becomes a reload of the app window. One window, so one user: multi-user flows are refused.
- `eval` and `run` get `electronApp` to run code in the main process (`electronApp.evaluate(({ app, BrowserWindow }) => ...)`).
- Codified tests use `templates/electron.fixture.ts` (gives `page` = first window, and `electronApp`). Name them `*.electron.spec.ts`: the config template runs them once in its `electron` project. Run: `ELECTRON_APP=./my-app npx playwright test --project=electron` (Linux, no screen: `xvfb-run -a ...`).
- Saved login, device and locale options do not apply to an app window. Playwright marks its Electron support experimental, and it does not click native menus or OS dialogs (use desktop computer use for those).
- Proven here (Linux, Electron 45.6.1, Playwright 1.65.2 and 1.63.0): look, errors, a11y, perf, design, visual, memory, resilience, ws, marks and the electron audit inside a real Electron app; a safe app passes and an unsafe one gets HIGH findings; a flow, main-process eval, monkey and a codified `@playwright/test` spec all pass; a packaged-style app (Electron binary renamed, app in `resources/app`) also works. **Not run here: Windows, macOS, installers.**
- A shipped app with the `EnableNodeCliInspectArguments` fuse turned off (a good security setting) cannot be driven: Playwright needs that switch. Test the unpacked build, or a test build with the fuse on.

## Mobile apps (React Native / Expo)

Playwright tests mobile WEB only (device emulation: `--device "iPhone 15"`). It does not drive native screens.

- Mobile web and PWA: use the scripts with `--device`.
- Native screens: hand off to Maestro (free command line, YAML flows, works with an Android emulator on Windows; iOS needs a Mac or a cloud device service). Detox and Appium are alternatives.
- Same journey on web and phone: `hands.mjs codify flow.json app.yaml --to maestro --app com.your.app`. Clicks become `tapOn` by visible text or by `testId` (use the same `testID` in React Native), fills become `tapOn` + `inputText`, checks become `assertVisible`. Values from env vars become Maestro variables (`${TEST_EMAIL}`); a 2FA code becomes `${OTP}` (pass it with `-e OTP=$(node S/scripts/hands.mjs totp TEST_TOTP_SECRET)`). Web-only steps become comments. The YAML is checked, but the test was not run here: run `maestro test app.yaml -e ...` on the user's PC.
- Say clearly: "this part needs a mobile tool" and give the user the flow to run. Do not pretend mobile-web emulation equals the native app.

## Canvas, charts and 3D (three.js games, trading charts)

Locators cannot see inside a canvas. Use these, best first:

1. Test hooks: in dev and test builds expose state, for example `window.__chart.getSeries()` or `window.__game.state`. Then `page.evaluate(() => window.__game.state.score)` and assert data, not pixels.
2. Region screenshots: `page.locator('canvas').screenshot()` plus `toHaveScreenshot` with a tolerance. Freeze time (`page.clock`) and seed random numbers so frames repeat.
3. Vision review: Read the screenshot and judge it (ai-agents.md).

WebGL in headless Chromium: add `--gl` to the scripts (software rendering through SwiftShader). Check it works:
`hands.mjs eval "return await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))" --url <url> --gl`.
Software rendering is slow and looks a little different from a real GPU. Keep one baseline set per runtime, and measure frame rate only on the user's PC.

Rough frame rate: count `requestAnimationFrame` calls for two seconds inside `page.evaluate`.

## PWA

- Offline: load once, `context.setOffline(true)`, reload, expect the offline page.
- Service worker: `context.serviceWorkers()`; wait for `navigator.serviceWorker.ready` in `page.evaluate`.
- Manifest: fetch `/manifest.webmanifest` with the `request` fixture and check name, icons, start_url, display.
