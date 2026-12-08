<!-- bvt-docs:top:start -->
<p align="center"><img src=".claude-plugin/icon.png" width="112" alt="BVT EYE &amp; HANDS symbol"></p>

# BVT EYE &amp; HANDS

<p align="center"><code>bvt-eye-and-hands</code> · version 1.9.0 · 1 skill · MIT licence · by the BitVault Founding Team</p>
<!-- bvt-docs:top:end -->

A Claude plugin that lets Claude see and operate a real browser, to test, audit and automate **your own** websites and apps. It uses Playwright and runs headless by default, or works in your own Chrome when you ask.

## What it does
- **EYE, look and judge:** screenshots on desktop and phone, page errors, accessibility, speed, broken links, SEO, security headers, design and theme checks, visual changes since the last run, and Chromium, Firefox and WebKit side by side.
- **HANDS, click and type:** run a task step by step from a small JSON file (log in, fill a form, place a test order), with two users at once, 2FA codes, email codes and magic links from a local test mailbox, and wallet sign-in on a local test chain.
- **Whole app in one go:** a suite that checks every page and tells you what changed since the last run, auto-explore to find bugs you did not think of, and edge cases (API down, slow network, price 0, midnight).
- **More than web pages:** API checks from an OpenAPI file, Electron and Tauri desktop apps, live price feeds and memory leaks, and a hand-off to Maestro for the same journey in a mobile app.
- **Evidence, not claims:** one HTML + PDF report from everything that ran, and auto-repair that fixes only element targets when a button is renamed or moved, never the checks.
- **In your own Chrome (new in 1.8):** with `--real-chrome` and the small companion extension it works in your everyday Chrome with your real sign-ins, and always shows three signs: an orange "BVT EYE & HANDS is working here" badge, Chrome's own "started debugging this browser" bar with **Cancel**, and an orange tab group. Cancel, the badge's **Stop**, Esc, Ctrl+C or `real-chrome.mjs stop` end it at once. See [`references/real-chrome.md`](skills/bvt-eye-and-hands/references/real-chrome.md).
- **Plain-English steps (new in 1.9):** a flow step can be words like "click the Sign in button". The element is found from a saved answer, then by matching the page outline, then by Claude (text, then screenshot), and the answer is saved as a normal Playwright locator so the next run is free. Healing has a confidence score and asks instead of guessing. See [`references/plain-english.md`](skills/bvt-eye-and-hands/references/plain-english.md).
- **New checks in 1.9:** seed-phrase, private-key and API-secret leaks; India DPDP and cookie consent; an OWASP ZAP baseline; wallet batch profiles (EIP-5792); exchange money maths in exact decimals; live-feed chaos (late, frozen, cut); passkeys; a Playwright upgrade guard; and nightly runs that park flaky jobs.

## Install

```text
/plugin install bvt-eye-and-hands --marketplace bitvault-developers/bvt-skills
```

Or download `bvt-eye-and-hands.zip` from the [`dist`](../../dist) folder and upload it where you add skills in Claude's settings.

## How to use it
Ask Claude, for example:

- "Test my website on desktop and phone and give me a report."
- "Log in to my staging app as two users and check one cannot see the other's orders."
- "Check my site in Safari and Firefox too."

## Rules it follows
- Only sites and apps you own or may test. It never tries to beat a CAPTCHA, bot check or rate limit.
- Passwords, tokens and keys come from environment variables and are never printed or saved. Test accounts and test funds only: no real seed phrases, no live orders.
- It asks before installing packages, using your accounts, deploying or pressing risky buttons.
- Traces, videos and saved logins can hold private data: keep them out of git.
- Real Chrome mode only on your own PC and only when you ask. Chrome's bar always shows, it never reconnects after you press Cancel, and it never touches a tab that Claude in Chrome or DevTools is using.

MIT licence. BitVault Founding Team.

<!-- bvt-docs:more:start -->
## The problem it solves

A site can look fine in code and still fail for users: a button does nothing on a phone, a form rejects valid input, a page takes ten seconds. Finding this by hand is slow and is skipped under deadline.

It exists because reading code does not prove an app works. Sign-up, login, payments, wallet connections and live data only show their problems when someone really uses them. This skill does that using, and it writes down proof.

## How it works, step by step

1. You give the address of your own site or app and say what to check.
2. Claude writes a short Playwright script for the job.
3. The script opens a real browser and does the steps.
4. It saves screenshots, errors, timings and findings.
5. Claude reads the results and explains them in simple words.
6. You fix, and Claude runs the same check again to confirm.

## Use points

- Screenshot every page
- Find console errors
- Check accessibility, speed, links and SEO
- Test a login flow
- Compare before and after pictures
- Fix a failing test
- A quick "is my site up and looking right" check
- When to use it, from the skill: Use to test a site or automate a browser.
- As part of a bigger job: Before a release: run the full check on staging, fix what it finds, run again.
- As part of a bigger job: After a design change: take before and after screenshots and compare them.

## Help points

- Checks many screen sizes in one run.
- Watches live data feeds for gaps and stale prices.
- Finds memory leaks in long sessions.
- Runs two or more users at once to test shared screens.
- Reads email codes from your test inbox for sign-up flows.
- Catches problems before your users do.
- Replaces hours of clicking by hand.
- Gives developers exact steps to repeat a bug.
- Lets a non-technical founder check a site alone.

## Benefit points

- Tests real user journeys, not just code.
- Screenshots and logs show exactly what happened.
- Finds broken links, slow pages and console errors.
- Checks accessibility, SEO and basic security headers.
- Compares browsers and screen sizes.
- Handles login, 2FA and email-code flows for your own test accounts.
- Repairs failing tests instead of only reporting them.
- Writes a report you can hand to a developer.
- Problems are found with pictures as proof, before users see them. Repeat browser work is automated.
- Releases with fewer surprises.
- A test suite that grows with the product.
- Evidence for bug reports.
- Confidence to change code quickly.
- The same check can be run again after every change.
- Proof in pictures, not opinions.
- Works on desktop apps and extensions too.
- Uses free open-source tools.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Web and app companies, QA testers, crypto exchanges and wallets, agencies

Typical users: Developers, testers, founders, designers, product managers and agencies.

## Say to Claude

- “Test my website and show me what is broken.”
- “Test the sign-up and login on my staging site and screenshot each step.”
- “Check this page on phone, tablet and desktop sizes.”
- “Find every broken link on my site.”
- “Run an accessibility check and list the fixes.”
- “My test is failing. Find out why and repair it.”
- “Do it in my own Chrome.”
- “Check my exchange page: balances, fees and the order book must add up.”

## What you get

- Screenshots of each step and each screen size.
- A list of errors, broken links and slow pages.
- A written test report.
- Reusable test scripts for next time.

## What you need

- Tools it may use: Chromium, Firebase, Node, Playwright, Rust.
- Optional keys, read from environment variables, never pasted in chat: CF_API_TOKEN.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

- EYE = look at a page and judge it. HANDS = click, type and run flows. Both run headless by default. `S` below means the folder that holds this SKILL.md. Write absolute paths: shell variables do not carry between commands.

**Start here (run these, do not rebuild them)**

- Every script has `help`. Run a script; do not read its source unless it fails. Reports are short Markdown plus JSON in `./eye-hands-out/`. After `eye look`, `responsive`, `i18n`, `visual`, `design` and `browsers`, judge the screenshots by eye. Many screenshots: `sheet.mjs ` puts them in ONE image, then Read that one (far fewer tokens). That is the EYE.

**Pick the mode**

- **"Check / audit / test my site":** A. Audit · `eye.mjs all `, then single audits for each FAIL, then `report.mjs`
- **"Check the whole app" / every night / before a release:** A2. Suite · `suite.mjs init `, edit `suite.json`, `suite.mjs run suite.json` (references/suite-and-auto.md)
- **"Find bugs I did not think of":** A3. Auto-explore · `eye.mjs map` (pages, forms, draft flows), `hands.mjs monkey` (random safe clicking), `eye.mjs resilience` (API down, slow, offline)
- **"Does it look right?" / "Does it match the design or theme?":** B. Vision · `eye.mjs look` / `responsive` / `design`, then Read the screenshots
- **A task: log in, fill a form, place a test order:** C. Flow · write a steps JSON, run `hands.mjs flow` (references/flows.md)
- **Two users at once (maker and taker, admin and user):** C2. Multi-user flow · the same flow file with `actors` (references/flows.md)
- **Poke around an unknown page:** D. Explore by numbers · `hands.mjs act start `, Read the numbered picture, `act click 4`, `act fill 2 "text"`, then `act save flow.json` (references/flows.md)
- **Poke around, text only:** D2. Explore by refs · `pw.mjs cli open `, `snapshot`, `click e5` (references/ai-agents.md)
- …and 21 more points in this part of `SKILL.md`.

**Rules (always)**

- Only sites and apps the user owns or is allowed to test. Follow each site's terms. Never try to beat a CAPTCHA, bot check or rate limit. For the user's own sites use test keys, allow-listed test traffic or a staging flag (references/safety.md).
- Secrets come from env vars. Never invent, print or save a password, token, private key or seed phrase. Test accounts only. No real funds, no real seed phrases, no live orders.
- Never claim success without proof: an `expect` step that passed, a screenshot you looked at, or a report line.
- When a test fails, fix locators and waits only (`hands.mjs heal` follows this rule). Never delete or weaken a check. If the app is wrong, report a bug.
- Ask the user before installing packages or browsers, using their accounts, deploying, sending alerts (`notify.mjs`), calling write endpoints (`api.mjs --write`), pressing risky buttons at random (`monkey --danger`), or writing outside the working folder.
- Headed mode (`--headed`) only on the user's own PC when asked. The cloud workspace has no display.
- Traces, videos, HAR files, saved login files and reports with screenshots can hold cookies, tokens and private data. Keep them out of git and share them only with the user.

**Per-app memory (makes each run smarter)**

- If `./.bvt-eye-hands/memory.md` exists, read it first: base URLs, allowed hosts, routes, stable locators, account roles, flaky areas. Start one with `node S/scripts/memory.mjs init --app --url `. After a run, save only facts you confirmed: `memory.mjs route`, `locator`, `flaky`, `note`. It refuses secrets. When a host list exists, the scripts refuse any other host.

**All commands**

- **eye.mjs:** `look` `marks` `errors` `links` `a11y` `responsive` `seo` `security` `i18n` `perf` `consent` `visual` `design` `browsers` `ws` `memory` `lighthouse` `resilience` `pwa` `map` `electron` `all`
- **hands.mjs:** `servers` `flow` (`--repeat`) `heal` `act` `codify` (`--to maestro` / `--to wdio` / `--electron`) `monkey` `run` `eval` `init-tests` (`--electron`) `init-tauri` `totp`
- **suite.mjs:** `init` `run`: every page check, flow and API check of an app, report, what changed since last time
- **api.mjs:** `check` (status, response shape, login check), `codify`, and `learn` (draft API file from a network recording)
- **data.mjs:** `status` `clear` `seed` for the local Firebase Emulator Suite only
- **journey.mjs:** analytics events (PostHog JSON, JSON Lines or SQL result) to "test these first" list and draft flows
- **report.mjs:** HTML and PDF evidence pack
- **sheet.mjs:** many screenshots in one picture, for a cheap look
- …and 8 more points in this part of `SKILL.md`.

**Read more only when needed**

- references/modes.md - the hybrid router, layers, which tool when
- references/flows.md - step list format, several users, race steps
- references/audits.md - what each audit checks, its flags and limits
- references/suite-and-auto.md - suite files, nightly runs, app map, monkey test, resilience check
- references/api-data-reports.md - API checks, learning an API from a recording, Firebase test data, journeys, reports and alerts
- references/test-runner.md - test project, config, commands, CI
- references/heal.md - reading failures and traces, heal rules
- references/ai-agents.md - agent CLI, Test Agents, MCP servers, vision review
- …and 6 more points in this part of `SKILL.md`.

</details>

## Files that come with it

Reference guides and scripts in the skill's folder. Claude reads or runs them only when the task needs them.

- [`references/ai-agents.md`](skills/bvt-eye-and-hands/references/ai-agents.md): AI layers: explore, generate, heal, review
- [`references/api-data-reports.md`](skills/bvt-eye-and-hands/references/api-data-reports.md): API checks, test data, journeys, reports and alerts
- [`references/audits.md`](skills/bvt-eye-and-hands/references/audits.md): EYE audits
- [`references/flows.md`](skills/bvt-eye-and-hands/references/flows.md): Flow files for `hands.mjs flow`
- [`references/heal.md`](skills/bvt-eye-and-hands/references/heal.md): When something fails: read, sort, then heal
- [`references/hybrid-tools.md`](skills/bvt-eye-and-hands/references/hybrid-tools.md): Working with other connected tools
- [`references/modes.md`](skills/bvt-eye-and-hands/references/modes.md): The hybrid router
- [`references/packs-crypto.md`](skills/bvt-eye-and-hands/references/packs-crypto.md): Packs for exchange, wallet and extension work
- [`references/packs-platform.md`](skills/bvt-eye-and-hands/references/packs-platform.md): Packs for desktop, mobile, remote browsers, canvas and 3D
- [`references/plain-english.md`](skills/bvt-eye-and-hands/references/plain-english.md): Plain-English steps: how an element is found, saved and healed
- [`references/real-chrome.md`](skills/bvt-eye-and-hands/references/real-chrome.md): Real Chrome mode: setup, the three signs, every way to stop
- [`references/safety.md`](skills/bvt-eye-and-hands/references/safety.md): Safety limits
- [`references/status.md`](skills/bvt-eye-and-hands/references/status.md): Status of BVT EYE &amp; HANDS (version 1.9, 8 Dec 2026)
- [`references/suite-and-auto.md`](skills/bvt-eye-and-hands/references/suite-and-auto.md): The automatic layer: suite, app map, monkey test, resilience
- [`references/test-runner.md`](skills/bvt-eye-and-hands/references/test-runner.md): Test project (`@playwright/test`)
- [`scripts/api.mjs`](skills/bvt-eye-and-hands/scripts/api.mjs): API check from an OpenAPI 3 file: call each endpoint, check status and response shape. Read-only (GET) by default.
- [`scripts/data.mjs`](skills/bvt-eye-and-hands/scripts/data.mjs): Test data for Firebase apps, on the LOCAL Firebase Emulator Suite only. It refuses any host that is not local.
- [`scripts/doctor.mjs`](skills/bvt-eye-and-hands/scripts/doctor.mjs): Checks that this machine can run BVT EYE &amp; HANDS and prints the exact fix for anything missing.
- [`scripts/eye.mjs`](skills/bvt-eye-and-hands/scripts/eye.mjs): BVT EYE &amp; HANDS - EYE: look at a page and audit it. Headless by default.
- [`scripts/freshness-check.mjs`](skills/bvt-eye-and-hands/scripts/freshness-check.mjs): Compares the versions in pins.json with the newest releases. Run it once a month.
- [`scripts/hands.mjs`](skills/bvt-eye-and-hands/scripts/hands.mjs): BVT EYE &amp; HANDS - HANDS: act in the browser. Headless by default. Records a trace for every session.
- [`scripts/journey.mjs`](skills/bvt-eye-and-hands/scripts/journey.mjs): Real user journeys -&gt; draft flows. Input: a JSON list of analytics events (PostHog style: $pageview, $autocapture).
- [`scripts/memory.mjs`](skills/bvt-eye-and-hands/scripts/memory.mjs): Per-app memory: a small file in the project that makes every later run faster and steadier.
- [`scripts/notify.mjs`](skills/bvt-eye-and-hands/scripts/notify.mjs): Send a short result summary to Telegram, Slack, Discord or a GitHub issue. Sending is an outside action:
- [`scripts/pw.mjs`](skills/bvt-eye-and-hands/scripts/pw.mjs): Runs the official Playwright command line from wherever Playwright is installed.
- [`scripts/real-chrome.mjs`](skills/bvt-eye-and-hands/scripts/real-chrome.mjs): Real Chrome mode: `setup`, `status`, `stop` (stops every run now), `explain` (the three signs), `start`, `relay`, `quit`.
- [`scripts/remote.mjs`](skills/bvt-eye-and-hands/scripts/remote.mjs): Cloudflare Browser Run helper: check your keys, list running remote browsers, get a Live View link,
- [`scripts/report.mjs`](skills/bvt-eye-and-hands/scripts/report.mjs): Evidence pack: one HTML page (and a PDF with --pdf) from everything in the output folder.
- [`scripts/selftest-real-chrome.mjs`](skills/bvt-eye-and-hands/scripts/selftest-real-chrome.mjs): Self-test of real Chrome mode: Chromium with the companion extension under a virtual screen, the three signs and every way to stop.
- [`scripts/selftest.mjs`](skills/bvt-eye-and-hands/scripts/selftest.mjs): Self-test of BVT EYE &amp; HANDS. Starts a tiny demo site with known faults and checks that every command
- [`scripts/sheet.mjs`](skills/bvt-eye-and-hands/scripts/sheet.mjs): Contact sheet: many screenshots in ONE image, with names. Reading one image costs far fewer tokens than reading ten.
- [`scripts/suite.mjs`](skills/bvt-eye-and-hands/scripts/suite.mjs): One command for a whole app: run every page check, flow and API check in a suite file, make the report,
- [`scripts/triage.mjs`](skills/bvt-eye-and-hands/scripts/triage.mjs): Reads a Playwright JSON report and says, for every failed test, what kind of failure it is and what to do.
- [`scripts/with-server.mjs`](skills/bvt-eye-and-hands/scripts/with-server.mjs): Starts your dev server(s), waits until they answer, runs one command, then stops the servers.
- Other folders: `assets/` (the badge), `evals/`, `extension/` (the companion Chrome extension for real Chrome mode), `lib/`, `templates/`

## Works well with

- <img src="../../docs/icons/bvt-shield-and-hack.svg" width="20" alt=""> [**BVT SHIELD &amp; HACK**](../bvt-shield-and-hack) (`bvt-shield-and-hack`): BVT SHIELD &amp; HACK protects websites and apps built with AI from hackers.
- <img src="../../docs/icons/playwright-browser.svg" width="20" alt=""> [**Playwright Browser Automation**](../bvt-skill-loaders/skills/playwright-browser) (`playwright-browser`): Browser automation with Playwright: test websites and web apps, fill forms, log in, take screenshots, check responsive layouts and links, and script…
- <img src="../../docs/icons/checking-translation-quality.svg" width="20" alt=""> [**Checking translation quality**](../bvt-multi-language/skills/checking-translation-quality) (`checking-translation-quality`): Checks a multilingual product before release - missing keys, broken placeholders and ICU syntax, untranslated or overlong strings, hard-coded text…

## Tips and common mistakes

- Give test account details through environment variables, not in chat.
- Ask for a visual diff after any design change.
- Use a staging site and test accounts, not real customer accounts.
- Ask for one journey at a time, such as sign-up, then login, then payment.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Does it work on a site behind login?** Yes, with a test account you provide.
- **Can it test on Firefox and Safari engines?** Yes, Playwright runs Chromium, Firefox and WebKit.
- **Do I need to know Playwright?** No. Claude writes and runs the scripts and explains the results.
- **Can it test my wallet extension?** Yes, it can load your own extension build and test its screens and dApp connections.
- **Can it work in my own Chrome?** Yes, from version 1.8, on your own PC, after you load its companion extension once. You always see the orange badge and Chrome's "started debugging" bar, and Cancel stops it at once.
- **Do I have to write steps in code?** No. From version 1.9 a step can be plain English; Claude finds the element once and the next run replays it for free.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../LICENSE). Any outside tool it uses keeps its own licence.

---

Part of [BVT Skills](../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../docs/SKILLS.md).
<!-- bvt-docs:more:end -->
