# BVT EYE & HANDS

A Claude plugin that lets Claude see and operate a real browser, to test, audit and automate **your own** websites and apps. It uses Playwright and runs headless by default.

## What it does
- **EYE, look and judge:** screenshots on desktop and phone, page errors, accessibility, speed, broken links, SEO, security headers, design and theme checks, visual changes since the last run, and Chromium, Firefox and WebKit side by side.
- **HANDS, click and type:** run a task step by step from a small JSON file (log in, fill a form, place a test order), with two users at once, 2FA codes, email codes and magic links from a local test mailbox, and wallet sign-in on a local test chain.
- **Whole app in one go:** a suite that checks every page and tells you what changed since the last run, auto-explore to find bugs you did not think of, and edge cases (API down, slow network, price 0, midnight).
- **More than web pages:** API checks from an OpenAPI file, Electron and Tauri desktop apps, live price feeds and memory leaks, and a hand-off to Maestro for the same journey in a mobile app.
- **Evidence, not claims:** one HTML + PDF report from everything that ran, and auto-repair that fixes only element targets when a button is renamed or moved, never the checks.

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

MIT licence. BitVault Founding Team.
