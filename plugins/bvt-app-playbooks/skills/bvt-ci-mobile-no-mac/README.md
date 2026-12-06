<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-ci-mobile-no-mac.svg" width="96" align="right" alt="Mobile CI Without a Mac symbol">

# Mobile CI Without a Mac

`bvt-ci-mobile-no-mac` · part of [BVT App Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Builds, signs and ships iOS and Android apps from a Linux or Windows Subsystem for Linux machine with no Mac, using cloud build services.

## What it is

Builds, signs and ships iOS and Android apps from Linux or Windows (WSL) with no Mac, using cloud builders.

In the skill's own words: Builds, signs and ships iOS and Android apps from a Linux or Windows Subsystem for Linux machine with no Mac, using cloud build services. Use when setting up mobile continuous integration, configuring build credentials, submitting to the stores from a Linux box, or estimating build costs.

It is one of 29 skills in the [BVT App Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

iOS builds need macOS, and many teams work on Linux or Windows. Without a pipeline, every release is manual.

## What it does

- **What is and is not possible:** Possible from Linux/WSL2: everything — iOS builds, signing, TestFlight upload, App Store Connect submission — via cloud macOS runners.
- **EAS pricing shape (verify at signup — plans move):** Free: ~15 iOS + 15 Android builds/month, OTA updates to ~1,000 MAU.
- **The lever that keeps you on the free tier:** EAS Update. JS-only changes ship without a build. Batch native changes (new dependency, permission, config plugin) into deliberate release trains instead of one-off builds.
- **Credentials:** Let EAS manage iOS certificates and provisioning profiles; it is the most common source of self-managed breakage.
- **Pipeline shape:** PR → lint + typecheck + unit tests (Linux, fast, free)
- **Local development without a Mac:** Android emulator locally. iOS via Expo Dev Client on a physical iPhone with EAS-built dev builds — you can develop iOS features daily from Linux, you just cannot debug native iOS code.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**What is and is not possible**

- **Possible from Linux/WSL2:** everything — iOS builds, signing, TestFlight upload, App Store Connect submission — via cloud macOS runners. **Not possible:** running Xcode locally, or attaching a local iOS simulator/device debugger. Building macOS desktop binaries also needs a macOS runner. **Not acceptable:** macOS in a VM on non-Apple hardware. It violates Apple's licence and will not be a stable release pipeline.

**Options**

- EAS Build (recommended): Expo-native · `eas build` / `eas submit` from the CLI; manages certificates and provisioning profiles for you
- **Codemagic:** CI platform · free tier, paid from ~$39/mo
- **GitHub Actions macOS runner:** generic CI · 2,000 free minutes/month but macOS is billed at a **10× multiplier**, so it burns fast
- **Xcode Cloud:** Apple · tightly integrated, Apple-account bound

**EAS pricing shape (verify at signup — plans move)**

- **Free:** ~15 iOS + 15 Android builds/month, OTA updates to ~1,000 MAU.
- **Starter ~$19/mo**, **Production ~$199/mo** with build credits included.
- Pay-as-you-go roughly $3/iOS build.
- **Start free. Move to Starter when you exceed ~15 iOS builds a month.**

**The lever that keeps you on the free tier**

- **EAS Update.** JS-only changes ship without a build. Batch native changes (new dependency, permission, config plugin) into deliberate release trains instead of one-off builds. A disciplined team ships weekly binaries and daily OTA updates.

**Credentials**

- Let EAS manage iOS certificates and provisioning profiles; it is the most common source of self-managed breakage. For Android, generate the upload keystore once and **back it up off-machine** — losing it means you cannot update the app on Play without Google's key-reset process.
- Never commit a keystore, a `.p8` App Store Connect key, or a service-account JSON. They belong in EAS secrets / CI secrets.

**Pipeline shape**

- Run everything cheap on Linux; spend macOS minutes only on the release build.

**Local development without a Mac**

- Android emulator locally. iOS via **Expo Dev Client on a physical iPhone** with EAS-built dev builds — you can develop iOS features daily from Linux, you just cannot debug native iOS code. If a native iOS module needs real debugging, that is the one task that justifies borrowing or renting a Mac.

</details>

## How it works

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Use points

- Set up mobile CI
- Build iOS without a Mac
- Automate store uploads
- When to use it, from the skill: Use when setting up mobile continuous integration, configuring build credentials, submitting to the stores from a Linux box, or estimating build costs.

## Help points

- Builds iOS and Android in the cloud.
- Signs both.
- Ships to the stores from CI.
- Works from Linux or Windows with WSL.
- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- No Mac purchase needed to ship iPhone apps.
- No Mac needed.
- One-command releases.
- The same build every time.
- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Mobile app studios, fintech, crypto wallets, any company shipping to app stores

Typical users: Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Say to Claude

- “Set up iOS builds from WSL.”
- “Set up CI for my Expo app with no Mac.”
- “Build and submit iOS from GitHub Actions.”
- “Sign my Android build in CI.”

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## What you need

- Tools it may use: Expo, Xcode.

## Rules and limits

- EAS Update. JS-only changes ship without a build. Batch native changes (new dependency, permission, config plugin) into deliberate release trains instead of one-off builds.
- Never commit a keystore, a .p8 App Store Connect key, or a service-account JSON. They belong in EAS secrets / CI secrets.
- Run everything cheap on Linux; spend macOS minutes only on the release build.
- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-apple-builder.svg" width="20" alt=""> [**BVT Apple Builder**](../../../bvt-apple-builder/skills/bvt-apple-builder) (`bvt-apple-builder`): Builds, signs and ships iPhone, iPad and Mac apps with no Mac, using cloud Mac builders.
- <img src="../../../../docs/icons/apple-signing.svg" width="20" alt=""> [**Apple signing without a Mac**](../../../bvt-apple-builder/skills/apple-signing) (`apple-signing`): Sets up and renews Apple signing with no Mac.
- <img src="../../../../docs/icons/expo.svg" width="20" alt=""> [**Expo**](../../../bvt-skill-loaders/skills/expo) (`expo`): Expo's official skills for Expo and React Native apps: Expo Router, native UI, data fetching, upgrades, EAS Build, EAS Update, app store submission…

## Tips and common mistakes

- Store signing files in CI secrets, never in the repo.
- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is cloud building free?** Free tiers exist; the playbook notes the limits.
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

In the Claude apps (web, desktop, phone): download [`bvt-ci-mobile-no-mac.zip`](../../../../dist/bvt-ci-mobile-no-mac.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
