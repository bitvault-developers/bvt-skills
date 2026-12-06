<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-appstore-release.svg" width="96" align="right" alt="App Store &amp; Play Submission symbol">

# App Store &amp; Play Submission

`bvt-appstore-release` · part of [BVT App Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Prepares crypto apps for App Store and Google Play submission, covering Apple's cryptocurrency rules, Google Play's crypto and financial policies, developer account enrolment, review notes, staged rollout and over the air update limits.

## What it is

Prepares App Store and Google Play submission: crypto rules, developer accounts, review notes and listings.

In the skill's own words: Prepares crypto apps for App Store and Google Play submission, covering Apple's cryptocurrency rules, Google Play's crypto and financial policies, developer account enrolment, review notes, staged rollout and over the air update limits. Use when preparing a submission, writing review notes, responding to a rejection, or planning a release.

It is one of 29 skills in the [BVT App Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

App stores have extra rules for crypto apps, and a first submission is often rejected for reasons that were avoidable.

## What it does

- **Apple — Review Guideline 3.1.5(b), the three rules that shape the product:** Wallets: apps may facilitate virtual currency storage only if offered by a developer enrolled as an organization. An individual Apple Developer account cannot ship a crypto wallet.
- **Organization enrolment prerequisites:** Legal entity (no trade names/DBAs) · D-U-N-S number (free, allow up to ~5 business days) · a public website on the org's domain · signing authority. Start this first — it gates every iOS build. $99/year.
- **Google Play:** The Cryptocurrency Exchanges and Software Wallets policy (effective 29 Oct 2025) requires licensing for custodial wallets and exchanges. Google has stated non-custodial wallets are out of scope.
- **India:** FIU-IND registration under the PMLA is mandatory for VDA service providers — Principal Officer and a separate Designated Director, full AML/KYC program, ≥5-year retention, Travel Rule.
- **Review notes that reduce rejections:** Include: a working demo account (or a funded testnet wallet with instructions), a plain description of custody model (non-custodial: keys never leave the device), where keys are stored (Secure Enclave-wrapped...
- **Release engineering:** Staged rollout on Play (5% → 20% → 50% → 100%), watching crash-free rate at each step.
- **Android fallback:** APK/sideload distribution is a real fallback if Play rejects, and is the practical route for the exchange client in some regions.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Apple — Review Guideline 3.1.5(b), the three rules that shape the product**

- **Wallets:** apps may facilitate virtual currency storage **only if offered by a developer enrolled as an organization.** An individual Apple Developer account **cannot** ship a crypto wallet. This is the single most common cause of a crypto wallet rejection and it is not appealable — you enrol as an org or you don't ship.
- **Mining:** on-device mining is prohibited; processing must be off-device (cloud/pool). **A mining app must be a remote pool dashboard only** — no hashing on the device, no background compute. Say so explicitly in the review notes.
- **Exchanges:** trading/transmission is permitted only on an approved exchange **offered by the exchange itself**, in regions where it is licensed. So an exchange app ships from the operating entity, region-gated.
- Also expect scrutiny under 3.1.1 (IAP): a stablecoin-paid subscription (for example 10 USDT a month) unlocks **blockchain services**, not in-app digital content. Frame it that way and be ready to explain it; this is the least-derisked policy question in the plan.

**Organization enrolment prerequisites**

- Legal entity (no trade names/DBAs) · **D-U-N-S number** (free, allow up to ~5 business days) · a public website on the org's domain · signing authority. Start this first — it gates every iOS build. $99/year.

**Google Play**

- The Cryptocurrency Exchanges and Software Wallets policy (effective 29 Oct 2025) requires licensing for **custodial** wallets and exchanges. Google has stated **non-custodial wallets are out of scope.**
- So: **A non-custodial wallet → out of scope. A custodial exchange or crypto bank → in scope**, requiring the relevant local registration.
- Complete the **Financial Features Declaration** under App Content; you'll get country-specific forms.
- Expect Play Integrity expectations for financial apps.

**India**

- FIU-IND registration under the PMLA is mandatory for VDA service providers — Principal Officer **and** a separate Designated Director, full AML/KYC program, ≥5-year retention, Travel Rule. Custodial products are clearly in scope. A purely non-custodial wallet is generally treated as out of scope, **but that is a legal determination for counsel**, not an engineering call — especially if a custody-backed bridge is…

**Review notes that reduce rejections**

- Include: a working demo account (or a funded testnet wallet with instructions), a plain description of custody model (non-custodial: keys never leave the device), where keys are stored (Secure Enclave-wrapped, Keychain), confirmation that no mining occurs on device, and the regions the exchange is offered in.

**Release engineering**

- Staged rollout on Play (5% → 20% → 50% → 100%), watching crash-free rate at each step.
- TestFlight and Play internal testing before every production submission — no exceptions for "small" changes to a wallet.
- **OTA rule:** JS/asset changes only. Never use an OTA update to change behaviour Apple or Google reviewed — that is a policy violation, and it is detectable.
- Keep a rollback plan: the previous binary re-promotable, and an OTA revert path for JS.

**Android fallback**

- APK/sideload distribution is a real fallback if Play rejects, and is the practical route for the exchange client in some regions. You lose auto-update trust and Play Integrity, so treat it as secondary distribution, not primary.

</details>

## How it works

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Use points

- First submission
- Answer a review rejection
- Write review notes
- When to use it, from the skill: Use when preparing a submission, writing review notes, responding to a rejection, or planning a release.

## Help points

- Covers Apple and Google crypto rules.
- Prepares developer accounts and listings.
- Writes review notes.
- Lists common rejection reasons.
- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- Fewer rejections and faster approval.
- Faster approval.
- Fewer rejections.
- A checklist for every release.
- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Mobile app studios, fintech, crypto wallets, any company shipping to app stores

Typical users: Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Say to Claude

- “Prepare my wallet app for App Store review.”
- “Prepare my wallet app for the App Store and Google Play.”
- “Write review notes for my exchange app.”
- “Why was my crypto app rejected?”

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Wallets: apps may facilitate virtual currency storage only if offered by a developer enrolled as an organization. An individual Apple Developer account cannot ship a crypto wallet.
- Mining: on-device mining is prohibited; processing must be off-device (cloud/pool). A mining app must be a remote pool dashboard only — no hashing on the device, no background compute.
- Exchanges: trading/transmission is permitted only on an approved exchange offered by the exchange itself, in regions where it is licensed. So an exchange app ships from the operating entity, region-gated.
- Include: a working demo account (or a funded testnet wallet with instructions), a plain description of custody model (non-custodial: keys never leave the device), where keys are stored (Secure Enclave-wrapped...
- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/apple-compliance.svg" width="20" alt=""> [**Apple compliance check**](../../../bvt-apple-builder/skills/apple-compliance) (`apple-compliance`): Checks an iPhone, iPad or Mac app against Apple's upload and review rules.
- <img src="../../../../docs/icons/apple-ship.svg" width="20" alt=""> [**Ship an Apple app**](../../../bvt-apple-builder/skills/apple-ship) (`apple-ship`): Runs the release checklist to send an iPhone, iPad or Mac app to TestFlight, the App Store or a notarized Mac download.
- <img src="../../../../docs/icons/bvt-store-listing-i18n.svg" width="20" alt=""> [**Store Listing Localization**](../../../bvt-i18n-playbooks/skills/bvt-store-listing-i18n) (`bvt-store-listing-i18n`): Localizes crypto app store listings and metadata for the App Store and Google Play, covering supported metadata languages, locale inheritance…

## Tips and common mistakes

- Give reviewers a test account and clear steps.
- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Do I need a company account?** For many crypto features, yes; the playbook explains.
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

In the Claude apps (web, desktop, phone): download [`bvt-appstore-release.zip`](../../../../dist/bvt-appstore-release.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
