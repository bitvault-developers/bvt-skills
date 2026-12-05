---
name: bvt-eye-and-hands
description: "BVT EYE & HANDS: see and operate a browser. Test, audit and automate your own websites, web apps, Electron and Tauri desktop apps, exchange UI, wallet extension, dApps and APIs with Playwright: screenshots, errors, accessibility, speed, links, SEO, security, design, visual and cross-browser diff, live feeds, memory leaks, login, 2FA, email-code and multi-user flows, reports, and auto-repair of failing tests. Use to test a site or automate a browser."
---

# BVT EYE & HANDS

EYE = look at a page and judge it. HANDS = click, type and run flows. Both run headless by default.
`S` below means the folder that holds this SKILL.md. Write absolute paths: shell variables do not carry between commands.

## Start here (run these, do not rebuild them)

```bash
node S/scripts/doctor.mjs                      # once per session: is Playwright ready?  (--reach <url>: can this machine open the site?)
node S/scripts/hands.mjs servers               # which dev servers run on this machine
node S/scripts/eye.mjs look <url>              # screenshots (desktop + phone) + page structure + error counts
node S/scripts/eye.mjs marks <url>             # numbered picture of every control; each number = a stable target
node S/scripts/eye.mjs all <url>               # full check: errors, a11y, seo, security, responsive, perf, links
node S/scripts/hands.mjs flow steps.json --url <base>   # do a task step by step, with failure evidence
node S/scripts/report.mjs --pdf                # one HTML + PDF evidence pack from everything that ran
node S/scripts/suite.mjs run suite.json        # a whole app in one go; tells what changed since the last run
```

Every script has `help`. Run a script; do not read its source unless it fails. Reports are short Markdown plus JSON in `./eye-hands-out/`.
After `eye look`, `responsive`, `i18n`, `visual`, `design` and `browsers`, judge the screenshots by eye. Many screenshots: `sheet.mjs <folder>` puts them in ONE image, then Read that one (far fewer tokens). That is the EYE.

## Pick the mode

| The user wants | Mode | Do this |
|---|---|---|
| "Check / audit / test my site" | A. Audit | `eye.mjs all <url>`, then single audits for each FAIL, then `report.mjs` |
| "Check the whole app" / every night / before a release | A2. Suite | `suite.mjs init <url>`, edit `suite.json`, `suite.mjs run suite.json` (references/suite-and-auto.md) |
| "Find bugs I did not think of" | A3. Auto-explore | `eye.mjs map` (pages, forms, draft flows), `hands.mjs monkey` (random safe clicking), `eye.mjs resilience` (API down, slow, offline) |
| "Does it look right?" / "Does it match the design or theme?" | B. Vision | `eye.mjs look` / `responsive` / `design`, then Read the screenshots |
| A task: log in, fill a form, place a test order | C. Flow | write a steps JSON, run `hands.mjs flow` (references/flows.md) |
| Two users at once (maker and taker, admin and user) | C2. Multi-user flow | the same flow file with `actors` (references/flows.md) |
| Poke around an unknown page | D. Explore by numbers | `hands.mjs act start <url>`, Read the numbered picture, `act click 4`, `act fill 2 "text"`, then `act save flow.json` (references/flows.md) |
| Poke around, text only | D2. Explore by refs | `pw.mjs cli open <url>`, `snapshot`, `click e5` (references/ai-agents.md) |
| Keep it as a real test | E. Codify | `hands.mjs flow ... --codify tests/x.spec.ts`, or `hands.mjs init-tests` |
| A flow fails because a button or field was renamed or moved | F. Auto-heal | `hands.mjs heal flow.json`: repairs element targets only, writes `flow.healed.json` (references/heal.md) |
| A spec test fails | F2. Heal by hand | `triage.mjs`, read error-context, fix locator or wait only (references/heal.md) |
| "Sometimes it fails" | F3. Flaky check | `hands.mjs flow x.json --repeat 5` |
| "Did the look change?" | G. Visual diff | `eye.mjs visual <url> --name <page>` |
| "Does it work in Safari / Firefox?" | G2. Browsers | `eye.mjs browsers <url>` (Chromium, Firefox, WebKit side by side) |
| "What if the price is 0 / the API is down / it is midnight?" | G3. Edge cases | flow steps `mock`, `block`, `delay`, `clock`, `tick`, `offline` (references/flows.md) |
| Same test for many coins, users or languages | G4. Data rows | `hands.mjs flow x.json --data rows.csv` (each column fills `${VAR:column}`) |
| "How does it feel on a cheap phone in India?" | G5. Real conditions | add `--network slow3g --cpu 4` to `eye.mjs perf` / `look` or `hands.mjs flow` (Chromium); `--geo 28.61,77.21` for location |
| Live prices, order book, "the page gets slow" | H. Live and memory | `eye.mjs ws`, `eye.mjs memory` (says where the memory comes from) |
| Check the backend | I. API | `api.mjs check openapi.json --base <url>`. No API file: record with `hands.mjs ... --har`, then `api.mjs learn` (references/api-data-reports.md) |
| What do real users do / where do they break | J. Journeys | `journey.mjs events.json` makes draft flows |
| Connect wallet, sign, send on a dApp | K. Wallet flow | a flow file with a `wallet` block and a local test chain (references/packs-crypto.md) |
| Login with email code or magic link | K2. Email flow | `${MAILCODE:ENV}` / `${MAILLINK:ENV}` in a flow, with a local Mailpit test mailbox (references/flows.md) |
| Extension, 2FA, test data | K3. Packs | references/packs-crypto.md + templates/ |
| The same journey in the mobile app | L. Mobile bridge | `hands.mjs codify flow.json app.yaml --to maestro --app com.your.app`, then Maestro on a phone or emulator |
| Test an Electron desktop app | L0. Desktop (Electron) | add `--electron <app folder>` to any eye/hands command; `eye.mjs electron --electron <app>` checks its security settings; `codify ... x.electron.spec.ts --electron` makes a test |
| Test the Tauri desktop app itself | L1. Desktop bridge | `hands.mjs init-tauri <app> [--apply-rust]`, then `npm run test:e2e`; a flow becomes a desktop test with `codify flow.json e2e/specs/x.e2e.mjs --to wdio` |
| Run in a cloud browser (Cloudflare) | M. Remote | add `--remote cloudflare` to any eye/hands command; `remote.mjs check` tests the user's keys |
| Mobile app, OS dialog | L2. Hand off | references/packs-platform.md says which tool |

Order of choice: a saved test first. No test yet: explore or run a flow, then codify it. Other tools only for what Playwright cannot do. Full router and "which tool when" table: references/modes.md.

## Rules (always)

1. Only sites and apps the user owns or is allowed to test. Follow each site's terms. Never try to beat a CAPTCHA, bot check or rate limit. For the user's own sites use test keys, allow-listed test traffic or a staging flag (references/safety.md).
2. Secrets come from env vars. Never invent, print or save a password, token, private key or seed phrase. Test accounts only. No real funds, no real seed phrases, no live orders.
3. Never claim success without proof: an `expect` step that passed, a screenshot you looked at, or a report line.
4. When a test fails, fix locators and waits only (`hands.mjs heal` follows this rule). Never delete or weaken a check. If the app is wrong, report a bug.
5. Ask the user before installing packages or browsers, using their accounts, deploying, sending alerts (`notify.mjs`), calling write endpoints (`api.mjs --write`), pressing risky buttons at random (`monkey --danger`), or writing outside the working folder.
6. Headed mode (`--headed`) only on the user's own PC when asked. The cloud workspace has no display.
7. Traces, videos, HAR files, saved login files and reports with screenshots can hold cookies, tokens and private data. Keep them out of git and share them only with the user.

## Per-app memory (makes each run smarter)

If `./.bvt-eye-hands/memory.md` exists, read it first: base URLs, allowed hosts, routes, stable locators, account roles, flaky areas.
Start one with `node S/scripts/memory.mjs init --app <name> --url <base url>`. After a run, save only facts you confirmed:
`memory.mjs route`, `locator`, `flaky`, `note`. It refuses secrets. When a host list exists, the scripts refuse any other host.

## All commands

| Script | Commands |
|---|---|
| `eye.mjs` | `look` `marks` `errors` `links` `a11y` `responsive` `seo` `security` `i18n` `perf` `consent` `visual` `design` `browsers` `ws` `memory` `lighthouse` `resilience` `pwa` `map` `electron` `all` |
| `hands.mjs` | `servers` `flow` (`--repeat`) `heal` `act` `codify` (`--to maestro` / `--to wdio` / `--electron`) `monkey` `run` `eval` `init-tests` (`--electron`) `init-tauri` `totp` |
| `suite.mjs` | `init` `run`: every page check, flow and API check of an app, report, what changed since last time |
| `api.mjs` | `check` (status, response shape, login check), `codify`, and `learn` (draft API file from a network recording) |
| `data.mjs` | `status` `clear` `seed` for the local Firebase Emulator Suite only |
| `journey.mjs` | analytics events (PostHog JSON, JSON Lines or SQL result) to "test these first" list and draft flows |
| `report.mjs` | HTML and PDF evidence pack |
| `sheet.mjs` | many screenshots in one picture, for a cheap look |
| `notify.mjs` | summary to Telegram, Slack, Discord or a GitHub issue (only when the user asked); `--check` tests the token or webhook without sending |
| `remote.mjs` | Cloudflare Browser Run: `check` keys, `sessions`, `live <id>` (watch link), `recording <id>` |
| `pw.mjs` | official Playwright CLI: `test`, `cli` (agent explore), `trace` (read a trace), `skill`, `install` |
| `triage.mjs` | sorts failed tests into: locator, timing, assertion, visual, login, environment |
| `memory.mjs` | per-app memory |
| `with-server.mjs` | start a dev server, run one command, stop the server |
| `doctor.mjs` `selftest.mjs` `freshness-check.mjs` | health check, self-test on a built-in demo site, version check |

Common flags: `--network slow3g` / `--cpu 4` (Chromium), `--geo lat,lon`, `--permissions a,b`, `--device "iPhone 15"`, `--browser firefox|webkit`, `--state login.json`, `--sitemap <url>`, `--crawl 20`, `--locale hi-IN`, `--dark`, `--out <dir>`, `--cdp <endpoint>` (a browser that already runs, remote or on the user's PC), `--remote cloudflare` (`--live-view`, `--recording`; needs the user's CF_ACCOUNT_ID and CF_API_TOKEN), `--electron <app folder | main.js | packaged app>` (run inside a desktop app window; website-only checks are refused), `--har file.har` on `hands.mjs` (record network calls).

## Read more only when needed

- references/modes.md - the hybrid router, layers, which tool when
- references/flows.md - step list format, several users, race steps
- references/audits.md - what each audit checks, its flags and limits
- references/suite-and-auto.md - suite files, nightly runs, app map, monkey test, resilience check
- references/api-data-reports.md - API checks, learning an API from a recording, Firebase test data, journeys, reports and alerts
- references/test-runner.md - test project, config, commands, CI
- references/heal.md - reading failures and traces, heal rules
- references/ai-agents.md - agent CLI, Test Agents, MCP servers, vision review
- references/packs-crypto.md - exchange, wallet and chain, MV3 extension, 2FA, network tricks
- references/packs-platform.md - where the browser runs (Cloudflare remote), Electron and Tauri desktop tests, mobile, canvas and 3D
- references/hybrid-tools.md - working with PostHog, Figma, Firecrawl, Cloudflare, Blockscout, CoinGecko, Gmail, real Chrome
- references/safety.md - limits, secrets, bot checks on your own sites
- references/status.md - what is built and tested, what is a template, what is not built yet

Report to the user in simple words: what was checked, what failed, the proof (file paths), and the next step.
