<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-translation-pipeline.svg" width="96" align="right" alt="Translation Pipeline symbol">

# Translation Pipeline

`bvt-translation-pipeline` · part of [BVT i18n Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Runs your translation pipeline from source string to shipped locale, covering translation management system choice, continuous sync, completeness gates in continuous integration, and over the air translation delivery within app store rules.

## What it is

Runs the whole translation flow: choosing a translation system, continuous sync, completeness checks in CI and over-the-air text updates inside store rules.

In the skill's own words: Runs your translation pipeline from source string to shipped locale, covering translation management system choice, continuous sync, completeness gates in continuous integration, and over the air translation delivery within app store rules. Use when setting up or changing the localization toolchain, adding a language to the pipeline, or shipping a translation fix without a full release.

It is one of 15 skills in the [BVT i18n Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Without a pipeline, translations fall behind the code: new strings ship untranslated and a typo fix needs a full app release.

## What it does

- **Platform choice:** Default for this stack: Locize (i18next-native, runtime CDN) or Tolgee self-hosted if you want the data in-house. Both avoid a redeploy for a wording fix.
- **Continuous sync:** dev writes en/.json → CI pushes source to TMS → MT/AI pre-translate
- **CI gates (fail the build):** Any key in code with no entry in en.
- **Over-the-air translation updates:** Two mechanisms, different rules: EAS Update ships changed JSON as part of a JS/asset update. This is the simplest path and it is within policy — it changes strings, not reviewed behaviour.;
- **Ownership:** One person owns the glossary and the security namespace review. Everything else can be pipeline-driven.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Platform choice**

- **Locize:** i18next-native: `i18next-locize-backend` connects at runtime, CDN delivery, **no redeploy**; missing keys auto-saved · paid per hosted words
- **Crowdin:** huge integration ecosystem, **mobile OTA SDKs**, generous free tier (~60K hosted words) · free-plan translations may be added to its **global translation memory** — check before putting product copy through it
- **Tolgee:** open-source, self-hostable, in-context editing, free tier ~500 keys · smaller ecosystem
- **Weblate:** git-centric, self-host or hosted (~€47/mo) · ops burden if self-hosted
- **Lokalise:** best editor UX, strong mobile/Figma workflow · repriced upward in late 2025; expensive for a small team
- **Default for this stack: Locize** (i18next-native, runtime CDN) or **Tolgee self-hosted** if you want the data in-house. Both avoid a redeploy for a wording fix.

**Continuous sync**

- **English is the only locale edited by hand.** Everything else is pulled.
- The TMS is authoritative for targets; the repo is authoritative for source. Never hand-edit `hi/wallet.json` — the next pull overwrites it.
- Branch-aware sync so a feature branch's new keys do not pollute the production catalog.

**CI gates (fail the build)**

- Any key in code with no entry in `en`.
- Any `en` key with no `description`.
- Any orphan key present in a target but absent from `en`.
- ICU syntax validation on every message in every locale — a malformed plural in Arabic throws at runtime, in production, in a locale you do not read.
- Argument-set mismatch: a target using `{amount}` where the source has `{value}` is a runtime failure.
- Completeness threshold per shipped locale (e.g. 95% for `security` and `errors` namespaces at 100%).

**Over-the-air translation updates**

- Two mechanisms, different rules:
- **EAS Update** ships changed JSON as part of a JS/asset update. This is the simplest path and it is within policy — it changes strings, not reviewed behaviour.
- **TMS OTA SDK** (Crowdin-style) fetches translations at runtime from a CDN. Also fine, and it decouples wording fixes from releases entirely.
- **Either way: a translation update may correct wording. It may not introduce new functionality, change what an action does, or alter a legal disclosure that was reviewed.** Wording fixes are exactly the case OTA exists for — app review cycles are too slow for a mistranslated button in a finance app.
- Cache the last-known-good catalog on device and fall back to the bundled one; a CDN outage must never leave the app showing raw keys.

**Ownership**

- One person owns the glossary and the `security` namespace review. Everything else can be pipeline-driven.

</details>

## How it works

1. You ask about a language task or share the code.
2. Claude loads the matching playbook.
3. It applies the playbook's rules to your case.
4. It writes or fixes the code, strings or config.
5. It lists the checks to run.
6. It says where a human reviewer is needed.

## Use points

- Set up the toolchain
- Add a language to the pipeline
- Ship a text fix without a full release
- When to use it, from the skill: Use when setting up or changing the localization toolchain, adding a language to the pipeline, or shipping a translation fix without a full release.

## Help points

- Chooses a translation management system.
- Sets up continuous sync with the code.
- Adds completeness gates in CI.
- Covers over-the-air text updates within store rules.
- Gives the right answer for a task most teams get wrong the first time.
- Explains why a rule exists, with examples.
- Keeps mobile, desktop, web and extension consistent.
- Protects users from misleading translated text.

## Benefit points

- Translations stay complete automatically.
- Translations that keep pace with releases.
- Typos fixed without a full release.
- No half-translated screens.
- Fewer language bugs after release.
- Less rework when adding a language.
- Safer money and security screens.
- Faster entry into new markets.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Apps and websites with users in several countries, fintech, e-commerce, games, government services

Typical users: App developers, localisation managers, translators, designers, product and compliance teams.

## Say to Claude

- “Set up a translation pipeline with CI checks.”
- “Set up a translation pipeline for my app.”
- “Block a release if a language is incomplete.”
- “Can I fix a translation without an app update?”

## What you get

- Correct code, strings or config for the task.
- A checklist of tests.
- A list of risks and what needs human review.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- English is the only locale edited by hand. Everything else is pulled.
- The TMS is authoritative for targets; the repo is authoritative for source. Never hand-edit hi/wallet.json — the next pull overwrites it.
- Branch-aware sync so a feature branch's new keys do not pollute the production catalog.
- ICU syntax validation on every message in every locale — a malformed plural in Arabic throws at runtime, in production, in a locale you do not read.
- Guidance, not legal advice. Legal and regulatory text needs a qualified reviewer.
- Rules for stores and laws change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-i18n-architecture.svg" width="20" alt=""> [**i18n Architecture**](../../../bvt-i18n-playbooks/skills/bvt-i18n-architecture) (`bvt-i18n-architecture`): Sets up and maintains the internationalization architecture for crypto apps across mobile, desktop, web and extension, covering library choice…
- <img src="../../../../docs/icons/translating-app-languages.svg" width="20" alt=""> [**Translating app languages**](../../../bvt-multi-language/skills/translating-app-languages) (`translating-app-languages`): Translates an app's locale files into many languages (Google, Azure, DeepL, LibreTranslate, MADLAD or Claude itself) with caching, glossaries, cost…
- <img src="../../../../docs/icons/bvt-i18n-testing.svg" width="20" alt=""> [**Localization Testing**](../../../bvt-i18n-playbooks/skills/bvt-i18n-testing) (`bvt-i18n-testing`): Tests app localization including pseudolocalization, per locale screenshots, missing and hardcoded string detection, right to left smoke tests and on…

## Tips and common mistakes

- Automate the sync; manual file passing always drifts.
- Fix source strings first; bad source text makes bad translations in every language.
- Test with a fake long language before real translation.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Are over-the-air text updates allowed?** Within limits; the playbook explains the store rules.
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

In the Claude apps (web, desktop, phone): download [`bvt-translation-pipeline.zip`](../../../../dist/bvt-translation-pipeline.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
