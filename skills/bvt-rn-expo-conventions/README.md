<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-rn-expo-conventions.svg" width="96" align="right" alt="React Native + Expo Conventions symbol">

# React Native + Expo Conventions

`bvt-rn-expo-conventions` · part of [BVT App Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Writes React Native and Expo code to strict, crypto-safe conventions covering the New Architecture, Expo Router navigation, EAS Build, Submit and Update, config plugins and native module boundaries.

## What it is

React Native and Expo rules: New Architecture, Expo Router, EAS Build, Submit and Update, config plugins.

In the skill's own words: Writes React Native and Expo code to strict, crypto-safe conventions covering the New Architecture, Expo Router navigation, EAS Build, Submit and Update, config plugins and native module boundaries. Use for any Expo or React Native app shell code, navigation structure, native dependency choices, or build profile configuration.

It is one of 29 skills in the [BVT App Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

React Native and Expo change quickly. Projects that mix old and new patterns break on upgrade.

## What it does

- **Baseline:** Expo SDK with the New Architecture (Fabric + TurboModules). It is default from RN 0.76 and from RN 0.82 it is the only architecture — the opt-out flags (newArchEnabled=false, RCTNEWARCHENABLED=0) are ignored and the...
- **Managed workflow + config plugins, not bare:** Stay managed. Native config changes go through config plugins in app.config.ts, never by hand-editing ios/ or android/.
- **Expo Router:** File-based routing. Groups for auth state.
- **EAS:** Build profiles: development (dev client) · preview (internal distribution, TestFlight/Play internal) · production.
- **Runtime versions:** Set runtimeVersion policy to appVersion or a fingerprint so an OTA bundle can never land on an incompatible binary. A mismatched update is a crash loop on user devices with no local fix.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Baseline**

- Expo SDK with the **New Architecture (Fabric + TurboModules)**. It is default from RN 0.76 and from RN 0.82 it is the **only** architecture — the opt-out flags (`newArchEnabled=false`, `RCT_NEW_ARCH_ENABLED=0`) are ignored and the legacy architecture is frozen. Assume New Arch; do not write bridge-era code.
- **Before adding any native dependency**, confirm New Architecture support. An unmaintained native module is a hard blocker, not a slow path. Prefer an Expo module or a JSI-based library.
- Pin the SDK. Upgrade deliberately, one SDK at a time, with `npx expo-doctor` and `npx expo install --check` clean before shipping.

**Managed workflow + config plugins, not bare**

- Stay managed. Native config changes go through **config plugins** in `app.config.ts`, never by hand-editing `ios/` or `android/`. Hand-edited native directories are silently discarded by prebuild and are the main cause of "it works locally, breaks on EAS".
- Prebuild artifacts are generated, not source: `ios/` and `android/` stay gitignored.

**Expo Router**

- File-based routing. Groups for auth state:
- The lock gate lives in the root layout and redirects, so no screen can be reached while locked — including via a deep link.

**EAS**

- Build profiles: `development` (dev client) · `preview` (internal distribution, TestFlight/Play internal) · `production`.
- `eas build`, `eas submit`, `eas update`. All run from Linux/WSL2 — see `bvt-ci-mobile-no-mac`.
- **OTA rule:** `eas update` ships **JS and asset changes only**. Any native dependency change, permission change, or config-plugin change needs a new binary. Never use OTA to alter behaviour the store reviewed — that is a policy violation, not a grey area.

**Runtime versions**

- Set `runtimeVersion` policy to `appVersion` or a fingerprint so an OTA bundle can never land on an incompatible binary. A mismatched update is a crash loop on user devices with no local fix.

**Rules**

- No `react-native` import inside `packages/*` — shells only.
- Every native permission is declared with a purpose string that survives review.
- Test on a **release build on a real device** before submission; Hermes release behaviour differs from dev.

</details>

## How it works

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Use points

- Any React Native or Expo code
- Add navigation
- Configure a build
- When to use it, from the skill: Use for any Expo or React Native app shell code, navigation structure, native dependency choices, or build profile configuration.

## Help points

- Follows the New Architecture.
- Uses Expo Router.
- Uses EAS Build, Submit and Update.
- Uses config plugins instead of manual native edits.
- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- Consistent mobile code that builds first time.
- Easier upgrades.
- Builds that repeat.
- Code other Expo developers recognise.
- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Mobile app studios, fintech, crypto wallets, any company shipping to app stores

Typical users: Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Say to Claude

- “Add a new screen with Expo Router.”
- “Set up my Expo app the standard way.”
- “Move my app to Expo Router.”
- “Ship a fix with EAS Update.”

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## What you need

- Tools it may use: Expo.

## Rules and limits

- Expo SDK with the New Architecture (Fabric + TurboModules). It is default from RN 0.76 and from RN 0.82 it is the only architecture — the opt-out flags (newArchEnabled=false, RCTNEWARCHENABLED=0) are ignored...
- Stay managed. Native config changes go through config plugins in app.config.ts, never by hand-editing ios/ or android/.
- OTA rule: eas update ships JS and asset changes only. Any native dependency change, permission change, or config-plugin change needs a new binary.
- Set runtimeVersion policy to appVersion or a fingerprint so an OTA bundle can never land on an incompatible binary. A mismatched update is a crash loop on user devices with no local fix.
- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/expo.svg" width="20" alt=""> [**Expo**](../../../bvt-skill-loaders/skills/expo) (`expo`): Expo's official skills for Expo and React Native apps: Expo Router, native UI, data fetching, upgrades, EAS Build, EAS Update, app store submission…
- <img src="../../../../docs/icons/react-native-callstack.svg" width="20" alt=""> [**React Native (Callstack)**](../../../bvt-skill-loaders/skills/react-native-callstack) (`react-native-callstack`): Callstack's React Native skills: performance best practices, React Navigation, upgrading React Native, testing, brownfield migration, libraries and…
- <img src="../../../../docs/icons/bvt-ci-mobile-no-mac.svg" width="20" alt=""> [**Mobile CI Without a Mac**](../../../bvt-app-playbooks/skills/bvt-ci-mobile-no-mac) (`bvt-ci-mobile-no-mac`): Builds, signs and ships iOS and Android apps from a Linux or Windows Subsystem for Linux machine with no Mac, using cloud build services.

## Tips and common mistakes

- Keep native changes in config plugins.
- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Bare React Native or Expo?** The playbook explains the trade-offs.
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

In the Claude apps (web, desktop, phone): download [`bvt-rn-expo-conventions.zip`](../../../../dist/bvt-rn-expo-conventions.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
