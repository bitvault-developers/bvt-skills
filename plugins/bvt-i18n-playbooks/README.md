<!-- bvt-docs:top:start -->
<p align="center"><img src=".claude-plugin/icon.png" width="112" alt="BVT i18n Playbooks symbol"></p>

# BVT i18n Playbooks

<p align="center"><code>bvt-i18n-playbooks</code> · version 1.0.0 · 15 skills · MIT licence · by the BitVault Founding Team</p>
<!-- bvt-docs:top:end -->

Fifteen localization skills for shipping a crypto app (or any app) in many languages without breaking layouts, numbers or security copy.

| Skill | What it covers |
|---|---|
| <img src="../../docs/icons/bvt-ai-translation-qa.svg" width="28" alt=""> [`bvt-ai-translation-qa`](skills/bvt-ai-translation-qa) | Uses large language models to translate app strings and reviews the output for quality, glossary adherence and safety before shipping. |
| <img src="../../docs/icons/bvt-crypto-terminology.svg" width="28" alt=""> [`bvt-crypto-terminology`](skills/bvt-crypto-terminology) | Maintains your translation glossary and do not translate list for crypto terminology across all supported languages. |
| <img src="../../docs/icons/bvt-datetime-i18n.svg" width="28" alt=""> [`bvt-datetime-i18n`](skills/bvt-datetime-i18n) | Formats dates, times and relative times per locale in crypto apps, covering time zones, exchange timestamps, candle labels and calendar systems. |
| <img src="../../docs/icons/bvt-fonts-and-scripts.svg" width="28" alt=""> [`bvt-fonts-and-scripts`](skills/bvt-fonts-and-scripts) | Selects, loads and tests fonts for the scripts an app supports including Devanagari, Arabic, and CJK, covering complex script shaping, fallback chains, bundle size and tabular figures. |
| <img src="../../docs/icons/bvt-i18n-architecture.svg" width="28" alt=""> [`bvt-i18n-architecture`](skills/bvt-i18n-architecture) | Sets up and maintains the internationalization architecture for crypto apps across mobile, desktop, web and extension, covering library choice, catalog layout in the monorepo, namespaces, key naming, locale detection and fallback chains. |
| <img src="../../docs/icons/bvt-i18n-testing.svg" width="28" alt=""> [`bvt-i18n-testing`](skills/bvt-i18n-testing) | Tests app localization including pseudolocalization, per locale screenshots, missing and hardcoded string detection, right to left smoke tests and on device formatting checks. |
| <img src="../../docs/icons/bvt-icu-message-format.svg" width="28" alt=""> [`bvt-icu-message-format`](skills/bvt-icu-message-format) | Writes ICU MessageFormat strings for apps including plurals, select, gender, nested arguments, interpolation and escaping. |
| <img src="../../docs/icons/bvt-number-currency-i18n.svg" width="28" alt=""> [`bvt-number-currency-i18n`](skills/bvt-number-currency-i18n) | Formats numbers, token amounts and fiat currency correctly per locale in crypto apps, covering the Intl API, Hermes gaps on React Native, Indian lakh and crore grouping, native digit systems and bigint token amounts. |
| <img src="../../docs/icons/bvt-regulatory-translation.svg" width="28" alt=""> [`bvt-regulatory-translation`](skills/bvt-regulatory-translation) | Handles translation of crypto legal, risk and regulatory content including white papers, disclosures and terms across jurisdictions. |
| <img src="../../docs/icons/bvt-rtl-layout.svg" width="28" alt=""> [`bvt-rtl-layout`](skills/bvt-rtl-layout) | Implements right to left layout for Arabic, Hebrew, Farsi and Urdu across mobile, desktop, web and extension shells, covering layout mirroring, icon flipping, bidirectional text isolation and the restart requirement. |
| <img src="../../docs/icons/bvt-seed-phrase-i18n.svg" width="28" alt=""> [`bvt-seed-phrase-i18n`](skills/bvt-seed-phrase-i18n) | Governs language handling for BIP-39 seed phrases in crypto wallets. |
| <img src="../../docs/icons/bvt-store-listing-i18n.svg" width="28" alt=""> [`bvt-store-listing-i18n`](skills/bvt-store-listing-i18n) | Localizes crypto app store listings and metadata for the App Store and Google Play, covering supported metadata languages, locale inheritance, keyword research per market and localized screenshots. |
| <img src="../../docs/icons/bvt-string-authoring.svg" width="28" alt=""> [`bvt-string-authoring`](skills/bvt-string-authoring) | Writes source strings that survive translation, covering context descriptions, length limits, avoiding concatenation and embedded markup, and the security copy that must not be softened. |
| <img src="../../docs/icons/bvt-text-expansion-layout.svg" width="28" alt=""> [`bvt-text-expansion-layout`](skills/bvt-text-expansion-layout) | Designs interfaces that survive text expansion and script height differences across languages. |
| <img src="../../docs/icons/bvt-translation-pipeline.svg" width="28" alt=""> [`bvt-translation-pipeline`](skills/bvt-translation-pipeline) | Runs your translation pipeline from source string to shipped locale, covering translation management system choice, continuous sync, completeness gates in continuous integration, and over the air translation delivery within app store rules. |

Written for public use: replace the example tokens, chains and app names with your own. Made by the BitVault team.

## Install

```text
/plugin install bvt-i18n-playbooks --marketplace bitvault-developers/bvt-skills
```

Or, in your terminal:

```bash
claude plugin install bvt-i18n-playbooks --marketplace bitvault-developers/bvt-skills
```

For the Claude app, download single skills as zips from the [latest release](https://github.com/bitvault-developers/bvt-skills/releases/latest) or the [`dist`](../../dist) folder and upload them where you add skills in Claude's settings.

<!-- bvt-docs:more:start -->
## Why it exists

Each playbook covers one hard part: plural rules, dates and time zones, numbers and money, fonts for other scripts, right-to-left layout, text that grows when translated, store listings, legal text, crypto terms, recovery phrases, testing and the translation pipeline.

They were written for crypto apps, where a wrong word on a security screen or a wrong number format can cost a user money, but most of the rules fit any app.

## Skill pages

Each skill in the table at the top has its own page with its full description: the problem it solves, what it does, use points, help points, benefit points, example requests, tips, and questions and answers. Tap a skill's name to open it.

## Key benefits

- Avoids the classic language bugs before they ship.
- Correct plurals, dates, numbers and money per country.
- Screens that survive long text and other scripts.
- Safe handling of recovery phrases and legal text.
- One word list for crypto terms in all languages.
- Tests that catch missing and hard-coded text.
- A pipeline that keeps translations in step with code.
- Rules for when a human translator is required.

## Typical workflows

1. Start with the architecture playbook, then string authoring, then the pipeline.
2. Before adding Arabic or Urdu: right-to-left layout, fonts and testing.
3. Before a regulated launch: regulatory translation and AI translation QA.

## How it works, step by step

1. You ask about a language task or share the code.
2. Claude loads the matching playbook.
3. It applies the playbook's rules to your case.
4. It writes or fixes the code, strings or config.
5. It lists the checks to run.
6. It says where a human reviewer is needed.

## Help points

- Gives the right answer for a task most teams get wrong the first time.
- Explains why a rule exists, with examples.
- Keeps mobile, desktop, web and extension consistent.
- Protects users from misleading translated text.

## Benefit points

- Fewer language bugs after release.
- Less rework when adding a language.
- Safer money and security screens.
- Faster entry into new markets.

These say what the plugin helps with. They are not measured results or promises.

## What you get

- Correct code, strings or config for the task.
- A checklist of tests.
- A list of risks and what needs human review.

## Who it is for

App developers, localisation managers, translators, designers, product and compliance teams.

## Honest limits

- Guidance, not legal advice. Legal and regulatory text needs a qualified reviewer.
- Rules for stores and laws change; check the current ones.

## Tips and common mistakes

- Fix source strings first; bad source text makes bad translations in every language.
- Test with a fake long language before real translation.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Do I need all fifteen?** No. Claude loads only the one your task needs.
- **Is it only for crypto apps?** No. The examples are from crypto, but the rules are general.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../LICENSE). Any outside tool a skill uses keeps its own licence.

---

Part of [BVT Skills](../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../docs/SKILLS.md).
<!-- bvt-docs:more:end -->
