# Status of BVT EYE & HANDS (version 1.7, 5 Dec 2026)

Be honest with the user about what is proven and what is not.

## Built and tested (self-test: `node S/scripts/selftest.mjs`)

Tested in the cloud workspace with Node 22 on Playwright 1.65.2 (headless Chromium, Firefox and WebKit) and on Playwright 1.63.0 (Chromium). The exact counts of the last runs are in "Last self-test" below.
Run another browser with `BVT_BROWSER=firefox node S/scripts/selftest.mjs`.

- Real-world conditions on every command: `--network slow3g|3g|4g|offline`, `--cpu 4` (Chromium), `--geo`, `--permissions`; `doctor.mjs --reach <url>`.
- Side-by-side pictures (before, now, changes) when `visual` or `design` finds a change.
- `eye.mjs`: look, marks (numbered picture + stable targets), errors, links, a11y (axe-core and built-in), responsive, seo, security, i18n, perf, consent, visual, design, browsers, ws, memory (with `--heap`), lighthouse, resilience, pwa, map, electron (desktop app security), all; `--cdp`; `--electron` (inside a desktop app window)
- `hands.mjs`: servers, flow (2FA codes, email codes and magic links, several users, race steps, test wallet, `{ "mark": n }` targets, fake API answers / blocked or slow requests / fake time / offline steps, `--data` rows, `--har`, `--repeat`), heal, act (explore by numbers, saves a flow), codify (spec, Electron spec with `--electron`, Maestro YAML with `--to maestro`, WebdriverIO desktop test with `--to wdio`), monkey, run, eval (`electronApp` for the main process), init-tests (`--electron`), init-tauri, totp; saved login reuse; failure evidence with secrets masked; allowed-host guard
- `suite.mjs`, `api.mjs` (check JSON or YAML, codify, learn), `journey.mjs`, `report.mjs`, `sheet.mjs`, `notify.mjs` (send and `--check`), `remote.mjs` (Cloudflare Browser Run), `pw.mjs`, `triage.mjs`, `memory.mjs`, `doctor.mjs`, `freshness-check.mjs`, `with-server.mjs`
- Test-project template on Playwright 1.65.2: isolated retries, `failures` reporter, JUnit with failures only, traces with page structure and screen pictures, Firefox and WebKit projects that run only when named. Also: auth setup, fixtures, seed test, codified specs, wallet fixture, MV3 extension fixture.
- A package installed for the skill (in `~/.bvt-eye-and-hands`) now wins over a global one, so `doctor.mjs`'s install command really switches the Playwright version.

## Proven against real tools here (outside the self-test)

- Test wallet + a real dApp: wagmi 2.22.1 and viem 2.58.10 found the wallet by EIP-6963, connected, got a normal "rejected" error, signed, and sent 1 ETH on Anvil 1.5.1 that was confirmed in a block. Also on Ganache 7.9.2.
- Email codes and magic links: read from Mailpit 1.34.1, with the mail sent over real SMTP.
- `data.mjs` against the real Firebase emulators (firebase-tools 15.38.1, Auth + Firestore): status, seed 2 users and 4 documents, read back with the right types, sign in as a seeded user, clear.
- Tauri desktop tests on a real Tauri 2.13.0 app (Linux, WebdriverIO 9.33.1, tauri-driver 2.2.0, WebKitWebDriver): Route A and Route B both pass, including a Rust command over IPC, a faked Rust command and code run inside the app. `init-tauri --apply-rust` on a clean copy of the app, then `build:e2e`, then both routes: all pass. A normal build contains none of the test plugin (checked in the binary). A flow converted with `codify --to wdio` passes on the app.
- Electron desktop apps (Electron 45.6.1, Linux, Playwright 1.65.2 and 1.63.0): eye look, marks, errors, a11y, perf, design, visual, memory, resilience, ws and the new `electron` security audit inside a real app (a safe app passes; an unsafe one with Node on and isolation off gets 3 HIGH findings); hands flow, main-process eval, monkey; a codified spec passes in `@playwright/test`'s `electron` project; a packaged-style app (renamed binary + `resources/app`) works.
- Tauri route tests also pass on WebdriverIO 10.2.0 (both routes, including the faked Rust command).
- Real outside services reached from here with fake keys, each giving a clear refusal: Telegram (401), Discord (404 unknown webhook), Slack (404), Cloudflare Browser Run API and its CDP endpoint (401).

## Tried and NOT proven

- Real MetaMask with dappwright 2.13.20 (MetaMask 13.56.0). dappwright installed, but it looks up the MetaMask download through GitHub's API, which refused the workspace (rate limit). A workaround (downloading MetaMask directly and placing it by hand) was stopped by the workspace's safety check and was not pursued. The template `metamask.fixture.ts` follows dappwright's own example; run it on the user's PC first.

## Needs the user's own keys or data (code proven, real use not yet)

- `notify.mjs` real sends: the user's Telegram bot token + chat id, Slack or Discord webhook. Run `--check` first.
- `remote.mjs` and `--remote cloudflare`: the user's `CF_ACCOUNT_ID` and `CF_API_TOKEN`. The success path (sessions, live view link, recording) is proven only on a stand-in.
- `journey.mjs` on real events: the user's PostHog project ("Default project") had no events ingested yet. Reads JSON, JSON Lines and SQL results (proven on hand-made events).
- Maestro output: the YAML is checked, but no Maestro run was possible here (no phone or emulator).

## Templates not yet proven on a real app

`flow-edge-cases.json`, `rows-example.csv`, `flow-two-users.json`, `two-actor.spec.ts`, `idor.spec.ts`, `seed-firebase.json`, `tauri-e2e` on Windows and macOS and its CI file, `extension.fixture.ts` with the real wallet extension build, `metamask.fixture.ts`, `github-actions.yml`, `theme-bitvault.json` (fonts and the exact red, blue and green are still empty).

## Known limits

- `eye.mjs memory` and `eye.mjs lighthouse` need Chromium. `eye.mjs browsers` needs Firefox and WebKit installed.
- `eye.mjs pwa` does not check the offline reload on WebKit.
- `--network` (except `offline`) and `--cpu` need Chromium; other browsers run at full speed and say so.
- `mock` / `block` / `delay` act only inside the test browser; a service worker that answers requests itself can bypass them.
- `hands.mjs heal` repairs element targets only. `hands.mjs act` replays every step for each new step, so long sessions get slow.
- `eye.mjs marks` numbers controls in the visible part of the page unless `--full-page`.
- `--to maestro` drops web-only steps (URL checks, waits on web elements) and keeps only the first user of a multi-user flow. `--to wdio` does the same for fake-API, clock and page-change (`goto`) steps.
- Electron: website-only audits are refused with `--electron`; one window, so one user per flow; saved login, device and locale options do not apply; native menus and OS dialogs are not driven; a packaged app with the `EnableNodeCliInspectArguments` fuse off cannot be driven.
- Tauri Route A does not run on macOS (no tauri-driver there). The WDIO Tauri plugin for Tauri 2.13+ is a pre-release (2.0.0-next.1); 1.5.1 works only up to Tauri 2.12.
- WebKit here is Playwright's WebKit build: close to Safari, not the same.

## Not tested here

- Headed mode and Windows (no display here). First run on the PC: `doctor.mjs`, then `selftest.mjs`.
- A real Cloudflare Browser Run session (needs the user's keys). `--cdp` is tested against a local Chromium with a debugging port.
- Tauri and Electron tests on Windows and macOS (no such machines here).
- GitHub release check in `freshness-check.mjs` (GitHub's API refused the workspace).

## Not built yet

1. A real-wallet run that works in the cloud workspace (see "Tried and NOT proven")
2. Active security scanning (ZAP). Left out on purpose here: this skill only reads. For attack tests of your own app, use the BVT SHIELD & HACK skill.
3. Automatic trigger evals with the skill-creator benchmark (prompts in `evals/triggers.md`)

## Last self-test

5 Dec 2026, version 1.7, Playwright 1.65.2: Chromium 85 of 85, Firefox 77 of 77, WebKit 77 of 77 (8 Chromium-only and Electron checks skipped on each). Playwright 1.63.0: Chromium 80 of 80 (the 4 Electron checks skipped there because that run had no Electron; the Electron audit was then run on 1.63 by hand and worked).

## Where the knowledge comes from

- Verified by running it here: everything above marked built, tested or proven, the Playwright 1.63 and 1.65.2 command lines, and the 1.65.2 config option names (read from its type definitions and run).
- From Playwright release notes and vendor pages read on 5 Dec 2026 (not run here): Chrome DevTools MCP abilities, Maestro guidance, Synpress. Cloudflare Browser Run endpoints (CDP, sessions, targets, recordings) from Cloudflare's docs read on 5 Dec 2026; the CDP and sessions endpoints were also reached for real. `@wdio/tauri-service` options from its own package docs (1.5.1 and 2.0.0-next.1). Maestro command names come from Maestro's public docs as known at writing time.
- Firebase emulator REST paths: proven on the real emulators. Telegram, Slack and Discord: endpoints reached for real (refusals only). PostHog event fields: from its public docs.
- Versions: `S/pins.json`, checked against the npm registry on 5 Dec 2026.

## Credits

Replaces the earlier `playwright-browser` wrapper skill. Ideas for dev-server detection and the script runner come from lackeyjb/playwright-skill (MIT). The agent CLI and its skill file are Microsoft's and ship inside Playwright (Apache-2.0); the YAML reader used by `api.mjs` and `codify --to maestro` also ships inside Playwright. axe-core (MPL-2.0), Lighthouse (Apache-2.0), dappwright (Apache-2.0) and Electron (MIT) are optional installs; WebdriverIO and its Tauri service and plugins (MIT) and tauri-driver (Apache-2.0/MIT) are installed per project by `init-tauri`. All code in this folder was written for this skill.
