<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-tauri-desktop.svg" width="96" align="right" alt="Tauri v2 Desktop Shell symbol">

# Tauri v2 Desktop Shell

`bvt-tauri-desktop` · part of [BVT App Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Builds and packages a crypto desktop app with Tauri version two, covering the capabilities and permissions model, webview content security policy, inter process communication, secret storage and Rust command design.

## What it is

Builds the desktop app with Tauri 2: permissions, content security, messaging between parts, secret storage and Rust commands.

In the skill's own words: Builds and packages a crypto desktop app with Tauri version two, covering the capabilities and permissions model, webview content security policy, inter process communication, secret storage and Rust command design. Use for any Tauri desktop shell code, tauri.conf.json changes, command definitions or desktop secret handling.

It is one of 29 skills in the [BVT App Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

A desktop app built with web technology can reach the user's files and system. Loose permissions turn a small web bug into full computer access.

## What it does

- **Why Tauri here:** System WebView + Rust backend: single-digit-MB binaries versus Electron's ~100MB+, materially lower memory, and a real permission model. The same web frontend as the PWA shell drives it.
- **Capabilities — default deny:** v2 replaces the v1 allowlist with capabilities: explicit permission sets scoped to window labels.
- **CSP:** Strict, in tauri.conf.json.
- **Command design:** Keep signing and key handling in Rust, expose narrow, validated commands.
- **Secrets:** tauri-plugin-stronghold (IOTA Stronghold vault).
- **Desktop security ceiling:** State it plainly in the UI: on desktop, any process running as the same user can read the OS keystore once the session is unlocked. The passphrase is the real protection. Hardware isolation means an external signer.
- **Build:** tauri build per target — Windows and Linux from Linux; macOS builds require macOS (CI runner). Signing and updates: see bvt-desktop-signing-updates.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Why Tauri here**

- System WebView + Rust backend: single-digit-MB binaries versus Electron's ~100MB+, materially lower memory, and a real permission model. The same web frontend as the PWA shell drives it. (Electron remains the fallback if a required capability is missing — Ledger Live ships desktop on Electron.)

**Capabilities — default deny**

- v2 replaces the v1 allowlist with **capabilities**: explicit permission sets scoped to window labels.
- Grant the narrowest permission that works; never `fs:allow-*` broadly.
- **Never grant command access to a remote origin.** The frontend is local; if a window can load remote content, it must have its own capability set with no privileged commands.
- Enable the **Isolation pattern** so IPC messages pass through a trusted sandbox before reaching Rust.

**CSP**

- Strict, in `tauri.conf.json`:
- No `unsafe-eval`. No wildcard `connect-src` — enumerate the RPC and API hosts.

**Command design**

- Keep signing and key handling in **Rust**, expose narrow, validated commands:
- The frontend never receives a private key. Validate every argument in Rust — an IPC argument is untrusted even from your own frontend, because a compromised dependency in the web bundle can call it.

**Secrets**

- `tauri-plugin-stronghold` (IOTA Stronghold vault).
- The password hash passed to the builder must be **exactly 32 bytes** — a Stronghold requirement.
- Default KDF is Argon2; **raise the parameters** above the modest defaults for a wallet.
- The salt sits beside the vault in plaintext; security reduces to the user's password. Enforce a real passphrase, not a 4-digit PIN.
- Confirm Stronghold's maintenance status before depending on it; the OS keystore holding an Argon2id-encrypted blob is a valid alternative.

**Desktop security ceiling**

- State it plainly in the UI: on desktop, any process running as the same user can read the OS keystore once the session is unlocked. The passphrase is the real protection. Hardware isolation means an external signer.

**Build**

- `tauri build` per target — Windows and Linux from Linux; **macOS builds require macOS** (CI runner). Signing and updates: see `bvt-desktop-signing-updates`.

</details>

## How it works

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Use points

- Add a desktop feature
- Change tauri.conf.json
- Store a secret safely on desktop
- When to use it, from the skill: Use for any Tauri desktop shell code, tauri.

## Help points

- Builds with Tauri 2.
- Sets narrow permissions.
- Sets a content security policy.
- Designs safe messaging and Rust commands, and stores secrets safely.
- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- Small, secure desktop apps.
- A small, fast desktop app.
- Tight security by design.
- One codebase for Windows, macOS and Linux.
- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

App studios, fintech, crypto wallets and exchanges, SaaS

Typical users: Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Say to Claude

- “Add a Rust command to my Tauri app.”
- “Set up a Tauri 2 desktop app for my wallet.”
- “Review my Tauri capabilities.”
- “Write a Rust command to sign safely.”

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## What you need

- Tools it may use: Rust.

## Rules and limits

- Grant the narrowest permission that works; never fs:allow- broadly.
- Never grant command access to a remote origin. The frontend is local; if a window can load remote content, it must have its own capability set with no privileged commands.
- The frontend never receives a private key. Validate every argument in Rust — an IPC argument is untrusted even from your own frontend, because a compromised dependency in the web bundle can call it.
- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-desktop-signing-updates.svg" width="20" alt=""> [**Desktop Signing &amp; Auto-Update**](../../../bvt-app-playbooks/skills/bvt-desktop-signing-updates) (`bvt-desktop-signing-updates`): Handles desktop code signing, notarization and auto update for desktop apps on Windows, macOS and Linux.
- <img src="../../../../docs/icons/bvt-app-checks.svg" width="20" alt=""> [**BVT app checks**](../../../bvt-security/skills/bvt-app-checks) (`bvt-app-checks`): Find risky settings in your own desktop, browser-extension and phone apps: Tauri 2 capabilities, Electron window settings, Chrome MV3 manifests…
- <img src="../../../../docs/icons/bvt-shared-core-monorepo.svg" width="20" alt=""> [**Shared-Core Monorepo**](../../../bvt-app-playbooks/skills/bvt-shared-core-monorepo) (`bvt-shared-core-monorepo`): Enforces your shared-core monorepo architecture using pnpm workspaces and Turborepo, with packages for crypto, RPC and business logic and thin…

## Tips and common mistakes

- Grant each window only the permissions it uses.
- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Tauri or Electron?** The playbook explains why Tauri is chosen here and the trade-offs.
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

In the Claude apps (web, desktop, phone): download [`bvt-tauri-desktop.zip`](../../../../dist/bvt-tauri-desktop.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
