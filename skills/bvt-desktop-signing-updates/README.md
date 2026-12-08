<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-desktop-signing-updates.svg" width="96" align="right" alt="Desktop Signing &amp; Auto-Update symbol">

# Desktop Signing &amp; Auto-Update

`bvt-desktop-signing-updates` · part of [BVT App Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Handles desktop code signing, notarization and auto update for desktop apps on Windows, macOS and Linux.

## What it is

Desktop code signing, notarisation and auto-update on Windows, macOS and Linux.

In the skill's own words: Handles desktop code signing, notarization and auto update for desktop apps on Windows, macOS and Linux. Use when preparing a desktop release, configuring the Tauri or Electron updater, obtaining or rotating signing certificates, or diagnosing an unsigned or blocked installer.

It is one of 29 skills in the [BVT App Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

An unsigned desktop app triggers scary warnings, and an updater without signature checks can install malware.

## What it does

- **Why this is not optional:** An unsigned wallet installer triggers SmartScreen on Windows and Gatekeeper on macOS. Users who are told "this app may be dangerous" by their OS while installing a crypto wallet will not install it — and those who click...
- **Windows:** Code-signing certificate: OV (cheaper, SmartScreen reputation must be earned over time and downloads) or EV (hardware token, instant SmartScreen reputation).
- **macOS:** Apple Developer ID Application certificate (requires the $99/yr Apple Developer Program — the same enrollment as iOS).
- **Linux:** AppImage / .deb / .rpm. GPG-sign the artifacts and publish the public key. No OS-level gatekeeper, so the signature is for users and package managers.
- **Tauri updater — the key you cannot lose:** Updates are signed with minisign (Ed25519). Signature verification cannot be disabled.
- **Release checklist:** [ ] version bumped consistently across tauri.conf.json, package.json, Cargo.toml

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Why this is not optional**

- An unsigned wallet installer triggers SmartScreen on Windows and Gatekeeper on macOS. Users who are told "this app may be dangerous" by their OS while installing a crypto wallet will not install it — and those who click through are exactly the users you least want trained to ignore that warning.

**Windows**

- Code-signing certificate: **OV** (cheaper, SmartScreen reputation must be earned over time and downloads) or **EV** (hardware token, instant SmartScreen reputation). **Azure Trusted Signing** is the low-cost modern route (~$10/month tier) and avoids managing a token.
- Sign the installer **and** the executable.
- Reputation resets on certificate change — plan renewals before expiry, don't switch issuers casually.

**macOS**

- **Apple Developer ID Application** certificate (requires the $99/yr Apple Developer Program — the same enrollment as iOS).
- Sign with hardened runtime, then **notarize** via `notarytool`, then **staple** the ticket. Notarization is mandatory; without it Gatekeeper blocks the app on any Mac.
- macOS signing and notarization require a macOS machine — use a CI macOS runner.

**Linux**

- AppImage / .deb / .rpm. GPG-sign the artifacts and publish the public key. No OS-level gatekeeper, so the signature is for users and package managers.

**Tauri updater — the key you cannot lose**

- Updates are signed with **minisign (Ed25519)**. Signature verification **cannot be disabled**.
- **Back up the updater private key and its password, off-machine, in two places.** Losing it means every already-installed client can never be updated again. There is no recovery path — you would have to get users to manually reinstall.
- Keep the updater key separate from the OS code-signing key, and separate from anything that touches the chain.
- Serve the update manifest over HTTPS from a host you control; pin the endpoint in config.

**Release checklist**

- [ ] version bumped consistently across `tauri.conf.json`, `package.json`, `Cargo.toml`
- [ ] Windows installer + exe signed and timestamped
- [ ] macOS signed, notarized, stapled — verified with `spctl -a -vv`
- [ ] Linux artifacts GPG-signed
- [ ] update manifest signed with minisign, served over HTTPS
- [ ] tested an actual upgrade from the previous released version, not a clean install
- [ ] changelog published

</details>

## How it works

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Use points

- Prepare a desktop release
- Set up the updater
- Get or rotate a signing certificate
- When to use it, from the skill: Use when preparing a desktop release, configuring the Tauri or Electron updater, obtaining or rotating signing certificates, or diagnosing an unsigned or blocked installer.

## Help points

- Signs Windows, macOS and Linux builds.
- Notarises macOS apps.
- Sets up auto-update with signed updates.
- Protects the signing keys.
- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- Users install without scary warnings and get updates safely. Wallet connection playbooks (4) How wallets talk to chains and dapps, and how to fix them when they do not. Where it is used: Wallet makers, dapp developers, blockchain support teams
- Installs without warnings.
- Safe automatic updates.
- User trust.
- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Mobile app studios, fintech, crypto wallets, any company shipping to app stores

Typical users: Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Say to Claude

- “Set up signed auto-updates for my Tauri app.”
- “Sign my Tauri app for Windows.”
- “Set up auto-update for my desktop app.”
- “Notarize my macOS build.”

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Reputation resets on certificate change — plan renewals before expiry, don't switch issuers casually.
- Back up the updater private key and its password, off-machine, in two places. Losing it means every already-installed client can never be updated again.
- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-tauri-desktop.svg" width="20" alt=""> [**Tauri v2 Desktop Shell**](../../../bvt-app-playbooks/skills/bvt-tauri-desktop) (`bvt-tauri-desktop`): Builds and packages a crypto desktop app with Tauri version two, covering the capabilities and permissions model, webview content security policy…
- <img src="../../../../docs/icons/apple-signing.svg" width="20" alt=""> [**Apple signing without a Mac**](../../../bvt-apple-builder/skills/apple-signing) (`apple-signing`): Sets up and renews Apple signing with no Mac.
- <img src="../../../../docs/icons/bvt-app-checks.svg" width="20" alt=""> [**BVT app checks**](../../../bvt-security/skills/bvt-app-checks) (`bvt-app-checks`): Find risky settings in your own desktop, browser-extension and phone apps: Tauri 2 capabilities, Electron window settings, Chrome MV3 manifests…

## Tips and common mistakes

- Keep the update signing key offline or in a secure store.
- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Do I need a paid certificate?** For Windows and macOS trust, yes; the playbook explains the options.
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

In the Claude apps (web, desktop, phone): download [`bvt-desktop-signing-updates.zip`](../../../../dist/bvt-desktop-signing-updates.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
