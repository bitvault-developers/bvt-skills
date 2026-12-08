<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-mobile-threat-hardening.svg" width="96" align="right" alt="Threat Hardening symbol">

# Threat Hardening

`bvt-mobile-threat-hardening` · part of [BVT App Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Hardens crypto mobile and desktop apps against device-level compromise.

## What it is

Hardens apps against a compromised device: root and jailbreak detection, integrity proof, certificate pinning, anti-tamper and obfuscation.

In the skill's own words: Hardens crypto mobile and desktop apps against device-level compromise. Use when adding root or jailbreak detection, integrity attestation, certificate pinning, anti-tampering or obfuscation, or when deciding how the app should behave on a device it does not trust.

It is one of 29 skills in the [BVT App Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

On a rooted or infected phone, other software can watch or change your app. A money app must notice and respond.

## What it does

- **Integrity attestation:** Android: Play Integrity API. Verify the token server-side — a client-side verdict is worthless. Check device, app and account integrity verdicts.
- **Root / jailbreak detection:** Detect and degrade, don't block, for the non-custodial wallet: warn clearly, disable biometric-gated auto-unlock, and require the PIN each time.
- **Certificate pinning:** Pin the RPC and API endpoints. Pin to the SPKI hash of an intermediate or a backup key, not a leaf certificate, and ship at least two pins including a not-yet-deployed backup.
- **Anti-tampering:** Verify the signing certificate at runtime (Android) / bundle identifier and receipt (iOS).
- **Overlay and input attacks:** Android: filterTouchesWhenObscured on approve/sign buttons to defeat tapjacking overlays.
- **Debug surface:** Release builds must have: no remote debugging, no dev menu, no verbose logging, no source maps shipped to the device, and Flipper/dev-only native modules excluded.
- **Honest framing:** Everything here raises the attacker's cost. The security boundary is the hardware keystore and the user's passphrase, not detection code. Write the threat model down and do not let hardening theatre substitute for it.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Integrity attestation**

- **Android: Play Integrity API.** Verify the token **server-side** — a client-side verdict is worthless. Check device, app and account integrity verdicts.
- **iOS: App Attest / DeviceCheck.** Same rule: assertion verified server-side.
- Attestation gates **server-side privileges** (withdrawal endpoints, exchange API keys), not local wallet features. A non-custodial wallet that refuses to open on a rooted device just loses the user.

**Root / jailbreak detection**

- Detect and **degrade, don't block**, for the non-custodial wallet: warn clearly, disable biometric-gated auto-unlock, and require the PIN each time. For custodial paths (exchange, crypto bank), a failed integrity check blocks the privileged action server-side.
- Detection is a speed bump — every check is defeatable. Never rely on it as a security boundary; layer it.

**Certificate pinning**

- Pin the RPC and API endpoints. Pin to the **SPKI hash of an intermediate or a backup key**, not a leaf certificate, and ship **at least two pins** including a not-yet-deployed backup. A single leaf pin plus a certificate rotation equals a bricked app with no remote fix. Ship a documented un-pin path via a forced update, and never pin in a way that OTA cannot recover.

**Anti-tampering**

- Verify the signing certificate at runtime (Android) / bundle identifier and receipt (iOS).
- ProGuard/R8 for Android release builds; Hermes bytecode on RN already limits casual JS reading.
- Obfuscation raises cost, it does not provide secrecy. **Never ship a secret in the bundle** — there is no such thing as a client-side secret.

**Overlay and input attacks**

- Android: `filterTouchesWhenObscured` on approve/sign buttons to defeat tapjacking overlays.
- Disable third-party keyboard capture on secret fields where the platform allows.
- Reject deep links that trigger a signing action without an explicit in-app confirmation screen.

**Debug surface**

- Release builds must have: no remote debugging, no dev menu, no verbose logging, no source maps shipped to the device, and Flipper/dev-only native modules excluded. Verify by inspecting the release artifact, not the config.

**Honest framing**

- Everything here raises the attacker's cost. **The security boundary is the hardware keystore and the user's passphrase**, not detection code. Write the threat model down and do not let hardening theatre substitute for it.

</details>

## How it works

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Use points

- Add root detection
- Add pinning
- Review hardening before release
- When to use it, from the skill: Use when adding root or jailbreak detection, integrity attestation, certificate pinning, anti-tampering or obfuscation, or when deciding how the app should behave on a device it does not trust.
- As part of a bigger job: Wallet: crypto primitives, secure storage, recovery-phrase screens, biometrics, threat hardening.

## Help points

- Detects root and jailbreak.
- Uses integrity proof from the platform.
- Pins certificates.
- Adds anti-tamper and obfuscation.
- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- Harder for malware and modified apps to steal from users.
- Harder to attack on a bad device.
- Fake app copies rejected by the server.
- User funds better protected.
- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Mobile app studios, fintech, crypto wallets, any company shipping to app stores

Typical users: Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Say to Claude

- “Add jailbreak detection and certificate pinning.”
- “Add root detection to my wallet.”
- “Set up Play Integrity and App Attest.”
- “Pin my API certificate.”

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Detect and degrade, don't block, for the non-custodial wallet: warn clearly, disable biometric-gated auto-unlock, and require the PIN each time.
- Detection is a speed bump — every check is defeatable. Never rely on it as a security boundary; layer it.
- Ship a documented un-pin path via a forced update, and never pin in a way that OTA cannot recover.
- Obfuscation raises cost, it does not provide secrecy. Never ship a secret in the bundle — there is no such thing as a client-side secret.
- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-stop-rea.svg" width="20" alt=""> [**BVT STOP REA**](../../../bvt-stop-rea) (`bvt-stop-rea`): Hardens your own apps against reverse-engineering and cloning, including AI-agent RE (REA-style): thin-shell + server authority/TEE, Clone Guard…
- <img src="../../../../docs/icons/bvt-mobile-secure-storage.svg" width="20" alt=""> [**Mobile &amp; Desktop Secure Storage**](../../../bvt-app-playbooks/skills/bvt-mobile-secure-storage) (`bvt-mobile-secure-storage`): Implements secure secret storage and hardware-backed key protection for crypto apps across the iOS Secure Enclave and Keychain, the Android Keystore…
- <img src="../../../../docs/icons/bvt-app-checks.svg" width="20" alt=""> [**BVT app checks**](../../../bvt-security/skills/bvt-app-checks) (`bvt-app-checks`): Find risky settings in your own desktop, browser-extension and phone apps: Tauri 2 capabilities, Electron window settings, Chrome MV3 manifests…

## Tips and common mistakes

- Decide what the app does on a risky device: warn, limit or block.
- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Can detection be bypassed?** Yes, by skilled attackers; server-side checks make it matter less.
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

In the Claude apps (web, desktop, phone): download [`bvt-mobile-threat-hardening.zip`](../../../../dist/bvt-mobile-threat-hardening.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
