<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-rn-native-modules.svg" width="96" align="right" alt="Native Modules symbol">

# Native Modules

`bvt-rn-native-modules` · part of [BVT App Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Designs and writes native modules for React Native apps when JavaScript cannot do the job, using Expo Modules API or TurboModules with JSI.

## What it is

Designs native modules when JavaScript cannot do the job, with the Expo Modules API or TurboModules.

In the skill's own words: Designs and writes native modules for React Native apps when JavaScript cannot do the job, using Expo Modules API or TurboModules with JSI. Use when a feature requires platform APIs, when moving a performance-critical or security-critical operation off the JavaScript thread, or when evaluating whether a native module is necessary at all.

It is one of 29 skills in the [BVT App Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Some jobs need native code: secure hardware, heavy maths, a system feature. A badly built bridge crashes the app or blocks the screen.

## What it does

- **First: do you need one?:** Write a native module only when one of these is true.
- **Which API:** Expo Modules API (Swift/Kotlin) — default. Far less boilerplate, works with config plugins, managed-workflow friendly.
- **Security-critical modules — the boundary rule:** For key operations, the native side owns the secret and exposes only an operation.
- **Interface design:** Async by default; sync only via JSI with a measured reason.
- **Platform parity:** Implement both platforms or fail loudly. A module that silently no-ops on Android and gates a security control is worse than absent.
- **Packaging:** Live in apps/wallet-mobile/modules/&lt;name&gt; (Expo local modules) until reused by a second app; only then extract to a package. Ship with a config plugin if it needs native config.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**First: do you need one?**

- Write a native module only when one of these is true:
- The platform API has no JS binding (Secure Enclave key ops, StrongBox, App Attest, FLAG_SECURE).
- Key material must never enter the JS heap.
- Profiling proves a JS hot path is the bottleneck.
- "It feels faster in native" is not a reason. Every native module is a build-breaking upgrade risk and doubles the surface you maintain.

**Which API**

- **Expo Modules API (Swift/Kotlin)** — default. Far less boilerplate, works with config plugins, managed-workflow friendly.
- **TurboModules + JSI (C++)** — only for synchronous, zero-copy, high-frequency paths.
- Never write a legacy bridge module. It will not survive the New Architecture.

**Security-critical modules — the boundary rule**

- For key operations, the **native side owns the secret and exposes only an operation**:
- There is no safe version of the second signature. If a JS dependency is compromised, anything the JS heap has touched is gone.

**Interface design**

- Async by default; sync only via JSI with a measured reason.
- Typed arrays (`Uint8Array`) for binary, never base64 strings for key material — base64 creates immutable JS strings you cannot wipe.
- Errors as rejected promises with a stable `code`, never a raw platform exception string.
- Keep the surface tiny. Every method is a permanent compatibility obligation.

**Platform parity**

- Implement both platforms or fail loudly. A module that silently no-ops on Android and gates a security control is worse than absent. Ship a runtime capability check (`isSecureEnclaveAvailable()`) and let the shell degrade explicitly.

**Packaging**

- Live in `apps/wallet-mobile/modules/` (Expo local modules) until reused by a second app; only then extract to a package. Ship with a config plugin if it needs native config. Document the required Expo SDK / RN version range in the module README.

</details>

## How it works

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Use points

- A feature needs a platform API
- Move heavy work to native code
- When to use it, from the skill: Use when a feature requires platform APIs, when moving a performance-critical or security-critical operation off the JavaScript thread, or when evaluating whether a native module is necessary at all.

## Help points

- Decides when native code is really needed.
- Designs modules with the Expo Modules API or TurboModules.
- Keeps heavy work off the main thread.
- Covers iOS and Android.
- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- Access to phone features without leaving the project.
- Native power without instability.
- Clean interfaces.
- Easier upgrades.
- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Mobile app studios, fintech, crypto wallets, any company shipping to app stores

Typical users: Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Say to Claude

- “Write a native module for secure key storage.”
- “Do I need a native module for this?”
- “Write an Expo module for secure key storage.”
- “My native call freezes the UI. Fix it.”

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## What you need

- Tools it may use: Expo.

## Rules and limits

- Write a native module only when one of these is true:
- Key material must never enter the JS heap.
- TurboModules + JSI (C++) — only for synchronous, zero-copy, high-frequency paths.
- Never write a legacy bridge module. It will not survive the New Architecture.
- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-rn-expo-conventions.svg" width="20" alt=""> [**React Native + Expo Conventions**](../../../bvt-app-playbooks/skills/bvt-rn-expo-conventions) (`bvt-rn-expo-conventions`): Writes React Native and Expo code to strict, crypto-safe conventions covering the New Architecture, Expo Router navigation, EAS Build, Submit and…
- <img src="../../../../docs/icons/bvt-mobile-secure-storage.svg" width="20" alt=""> [**Mobile &amp; Desktop Secure Storage**](../../../bvt-app-playbooks/skills/bvt-mobile-secure-storage) (`bvt-mobile-secure-storage`): Implements secure secret storage and hardware-backed key protection for crypto apps across the iOS Secure Enclave and Keychain, the Android Keystore…
- <img src="../../../../docs/icons/react-native-callstack.svg" width="20" alt=""> [**React Native (Callstack)**](../../../bvt-skill-loaders/skills/react-native-callstack) (`react-native-callstack`): Callstack's React Native skills: performance best practices, React Navigation, upgrading React Native, testing, brownfield migration, libraries and…

## Tips and common mistakes

- Check for an existing library first.
- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Expo Modules or TurboModules?** The playbook compares them.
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

In the Claude apps (web, desktop, phone): download [`bvt-rn-native-modules.zip`](../../../../dist/bvt-rn-native-modules.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
