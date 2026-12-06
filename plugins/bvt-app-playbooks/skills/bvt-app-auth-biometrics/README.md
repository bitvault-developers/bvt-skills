<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-app-auth-biometrics.svg" width="96" align="right" alt="App Lock, Biometrics &amp; TOTP symbol">

# App Lock, Biometrics &amp; TOTP

`bvt-app-auth-biometrics` · part of [BVT App Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Implements app lock, biometric authentication and time-based one-time password two-factor for crypto apps across mobile and desktop.

## What it is

App lock, Face ID, Touch ID or fingerprint, PIN fallback and authenticator-code two-factor.

In the skill's own words: Implements app lock, biometric authentication and time-based one-time password two-factor for crypto apps across mobile and desktop. Use when adding Face ID, Touch ID or fingerprint gating, PIN fallback, auto-lock timeouts, TOTP enrolment and verification, or deciding which actions require re-authentication.

It is one of 29 skills in the [BVT App Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

A wallet or trading app left open on a phone is open to anyone who picks it up. App lock, biometrics and two-factor must be done with the platform's secure tools, not home-made checks.

## What it does

- **Layers, and what each actually protects:** State this in the UI. A user who believes 2FA protects their funds will store the seed carelessly.
- **Biometric gating:** iOS: LocalAuthentication (.deviceOwnerAuthenticationWithBiometrics), with device passcode as the fallback policy.
- **Re-authenticate for:** sending funds · revealing the seed · exporting a private key · changing security settings · adding a withdrawal destination · enabling/disabling 2FA. Not for viewing balances.
- **Auto-lock:** Default 5 minutes idle. Also lock on: app backgrounded past a short grace period, device lock, explicit lock.
- **TOTP (Google Authenticator compatible):** RFC 6238 · 30s step · SHA-1 · 6 digits · ±1 step drift window (accept previous, current, next).
- **Never:** A "remember me for 30 days" bypass on a signing gate.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Layers, and what each actually protects**

- **App lock (PIN/biometric):** device-in-hand access · the seed if extracted from storage
- **Hardware-backed storage:** key at rest · a compromised running app
- **TOTP 2FA:** app/account access · funds, if the seed leaks
- State this in the UI. A user who believes 2FA protects their funds will store the seed carelessly.

**Biometric gating**

- iOS: `LocalAuthentication` (`.deviceOwnerAuthenticationWithBiometrics`), with device passcode as the fallback policy.
- Android: `BiometricPrompt` with `setAllowedAuthenticators(BIOMETRIC_STRONG | DEVICE_CREDENTIAL)`. **`BIOMETRIC_WEAK` is not acceptable** for a signing gate.
- Expo: `expo-local-authentication`, but the gate must be tied to the **keystore access control**, not just a UI boolean. A biometric check that only sets `unlocked = true` in JS is trivially bypassed on a rooted device — the key must be unreadable without the biometric.
- Re-enrolment: `.biometryCurrentSet` on iOS and `setInvalidatedByBiometricEnrollment(true)` on Android, so adding a new face/finger invalidates the key.

**Re-authenticate for**

- sending funds · revealing the seed · exporting a private key · changing security settings · adding a withdrawal destination · enabling/disabling 2FA. Not for viewing balances.

**Auto-lock**

- Default 5 minutes idle. Also lock on: app backgrounded past a short grace period, device lock, explicit lock. On lock, **wipe the in-memory key and the account-scoped query cache** (see `bvt-app-state-management`), then reset navigation.

**TOTP (Google Authenticator compatible)**

- RFC 6238 · 30s step · SHA-1 · 6 digits · **±1 step drift window** (accept previous, current, next).
- Provision with an `otpauth://totp/:?secret=...&issuer=` URI plus QR.
- Show the secret in plaintext as a manual-entry fallback.
- **Generate recovery codes at enrolment**, require the user to acknowledge them, and store them hashed.
- Store the TOTP secret in secure storage, encrypted, same as any other secret.
- Rate-limit verification attempts and lock out with backoff — TOTP is 6 digits and brute-forceable without it.

**Never**

- A "remember me for 30 days" bypass on a signing gate.
- Biometric state cached across a cold start.
- Falling back to no auth when biometrics are unavailable — fall back to the PIN.

</details>

## How it works

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Use points

- Add a lock screen
- Require biometrics for sending
- Add 2FA
- When to use it, from the skill: Use when adding Face ID, Touch ID or fingerprint gating, PIN fallback, auto-lock timeouts, TOTP enrolment and verification, or deciding which actions require re-authentication.

## Help points

- Adds app lock with Face ID, Touch ID or fingerprint.
- Adds a PIN fallback.
- Adds authenticator-code two-factor.
- Decides which actions need a fresh check.
- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- Strong protection that is still quick for the user.
- Funds protected on a lost phone.
- A login users find easy.
- Fewer account takeovers.
- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Mobile app studios, fintech, crypto wallets, any company shipping to app stores

Typical users: Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Say to Claude

- “Require Face ID before sending funds.”
- “Add Face ID lock to my wallet app.”
- “Require biometrics before sending funds.”
- “Add authenticator 2FA to login.”

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## What you need

- Tools it may use: Expo.

## Rules and limits

- Expo: expo-local-authentication, but the gate must be tied to the keystore access control, not just a UI boolean.
- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-mobile-secure-storage.svg" width="20" alt=""> [**Mobile &amp; Desktop Secure Storage**](../../../bvt-app-playbooks/skills/bvt-mobile-secure-storage) (`bvt-mobile-secure-storage`): Implements secure secret storage and hardware-backed key protection for crypto apps across the iOS Secure Enclave and Keychain, the Android Keystore…
- <img src="../../../../docs/icons/bvt-seed-phrase-ux.svg" width="20" alt=""> [**Seed Phrase UX &amp; Screen Protection**](../../../bvt-app-playbooks/skills/bvt-seed-phrase-ux) (`bvt-seed-phrase-ux`): Builds seed phrase creation, backup, verification and recovery screens for crypto wallets with correct screen-capture protection and clipboard…
- <img src="../../../../docs/icons/bvtwallet-architecture.svg" width="20" alt=""> [**Self-Custody Wallet Architecture**](../../../bvt-crypto-architecture/skills/bvtwallet-architecture) (`bvtwallet-architecture`): Builds self-custody wallet features across web, mobile and browser extension builds.

## Tips and common mistakes

- Ask again for biometrics before any transfer.
- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is biometrics alone enough?** It unlocks a key on the device; the playbook pairs it with a PIN and server checks.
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

In the Claude apps (web, desktop, phone): download [`bvt-app-auth-biometrics.zip`](../../../../dist/bvt-app-auth-biometrics.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
