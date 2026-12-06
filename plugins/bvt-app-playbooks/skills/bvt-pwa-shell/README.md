<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-pwa-shell.svg" width="96" align="right" alt="Web / PWA Shell symbol">

# Web / PWA Shell

`bvt-pwa-shell` · part of [BVT App Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Maintains a crypto app's web and progressive web app shell including the service worker, offline behaviour, install prompts and browser storage limits.

## What it is

The web and installable web-app shell: service worker, offline behaviour, install prompts and browser storage limits.

In the skill's own words: Maintains a crypto app's web and progressive web app shell including the service worker, offline behaviour, install prompts and browser storage limits. Use when working on the web build's caching strategy, offline pages, install experience, or when browser storage or web crypto constraints affect wallet behaviour.

It is one of 29 skills in the [BVT App Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

A web app can be installed and work offline, but service workers, caches and browser storage limits cause confusing stale-version bugs.

## What it does

- **Role after migration:** The web build is a thin shell over packages/core, not a second implementation. Its job: routing, DOM rendering, and providing the web implementations of the ports (storage, crypto RNG, clipboard).
- **Service worker:** Precache the app shell; network-first for anything chain-derived. A cached balance served from a service worker with no revalidation is a correctness bug.
- **Storage reality on the web:** IndexedDB holds the encrypted keystore blob. localStorage never holds key material — it is synchronous, plaintext, and readable by any script on the origin.
- **Web Crypto:** crypto.subtle for PBKDF2/AES-GCM, crypto.getRandomValues for entropy — both are native here, so the RN polyfill problem does not apply. The port interface stays identical so core is unchanged.
- **Security headers (served, not meta-tagged):** Content-Security-Policy with no unsafe-eval, frame-ancestors 'none' · Strict-Transport-Security · X-Content-Type-Options: nosniff · Referrer-Policy: no-referrer · Cross-Origin-Opener-Policy: same-origin.
- **Install / PWA:** Manifest with maskable icons, display: standalone, theme colour.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Role after migration**

- The web build is a **thin shell over `packages/core`**, not a second implementation. Its job: routing, DOM rendering, and providing the web implementations of the ports (storage, crypto RNG, clipboard).

**Service worker**

- Precache the app shell; **network-first for anything chain-derived.** A cached balance served from a service worker with no revalidation is a correctness bug.
- **Never cache an RPC response** in the service worker. Chain reads go through the query layer with block-stamped invalidation, not HTTP caching.
- Version the cache and clean old versions on activate; a stale bundle paired with a new API is a support nightmare.
- Show an explicit "update available — reload" prompt rather than silently swapping the bundle mid-session; a bundle swap during a signing flow is unacceptable.

**Storage reality on the web**

- `IndexedDB` holds the encrypted keystore blob. **`localStorage` never holds key material** — it is synchronous, plaintext, and readable by any script on the origin.
- Browser storage is **evictable**. Safari's ITP clears IndexedDB after ~7 days of no interaction. Request `navigator.storage.persist()`, and regardless of the answer, **treat the browser as a place where the wallet can vanish**: the seed backup prompt is mandatory before funds are receivable.
- Never rely on the web build as the only copy of a wallet. Say so in the UI.

**Web Crypto**

- `crypto.subtle` for PBKDF2/AES-GCM, `crypto.getRandomValues` for entropy — both are native here, so the RN polyfill problem does not apply. The port interface stays identical so core is unchanged.

**Security headers (served, not meta-tagged)**

- `Content-Security-Policy` with no `unsafe-eval`, `frame-ancestors 'none'` · `Strict-Transport-Security` · `X-Content-Type-Options: nosniff` · `Referrer-Policy: no-referrer` · `Cross-Origin-Opener-Policy: same-origin`. Ban third-party scripts on any route that renders key material — no analytics, no tag manager, no session replay on wallet screens.

**Install / PWA**

- Manifest with maskable icons, `display: standalone`, theme colour.
- Custom install prompt after the user has done something meaningful, not on load.
- iOS PWA limits are real: no push parity, storage eviction, no background sync. The PWA is a convenience surface; the **native app is the wallet you recommend** for holding value.

</details>

## How it works

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Use points

- Fix caching
- Add "install app" prompt
- Handle storage limits
- When to use it, from the skill: Use when working on the web build's caching strategy, offline pages, install experience, or when browser storage or web crypto constraints affect wallet behaviour.

## Help points

- Sets up the service worker.
- Defines offline behaviour.
- Adds install prompts.
- Works within browser storage limits.
- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- A website that behaves like an app.
- An installable app without a store.
- Fast repeat loads.
- Clean updates.
- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

App studios, fintech, crypto wallets and exchanges, SaaS

Typical users: Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Say to Claude

- “Make the web app installable and work offline.”
- “Make my web app installable.”
- “Users see an old version. Fix my service worker.”
- “What can I store in the browser safely?”

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Never cache an RPC response in the service worker. Chain reads go through the query layer with block-stamped invalidation, not HTTP caching.
- IndexedDB holds the encrypted keystore blob. localStorage never holds key material — it is synchronous, plaintext, and readable by any script on the origin.
- Never rely on the web build as the only copy of a wallet. Say so in the UI.
- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-offline-sync.svg" width="20" alt=""> [**Offline-First Data &amp; Cache Invalidation**](../../../bvt-app-playbooks/skills/bvt-offline-sync) (`bvt-offline-sync`): Implements offline-first encrypted local data and chain state cache invalidation for crypto apps using SQLite.
- <img src="../../../../docs/icons/bvt-frontend-system.svg" width="20" alt=""> [**Frontend System**](../../../bvt-app-playbooks/skills/bvt-frontend-system) (`bvt-frontend-system`): Builds and maintains your single-file React applications.
- <img src="../../../../docs/icons/vercel-react.svg" width="20" alt=""> [**Vercel React**](../../../bvt-skill-loaders/skills/vercel-react) (`vercel-react`): Vercel's official skills: React and Next.js performance best practices, component composition patterns, view transitions, web design and writing…

## Tips and common mistakes

- Plan how users get a new version before you cache anything.
- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is browser storage safe for keys?** It has limits; the playbook explains safer patterns.
- **Only for crypto apps?** No. Many playbooks fit any app; the examples come from wallets and exchanges.
- **Which frameworks?** Mainly React Native with Expo, Tauri for desktop, React for web, and Chrome extensions.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../../../LICENSE). Any outside tool it uses keeps its own licence.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-app-playbooks@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`bvt-pwa-shell.zip`](../../../../dist/bvt-pwa-shell.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
