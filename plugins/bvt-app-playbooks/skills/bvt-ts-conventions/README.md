<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-ts-conventions.svg" width="96" align="right" alt="TypeScript Conventions symbol">

# TypeScript Conventions

`bvt-ts-conventions` · part of [BVT App Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Writes TypeScript to strict, crypto-safe conventions across the monorepo — strict compiler settings, explicit error handling over thrown exceptions in core, branded types for addresses and amounts, and integer-only money handling.

## What it is

TypeScript rules: strict settings, clear error handling, special types for addresses and amounts, and whole-number money maths.

In the skill's own words: Writes TypeScript to strict, crypto-safe conventions across the monorepo — strict compiler settings, explicit error handling over thrown exceptions in core, branded types for addresses and amounts, and integer-only money handling. Use when adding types, designing function signatures, handling errors, or reviewing TypeScript in any package or app shell.

It is one of 29 skills in the [BVT App Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Loose TypeScript lets an address be used as an amount and money be stored as a decimal that rounds wrongly.

## What it does

- **Compiler (non-negotiable in packages/config/tsconfig.base.json):** strict: true · noUncheckedIndexedAccess: true · exactOptionalPropertyTypes: true · noImplicitOverride: true · verbatimModuleSyntax: true.
- **Money is never a number:** type Wei = bigint; // always bigint, never number
- **Branded types stop whole bug classes:** type Address = string &amp; { readonly brand: 'Address' };
- **Errors: results in core, exceptions at the edge:** packages/core returns a discriminated result rather than throwing — a thrown error in a signing path is easy to swallow and hard to test.
- **Discipline:** No default exports in packages (breaks refactors and tree-shaking clarity).

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Compiler (non-negotiable in `packages/config/tsconfig.base.json`)**

- `strict: true` · `noUncheckedIndexedAccess: true` · `exactOptionalPropertyTypes: true` · `noImplicitOverride: true` · `verbatimModuleSyntax: true`. `any` is banned in `packages/*`. `unknown` + a narrowing guard instead.

**Money is never a number**

- **No floats anywhere in a balance, amount, price, or fee path.** JS `number` loses precision above 2^53 and 1e18 wei exceeds it immediately.
- Format for display only, at the edge, never round-trip a formatted string back into arithmetic.
- Rounding direction is explicit and documented at each call site.

**Branded types stop whole bug classes**

- A raw `string` can no longer be passed where an address is expected. Apply to addresses, hashes, token ids, and chain ids.

**Errors: results in core, exceptions at the edge**

- `packages/core` returns a discriminated result rather than throwing — a thrown error in a signing path is easy to swallow and hard to test:
- `AppError` is a tagged union with a stable `code` the UI switches on. Never surface a raw provider error string to the user; map it.

**Discipline**

- No default exports in packages (breaks refactors and tree-shaking clarity).
- No barrel file re-exporting the whole package — it defeats tree-shaking and creates cycles.
- `readonly` on every array/object that isn't intentionally mutated.
- Zod (or equivalent) at every trust boundary: RPC responses, deep links, storage reads, push payloads. Parse, don't cast.
- **Never `console.log` a value that could be key material.** Add an ESLint rule banning `console` in `packages/core`.

</details>

## How it works

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Use points

- Add types
- Design a function
- Handle errors
- Review TypeScript
- When to use it, from the skill: Use when adding types, designing function signatures, handling errors, or reviewing TypeScript in any package or app shell.

## Help points

- Turns on strict settings.
- Uses clear error results in core code.
- Uses special types for addresses and amounts.
- Does money maths in whole numbers.
- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- Fewer money and address bugs.
- Whole classes of bugs made impossible.
- Readable code.
- Exact money maths.
- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

App studios, fintech, crypto wallets and exchanges, SaaS

Typical users: Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Say to Claude

- “Review this TypeScript for our conventions.”
- “Set strict TypeScript rules for my project.”
- “Create branded types for addresses and amounts.”
- “Review this code for money handling.”

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- type Wei = bigint; // always bigint, never number
- Format for display only, at the edge, never round-trip a formatted string back into arithmetic.
- AppError is a tagged union with a stable code the UI switches on. Never surface a raw provider error string to the user; map it.
- Zod (or equivalent) at every trust boundary: RPC responses, deep links, storage reads, push payloads. Parse, don't cast.
- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-app-api-client.svg" width="20" alt=""> [**App API Client**](../../../bvt-app-playbooks/skills/bvt-app-api-client) (`bvt-app-api-client`): Designs typed client code for backend and exchange APIs including request signing, idempotency, pagination, error taxonomy and response validation.
- <img src="../../../../docs/icons/bvt-shared-core-monorepo.svg" width="20" alt=""> [**Shared-Core Monorepo**](../../../bvt-app-playbooks/skills/bvt-shared-core-monorepo) (`bvt-shared-core-monorepo`): Enforces your shared-core monorepo architecture using pnpm workspaces and Turborepo, with packages for crypto, RPC and business logic and thin…
- <img src="../../../../docs/icons/bvt-number-currency-i18n.svg" width="20" alt=""> [**Numbers &amp; Currency Localization**](../../../bvt-i18n-playbooks/skills/bvt-number-currency-i18n) (`bvt-number-currency-i18n`): Formats numbers, token amounts and fiat currency correctly per locale in crypto apps, covering the Intl API, Hermes gaps on React Native, Indian lakh…

## Tips and common mistakes

- Never use floating-point numbers for money.
- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Why not throw errors?** Returned results force the caller to handle failure.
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

In the Claude apps (web, desktop, phone): download [`bvt-ts-conventions.zip`](../../../../dist/bvt-ts-conventions.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
