<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-app-observability.svg" width="96" align="right" alt="App Observability (privacy-safe) symbol">

# App Observability (privacy-safe)

`bvt-app-observability` · part of [BVT App Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Adds crash reporting, error tracking and privacy safe analytics to crypto apps without leaking wallet addresses, balances or key material.

## What it is

Adds crash reports, error tracking and privacy-safe analytics without leaking addresses, balances or keys.

In the skill's own words: Adds crash reporting, error tracking and privacy safe analytics to crypto apps without leaking wallet addresses, balances or key material. Use when integrating an error reporter, adding logging or telemetry, debugging a production issue, or reviewing what data an app sends off device.

It is one of 29 skills in the [BVT App Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Without crash and error reports you learn about bugs from angry reviews. With careless reports you leak users' addresses and balances to a third party.

## What it does

- **The constraint that comes first:** A wallet's telemetry can deanonymize its users. Never send off device: seed phrases or keys (obviously), wallet addresses, balances, transaction hashes, token holdings, API keys, or any value derived from them.
- **Crash and error reporting:** Sentry (or equivalent) with aggressive scrubbing configured before the first release, not after an incident.
- **Logging:** Structured levels; release builds log nothing above warn to any sink.
- **Analytics:** Event-level only, no user identity beyond an anonymous, rotatable install id that is not derived from any address.
- **What to actually monitor:** Crash-free session rate (per release, per platform) · cold start time · RPC error rate and endpoint failover frequency · transaction broadcast failure rate · unlock failure rate · OTA adoption.
- **Release gate:** A staged rollout advances only if crash-free rate holds. A regression in transaction broadcast success or unlock failure is a rollback, not a fix-forward — those two failure modes lose money or lock users out of their...

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**The constraint that comes first**

- A wallet's telemetry can deanonymize its users. **Never send off device:** seed phrases or keys (obviously), wallet addresses, balances, transaction hashes, token holdings, API keys, or any value derived from them. An error reporter that captures a redux/Zustand snapshot will capture all of it by default.

**Crash and error reporting**

- Sentry (or equivalent) with **aggressive scrubbing configured before the first release**, not after an incident.
- `beforeSend` hook that drops any event whose message, breadcrumbs, extra data, or stack frames match address-like or mnemonic-like patterns. Fail closed: if a value can't be classified, drop it.
- **Disable session replay and screenshot capture entirely** on wallet screens — ideally app-wide.
- Strip request bodies from breadcrumbs; keep the URL path, drop query strings.
- Upload source maps for readable stack traces, but **never ship source maps to devices**.

**Logging**

- Structured levels; **release builds log nothing above `warn` to any sink**.
- A lint rule bans `console.*` inside `packages/core`.
- Never log a variable named `seed`, `mnemonic`, `privateKey`, `secret`, or their contents — and never log a whole object that might contain one. Log field names, not values.
- An in-app debug log the user can view and *choose* to share is far better than an automatic upload; it puts consent where it belongs.

**Analytics**

- Event-level only, no user identity beyond an **anonymous, rotatable install id** that is not derived from any address.
- Count actions ("send_completed"), never their parameters (amount, token, destination).
- Opt-in, with a visible toggle in settings, defaulting to off for the wallet. For the custodial exchange, standard product analytics is more defensible — but keep the two apps' telemetry configurations separate so a shared default cannot leak wallet data.

**What to actually monitor**

- Crash-free session rate (per release, per platform) · cold start time · RPC error rate and endpoint failover frequency · transaction broadcast failure rate · unlock failure rate · OTA adoption. These are the signals that predict user-visible wallet failures.

**Release gate**

- A staged rollout advances only if crash-free rate holds. A regression in transaction broadcast success or unlock failure is a **rollback**, not a fix-forward — those two failure modes lose money or lock users out of their funds.

</details>

## How it works

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Use points

- Add an error reporter
- Add logging
- Check logs for private data
- When to use it, from the skill: Use when integrating an error reporter, adding logging or telemetry, debugging a production issue, or reviewing what data an app sends off device.

## Help points

- Adds crash and error tracking.
- Adds analytics that respect privacy.
- Strips addresses, balances and keys from every report.
- Sets up useful alerts.
- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- You learn about bugs quickly and keep user privacy.
- Bugs found before users complain.
- No private data in logs.
- Decisions based on real usage.
- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

App studios, fintech, crypto wallets and exchanges, SaaS

Typical users: Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Say to Claude

- “Add crash reporting without leaking wallet data.”
- “Add crash reporting without leaking wallet addresses.”
- “What should I never log?”
- “Set up error tracking for my Expo app.”

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- A wallet's telemetry can deanonymize its users. Never send off device: seed phrases or keys (obviously), wallet addresses, balances, transaction hashes, token holdings, API keys, or any value derived from...
- Upload source maps for readable stack traces, but never ship source maps to devices.
- Never log a variable named seed, mnemonic, privateKey, secret, or their contents — and never log a whole object that might contain one. Log field names, not values.
- Event-level only, no user identity beyond an anonymous, rotatable install id that is not derived from any address.
- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/posthog.svg" width="20" alt=""> [**PostHog**](../../../bvt-skill-loaders/skills/posthog) (`posthog`): PostHog's official skills (350+): product analytics, funnels, session replays, error tracking, feature flags, experiments, dashboards and adding…
- <img src="../../../../docs/icons/bvt-push-privacy.svg" width="20" alt=""> [**Push Notifications Without Leaking Addresses**](../../../bvt-app-playbooks/skills/bvt-push-privacy) (`bvt-push-privacy`): Implements transaction, price and order push notifications for crypto apps without leaking wallet addresses or balances to the push infrastructure.
- <img src="../../../../docs/icons/bvt-mobile-perf.svg" width="20" alt=""> [**Mobile Performance**](../../../bvt-app-playbooks/skills/bvt-mobile-perf) (`bvt-mobile-perf`): Optimizes crypto mobile app performance including virtualizing large token lists, coin logo image pipelines, startup time, JavaScript bundle size and…

## Tips and common mistakes

- Review one real report to confirm nothing private is inside.
- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Which tool?** The playbook compares options; the scrubbing rules apply to all.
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

In the Claude apps (web, desktop, phone): download [`bvt-app-observability.zip`](../../../../dist/bvt-app-observability.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
