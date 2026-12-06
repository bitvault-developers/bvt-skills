<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-seed-phrase-ux.svg" width="96" align="right" alt="Seed Phrase UX &amp; Screen Protection symbol">

# Seed Phrase UX &amp; Screen Protection

`bvt-seed-phrase-ux` · part of [BVT App Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Builds seed phrase creation, backup, verification and recovery screens for crypto wallets with correct screen-capture protection and clipboard handling.

## What it is

Recovery-phrase screens: creation, backup, verification and recovery, with screenshot blocking and clipboard care.

In the skill's own words: Builds seed phrase creation, backup, verification and recovery screens for crypto wallets with correct screen-capture protection and clipboard handling. Use when implementing wallet creation, twelve word backup or confirmation flows, recovery phrase import, or any screen that displays private key material.

It is one of 29 skills in the [BVT App Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

The recovery phrase is the only way back into a wallet. Users screenshot it, skip the backup or type it into fake sites, and then lose everything.

## What it does

- **Screen capture — the platform asymmetry:** Android: FLAGSECURE blocks screenshots and screen recording at OS level. Set it on every screen that renders seed words or a private key. Note it is bypassed on rooted devices.
- **Creation flow:** Generate from the CSPRNG (see bvt-rn-crypto-primitives).
- **Import flow:** Accept paste, but clear the clipboard afterwards and warn.
- **Clipboard:** Any copy of a seed or private key auto-clears after ~30–60s and shows that it will. Address copies are fine to persist.
- **Copy that must not be softened:** The phrase is the wallet. Anyone with it controls the funds.
- **Never:** Render the phrase in a &lt;WebView&gt;, a toast, a notification, or an error boundary.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Screen capture — the platform asymmetry**

- **Android:** `FLAG_SECURE` blocks screenshots **and** screen recording at OS level. Set it on every screen that renders seed words or a private key. Note it is bypassed on rooted devices.
- **iOS:** there is **no API to block screenshots.** You can only:
  - detect after the fact via `UIApplicationUserDidTakeScreenshotNotification`
  - detect active recording/mirroring via `UIScreen.isCaptured` and blur while true
  - blur or overlay the view on `willResignActive` so the **app snapshot** in the task switcher never contains the phrase
- In Expo, `expo-screen-capture` covers the Android block and the iOS detection.
- Design accordingly: **assume an iOS user can screenshot the phrase**, and warn them in-flow rather than pretending it is prevented.

**Creation flow**

- Generate from the CSPRNG (see `bvt-rn-crypto-primitives`).
- **Deliberate reveal** — the phrase is hidden behind a tap, not shown on screen entry, so it is not exposed by a stray screenshot or over-the-shoulder glance.
- Display with word numbers. Monospace. No autocorrect surface.
- **Verification step is mandatory** — ask for 3–4 words by position. A "I've written it down" checkbox alone produces unrecoverable wallets.
- Only after verification is the wallet marked backed-up and funds are receivable in the UI.

**Import flow**

- Accept paste, but **clear the clipboard afterwards** and warn.
- Per-word validation against the wordlist with position-accurate errors — without echoing the full phrase in an error message or log.
- Normalise (trim / collapse whitespace / lowercase / NFKD) before checksum validation.
- Never autofill, never suggest, never remember. Disable keyboard learning on the field (`autoCorrect={false}`, `spellCheck={false}`, `textContentType="none"`, `keyboardType` default).

**Clipboard**

- Any copy of a seed or private key auto-clears after ~30–60s and shows that it will. Address copies are fine to persist.

**Copy that must not be softened**

- The phrase is the wallet. Anyone with it controls the funds.
- [App name] cannot recover it. There is no reset.
- **No support flow will ever ask for it** — state this in the flow itself, because that sentence is the anti-phishing control.
- TOTP 2FA protects app access, **not** the seed.

**Never**

- Render the phrase in a ``, a toast, a notification, or an error boundary.
- Send it to an analytics or crash reporter (scrub the entire screen from session replay).
- Allow it in a deep link, a URL, or a QR the app itself generates for sharing.

</details>

## How it works

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Use points

- Build wallet creation
- Build phrase import
- Block screenshots on the phrase screen
- When to use it, from the skill: Use when implementing wallet creation, twelve word backup or confirmation flows, recovery phrase import, or any screen that displays private key material.

## Help points

- Designs creation, backup, check and recovery screens.
- Blocks screenshots.
- Handles the clipboard with care.
- Writes warnings users actually read.
- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- Users back up correctly, so fewer lost wallets.
- Fewer users locked out.
- Fewer stolen phrases.
- Trust in the wallet.
- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Mobile app studios, fintech, crypto wallets, any company shipping to app stores

Typical users: Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Say to Claude

- “Build the seed phrase backup flow.”
- “Design the backup flow for my wallet.”
- “Block screenshots on the phrase screen.”
- “Write the warning text for the recovery phrase.”

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## What you need

- Tools it may use: Expo.

## Rules and limits

- iOS: there is no API to block screenshots. You can only:
- blur or overlay the view on willResignActive so the app snapshot in the task switcher never contains the phrase
- Only after verification is the wallet marked backed-up and funds are receivable in the UI.
- Never autofill, never suggest, never remember. Disable keyboard learning on the field (autoCorrect={false}, spellCheck={false}, textContentType="none", keyboardType default).
- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-seed-phrase-i18n.svg" width="20" alt=""> [**Seed Phrase Localization**](../../../bvt-i18n-playbooks/skills/bvt-seed-phrase-i18n) (`bvt-seed-phrase-i18n`): Governs language handling for BIP-39 seed phrases in crypto wallets.
- <img src="../../../../docs/icons/bvt-mobile-secure-storage.svg" width="20" alt=""> [**Mobile &amp; Desktop Secure Storage**](../../../bvt-app-playbooks/skills/bvt-mobile-secure-storage) (`bvt-mobile-secure-storage`): Implements secure secret storage and hardware-backed key protection for crypto apps across the iOS Secure Enclave and Keychain, the Android Keystore…
- <img src="../../../../docs/icons/bvt-app-auth-biometrics.svg" width="20" alt=""> [**App Lock, Biometrics &amp; TOTP**](../../../bvt-app-playbooks/skills/bvt-app-auth-biometrics) (`bvt-app-auth-biometrics`): Implements app lock, biometric authentication and time-based one-time password two-factor for crypto apps across mobile and desktop.

## Tips and common mistakes

- Make users confirm a few words before continuing.
- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Should the app store the phrase?** Only encrypted with hardware protection; see secure storage.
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

In the Claude apps (web, desktop, phone): download [`bvt-seed-phrase-ux.zip`](../../../../dist/bvt-seed-phrase-ux.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
