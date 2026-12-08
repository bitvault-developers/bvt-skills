<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-shared-core-monorepo.svg" width="96" align="right" alt="Shared-Core Monorepo symbol">

# Shared-Core Monorepo

`bvt-shared-core-monorepo` · part of [BVT App Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Enforces your shared-core monorepo architecture using pnpm workspaces and Turborepo, with packages for crypto, RPC and business logic and thin per-platform app shells.

## What it is

One shared code core (crypto, network, business logic) with thin app shells per platform, using pnpm workspaces and Turborepo.

In the skill's own words: Enforces your shared-core monorepo architecture using pnpm workspaces and Turborepo, with packages for crypto, RPC and business logic and thin per-platform app shells. Use when creating or moving files between packages, adding dependencies, wiring imports across web, mobile, desktop or extension, or reviewing code for platform leakage.

It is one of 29 skills in the [BVT App Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Writing the same wallet logic separately for mobile, desktop, web and extension multiplies bugs by four.

## What it does

- **Tooling:** pnpm workspaces (strict resolution surfaces phantom dependencies) + Turborepo (task graph and caching) + TypeScript project references. Internal deps use the workspace protocol: "@yourapp/core": "workspace:".
- **The one rule that matters:** packages/core must never import react-native, react-dom, expo-, chrome., window, document, fs, or any platform API. Not behind a conditional. Not behind a try/catch.
- **Dependency direction:** Shells → packages. Never the reverse. A package importing from apps/ is always a bug.
- **Platform differences:** When behaviour genuinely differs by platform, the shell injects the implementation, core defines the interface.
- **Checklist for any new file:** [ ] Is it pure logic? → packages/

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Tooling**

- **pnpm workspaces** (strict resolution surfaces phantom dependencies) + **Turborepo** (task graph and caching) + TypeScript project references. Internal deps use the workspace protocol: `"@yourapp/core": "workspace:*"`.
- Metro supports monorepos but needs `watchFolders` pointed at the repo root and `nodeModulesPaths` covering both the app and the root — the classic "module not found in the monorepo but fine standalone" failure.

**The one rule that matters**

- **`packages/core` must never import `react-native`, `react-dom`, `expo-*`, `chrome.*`, `window`, `document`, `fs`, or any platform API.** Not behind a conditional. Not behind a try/catch.
- Enforce it, don't trust it:
- applied to `packages/core`, `packages/rpc`, `packages/business` via an ESLint override. CI fails on violation.

**Dependency direction**

- Shells → packages. Never the reverse. A package importing from `apps/` is always a bug. `core` ← `rpc` ← `business` ← `ui` ← shells. No cycles.

**Platform differences**

- When behaviour genuinely differs by platform, the **shell injects the implementation**, core defines the interface:
- Each shell provides its own `SecureStore`. Core never branches on platform.

**Checklist for any new file**

- [ ] Is it pure logic? → `packages/*`
- [ ] Does it touch a platform API? → `apps/*`, behind a port
- [ ] Does it import upward? → wrong, invert it
- [ ] Is it duplicated in a second shell? → it belongs in a package

</details>

## How it works

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Use points

- Create or move a package
- Decide where code belongs
- Set up builds
- When to use it, from the skill: Use when creating or moving files between packages, adding dependencies, wiring imports across web, mobile, desktop or extension, or reviewing code for platform leakage.

## Help points

- Puts crypto, network and business logic in one core.
- Keeps a thin shell per platform.
- Uses pnpm workspaces and Turborepo.
- Sets import rules between packages.
- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- Write logic once, use it on web, mobile, desktop and extension.
- Fix once, fixed everywhere.
- Faster new platforms.
- Consistent behaviour.
- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

App studios, fintech, crypto wallets and exchanges, SaaS

Typical users: Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Say to Claude

- “Where should this wallet logic live in the monorepo?”
- “Set up a monorepo with a shared core.”
- “What belongs in core and what in the shell?”
- “Add a desktop shell to my existing core.”

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## What you need

- Tools it may use: Expo.

## Rules and limits

- Shells → packages. Never the reverse. A package importing from apps/ is always a bug.
- Each shell provides its own SecureStore. Core never branches on platform.
- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-singlefile-migration.svg" width="20" alt=""> [**Single-File → Shared-Core Migration**](../../../bvt-app-playbooks/skills/bvt-singlefile-migration) (`bvt-singlefile-migration`): Migrates hand-synced single-file React builds (web, mobile, extension) into a shared TypeScript core with thin platform shells.
- <img src="../../../../docs/icons/bvt-ts-conventions.svg" width="20" alt=""> [**TypeScript Conventions**](../../../bvt-app-playbooks/skills/bvt-ts-conventions) (`bvt-ts-conventions`): Writes TypeScript to strict, crypto-safe conventions across the monorepo — strict compiler settings, explicit error handling over thrown exceptions…
- <img src="../../../../docs/icons/bvt-i18n-architecture.svg" width="20" alt=""> [**i18n Architecture**](../../../bvt-i18n-playbooks/skills/bvt-i18n-architecture) (`bvt-i18n-architecture`): Sets up and maintains the internationalization architecture for crypto apps across mobile, desktop, web and extension, covering library choice…

## Tips and common mistakes

- Keep platform code out of the core.
- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is a monorepo worth it for a small team?** Usually yes once you have two platforms.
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

In the Claude apps (web, desktop, phone): download [`bvt-shared-core-monorepo.zip`](../../../../dist/bvt-shared-core-monorepo.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
