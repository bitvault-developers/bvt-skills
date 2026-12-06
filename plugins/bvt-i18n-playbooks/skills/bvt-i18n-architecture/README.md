<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-i18n-architecture.svg" width="96" align="right" alt="i18n Architecture symbol">

# i18n Architecture

`bvt-i18n-architecture` · part of [BVT i18n Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Sets up and maintains the internationalization architecture for crypto apps across mobile, desktop, web and extension, covering library choice, catalog layout in the monorepo, namespaces, key naming, locale detection and fallback chains.

## What it is

Sets up the language system across mobile, desktop, web and extension: which library, where files live, key names, language detection and fallbacks.

In the skill's own words: Sets up and maintains the internationalization architecture for crypto apps across mobile, desktop, web and extension, covering library choice, catalog layout in the monorepo, namespaces, key naming, locale detection and fallback chains. Use when adding a language, restructuring translation files, wiring i18n into a new app shell, or deciding where a string lives.

It is one of 15 skills in the [BVT i18n Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

If language support is added without a plan, each platform ends up with its own files, key names and fallbacks, and adding a language becomes slow and error-prone.

## What it does

- **Library choice:** Default: i18next + react-i18next + i18next-icu. It is the only option that runs unchanged across all four shells (Expo RN, Tauri desktop webview, PWA, MV3 extension) and it has a native runtime backend for over-the-air...
- **Namespaces:** Split by domain, not by screen: common, wallet, exchange, errors, security, onboarding. Screens get renamed; domains don't. Lazy-load exchange only in the exchange client so the wallet bundle stays small.
- **Key naming:** namespace:section.element.state — e.g. wallet:send.button.confirm, errors:rpc.timeout.
- **Locale detection and fallback:** Order: explicit user choice (persisted) → device locale → en.
- **Hard rules:** One source of truth: English is the source language; no locale file is edited by hand except en.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Library choice**

- **Default: `i18next` + `react-i18next` + `i18next-icu`.** It is the only option that runs unchanged across all four shells (Expo RN, Tauri desktop webview, PWA, MV3 extension) and it has a native runtime backend for over-the-air translation delivery.
- The ICU plugin is not optional. i18next's own plural format uses key suffixes (`key_one`, `key_few`, `key_other`); ICU MessageFormat uses inline syntax. Every serious TMS speaks ICU, and a non-ICU format becomes migration pain later. Standardize on ICU from day one.
- Alternative worth knowing: **LinguiJS** — compile-time extraction, smallest runtime (~3KB vs ~8KB+), and `lingui extract` makes a missing translation a **build failure** rather than a runtime surprise. Choose it only if you would rather have build-time guarantees than ecosystem breadth. Do not mix the two.
- `react-intl` is strict ICU but heavier and web-leaning. Fine, not better here.

**Where catalogs live**

- `packages/i18n` is a **pure-TS package** — no react-native, no DOM. Each shell supplies its own locale detector and storage through a port, exactly like the crypto and storage packages.

**Namespaces**

- Split by domain, not by screen: `common`, `wallet`, `exchange`, `errors`, `security`, `onboarding`. Screens get renamed; domains don't. Lazy-load `exchange` only in the exchange client so the wallet bundle stays small.

**Key naming**

- `namespace:section.element.state` — e.g. `wallet:send.button.confirm`, `errors:rpc.timeout`.
- Keys are **stable identifiers, never English text**. Renaming a key orphans it in every locale file, silently, forever.
- Never build a key at runtime by concatenation — the extractor cannot see it and the linter cannot check it.
- A key removed from code must be removed from every locale file in the same commit.

**Locale detection and fallback**

- Order: explicit user choice (persisted) → device locale → `en`. Fallback chain must be **language-aware, not flat**: `hi-IN → hi → en`, `pt-BR → pt → en`, `ar-EG → ar → en`. A flat fallback to `en` throws away a perfectly good regional variant.
- Persist the user's choice outside the translation layer, and re-apply it before first paint — a flash of English on a Hindi device is a trust problem in a finance app.

**Hard rules**

- One source of truth: **English is the source language**; no locale file is edited by hand except `en`.
- `en` is complete by definition; CI fails if any key exists in a target locale that is missing from `en` (an orphan) or if `en` gained a key with no `description`.
- Never ship a locale that is below the completeness threshold — a half-Hindi UI is worse than an English one.

</details>

## How it works

1. You ask about a language task or share the code.
2. Claude loads the matching playbook.
3. It applies the playbook's rules to your case.
4. It writes or fixes the code, strings or config.
5. It lists the checks to run.
6. It says where a human reviewer is needed.

## Use points

- Add a language
- Restructure translation files
- Wire languages into a new app
- Decide where a text string lives
- When to use it, from the skill: Use when adding a language, restructuring translation files, wiring i18n into a new app shell, or deciding where a string lives.

## Help points

- Chooses the library for each platform.
- Decides where language files live in the code.
- Sets key naming and namespaces.
- Defines language detection and fallback order.
- Gives the right answer for a task most teams get wrong the first time.
- Explains why a rule exists, with examples.
- Keeps mobile, desktop, web and extension consistent.
- Protects users from misleading translated text.

## Benefit points

- One tidy system for every platform, so languages never drift apart.
- One system across mobile, desktop, web and extension.
- Easy to add a language.
- Clear rules for where a string lives.
- Fewer language bugs after release.
- Less rework when adding a language.
- Safer money and security screens.
- Faster entry into new markets.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Apps and websites with users in several countries, fintech, e-commerce, games, government services

Typical users: App developers, localisation managers, translators, designers, product and compliance teams.

## Say to Claude

- “Set up the i18n structure for this new app.”
- “Design the i18n setup for my monorepo.”
- “How should I name translation keys?”
- “Wire i18n into my new app shell.”

## What you get

- Correct code, strings or config for the task.
- A checklist of tests.
- A list of risks and what needs human review.

## What you need

- Tools it may use: Expo.

## Rules and limits

- Default: i18next + react-i18next + i18next-icu. It is the only option that runs unchanged across all four shells (Expo RN, Tauri desktop webview, PWA, MV3 extension) and it has a native runtime backend for...
- Alternative worth knowing: LinguiJS — compile-time extraction, smallest runtime (~3KB vs ~8KB+), and lingui extract makes a missing translation a build failure rather than a runtime surprise.
- Split by domain, not by screen: common, wallet, exchange, errors, security, onboarding. Screens get renamed; domains don't. Lazy-load exchange only in the exchange client so the wallet bundle stays small.
- Keys are stable identifiers, never English text. Renaming a key orphans it in every locale file, silently, forever.
- Guidance, not legal advice. Legal and regulatory text needs a qualified reviewer.
- Rules for stores and laws change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/adding-language-switching.svg" width="20" alt=""> [**Adding language switching**](../../../bvt-multi-language/skills/adding-language-switching) (`adding-language-switching`): Adds a full multilingual system and language switcher to any website, web app, mobile app, desktop app, WordPress, Flutter or FlutterFlow project.
- <img src="../../../../docs/icons/bvt-shared-core-monorepo.svg" width="20" alt=""> [**Shared-Core Monorepo**](../../../bvt-app-playbooks/skills/bvt-shared-core-monorepo) (`bvt-shared-core-monorepo`): Enforces your shared-core monorepo architecture using pnpm workspaces and Turborepo, with packages for crypto, RPC and business logic and thin…
- <img src="../../../../docs/icons/bvt-translation-pipeline.svg" width="20" alt=""> [**Translation Pipeline**](../../../bvt-i18n-playbooks/skills/bvt-translation-pipeline) (`bvt-translation-pipeline`): Runs your translation pipeline from source string to shipped locale, covering translation management system choice, continuous sync, completeness…

## Tips and common mistakes

- Agree key naming before writing the first string.
- Fix source strings first; bad source text makes bad translations in every language.
- Test with a fake long language before real translation.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Which library?** The playbook compares options per platform and recommends one.
- **Do I need all fifteen?** No. Claude loads only the one your task needs.
- **Is it only for crypto apps?** No. The examples are from crypto, but the rules are general.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../../../LICENSE). Any outside tool it uses keeps its own licence.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-i18n-playbooks@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`bvt-i18n-architecture.zip`](../../../../dist/bvt-i18n-architecture.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
