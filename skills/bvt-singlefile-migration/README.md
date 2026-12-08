<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-singlefile-migration.svg" width="96" align="right" alt="Single-File → Shared-Core Migration symbol">

# Single-File → Shared-Core Migration

`bvt-singlefile-migration` · part of [BVT App Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Migrates hand-synced single-file React builds (web, mobile, extension) into a shared TypeScript core with thin platform shells.

## What it is

Moves large single-file React apps into a shared core with thin shells, step by step, without stopping work.

In the skill's own words: Migrates hand-synced single-file React builds (web, mobile, extension) into a shared TypeScript core with thin platform shells. Use when extracting code out of single-file builds such as App.jsx, Appmobile.jsx or Appextension.jsx, deciding what belongs in a shared package, or planning the order of a strangler-fig migration off the single-file architecture.

It is one of 29 skills in the [BVT App Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

A product that grew as one huge file must be restructured, but the team cannot stop shipping while it happens.

## What it does

- **The situation:** Three ~48k-line single files kept in sync by hand: web/PWA, "mobile" (a React web build, not a native app), and MV3 extension. Every feature is written three times. Drift is guaranteed.
- **Strangler fig, never big bang:** A big-bang rewrite of 48k lines that handles private keys is how funds get lost. Extract one seam at a time; both architectures run side by side until the old file is empty.
- **Extraction order (do not reorder):** Crypto / keys → packages/core. Write exhaustive BIP-39/32/44 test vectors before moving a single line. This is the only step where a bug is unrecoverable.
- **Per-seam procedure:** Locate by a unique anchor string, never a line number.
- **Done means:** packages/core has no React import, the three JSX files are shells under 2k lines each, and a feature ships by touching one package plus at most one shell.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**The situation**

- Three ~48k-line single files kept in sync by hand: web/PWA, "mobile" (a React web build, **not a native app**), and MV3 extension. Every feature is written three times. Drift is guaranteed. There is no real Android or iOS app.

**Strangler fig, never big bang**

- A big-bang rewrite of 48k lines that handles private keys is how funds get lost. Extract one seam at a time; both architectures run side by side until the old file is empty.

**Extraction order (do not reorder)**

- **Crypto / keys** → `packages/core`. Write exhaustive BIP-39/32/44 test vectors **before** moving a single line. This is the only step where a bug is unrecoverable.
- **RPC + token registry** → `packages/rpc`. L1 and L2 clients, the token list (often hundreds of tokens), logo resolution.
- **Business logic** → `packages/business`. Subscription (`token.approve` → `subscribe()`), bridge, stablecoin/oracle reads.
- **Shared UI primitives** → `packages/ui`, react-native-web where it pays.
- **Build the Expo shell**, wire it to core, then **delete the old `_mobile.jsx`**.
- Web and extension become shells over the same core last.

**Per-seam procedure**

- Locate by a unique anchor string, never a line number.
- Copy the function into the package **unchanged**; add tests against the old behaviour.
- Replace the original body with a call into the package. Old file still runs.
- Diff behaviour, not code. Ship. Then delete the dead body.
- One seam per commit. A commit that touches two seams cannot be bisected.

**Rules**

- **Never edit all three files in one pass again.** If a change would require it, that code is a migration candidate — extract instead.
- Core must import nothing platform-specific. Enforce it (see `bvt-shared-core-monorepo`).
- Keep a `MIGRATION.md` with a table: symbol · old file · new package · status · verified-by.
- Retire `bvt-frontend-system` (the single-file skill) once the mobile file is deleted; it describes an architecture you are leaving.

**Done means**

- `packages/core` has no React import, the three JSX files are shells under 2k lines each, and a feature ships by touching one package plus at most one shell.

</details>

## How it works

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Use points

- Extract code from a huge file
- Plan the migration order
- When to use it, from the skill: Use when extracting code out of single-file builds such as App.

## Help points

- Moves code into a shared core step by step.
- Keeps the app working at every step.
- Orders the moves by risk.
- Adds checks that nothing changed in behaviour.
- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- Old apps become maintainable without a risky rewrite.
- A maintainable codebase.
- No big-bang rewrite.
- Work continues during the move.
- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

App studios, fintech, crypto wallets and exchanges, SaaS

Typical users: Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Say to Claude

- “Plan how to split this 10,000-line file.”
- “Plan the migration of my single-file app.”
- “What should I extract first?”
- “Move the wallet logic to the core without breaking the app.”

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## What you need

- Tools it may use: Expo.

## Rules and limits

- Crypto / keys → packages/core. Write exhaustive BIP-39/32/44 test vectors before moving a single line. This is the only step where a bug is unrecoverable.
- Locate by a unique anchor string, never a line number.
- Never edit all three files in one pass again. If a change would require it, that code is a migration candidate — extract instead.
- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-shared-core-monorepo.svg" width="20" alt=""> [**Shared-Core Monorepo**](../../../bvt-app-playbooks/skills/bvt-shared-core-monorepo) (`bvt-shared-core-monorepo`): Enforces your shared-core monorepo architecture using pnpm workspaces and Turborepo, with packages for crypto, RPC and business logic and thin…
- <img src="../../../../docs/icons/bvt-frontend-system.svg" width="20" alt=""> [**Frontend System**](../../../bvt-app-playbooks/skills/bvt-frontend-system) (`bvt-frontend-system`): Builds and maintains your single-file React applications.
- <img src="../../../../docs/icons/ponytail.svg" width="20" alt=""> [**Ponytail**](../../../bvt-skill-loaders/skills/ponytail) (`ponytail`): Ponytail (DietrichGebert/ponytail): lazy senior dev mode, the smallest change that fully solves the task, plus review, audit, debt and gain skills.

## Tips and common mistakes

- Extract pure logic first; it is the safest.
- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **How long does it take?** It depends on size; the playbook splits it into small steps.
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

In the Claude apps (web, desktop, phone): download [`bvt-singlefile-migration.zip`](../../../../dist/bvt-singlefile-migration.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
