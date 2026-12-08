<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-ai-translation-qa.svg" width="96" align="right" alt="AI Translation &amp; QA symbol">

# AI Translation &amp; QA

`bvt-ai-translation-qa` · part of [BVT i18n Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Uses large language models to translate app strings and reviews the output for quality, glossary adherence and safety before shipping.

## What it is

Uses language models to translate and then reviews the output for quality, word-list use and safety before shipping.

In the skill's own words: Uses large language models to translate app strings and reviews the output for quality, glossary adherence and safety before shipping. Use when machine translating a locale, evaluating translation quality, setting up automated localization quality checks, or deciding which content requires a human translator.

It is one of 15 skills in the [BVT i18n Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Language models translate fast but can change meaning, drop a warning or invent a term. Shipping that output unchecked puts wrong text in front of users.

## What it does

- **Prompt shape that actually works:** Never send a bare string. Every request carries.
- **Automated checks on every output (before a human sees it):** Placeholder integrity: identical argument set, same names, same count. Fail otherwise.
- **The quality signal to actually track:** The diff between the AI draft and the human post-edit is the strongest quality measure available, and it is free.
- **What must never ship AI-only:** The security namespace — seed warnings, irreversibility, anti-phishing copy.
- **Data handling:** Do not paste unreleased product copy or anything under NDA into a public MT endpoint. Some free TMS tiers add your translations to a shared global translation memory — check the plan terms before enabling machine...
- **Honest limits:** AI translation is good enough for the bulk of UI copy in high-resource languages and improving fast in mid-resource ones.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Prompt shape that actually works**

- Never send a bare string. Every request carries:
- **The glossary terms present in the string**, with the required target term and forbidden alternatives.
- **The context/description** and, where possible, the screenshot reference.
- **The do-not-translate list** (tickers, addresses, product names, units).
- **The ICU structure**, with an instruction to preserve every argument name and plural category exactly.
- **Register and audience**: financial UI, plain language, non-promotional; the politeness level for Japanese; everyday Hindi, not officialese.
- **The length limit**, if the string has one.
- Translate a **namespace at a time, not a string at a time** — an LLM's advantage over older MT is cross-string consistency, and per-string calls throw it away.

**Automated checks on every output (before a human sees it)**

- **Placeholder integrity**: identical argument set, same names, same count. Fail otherwise.
- **ICU validity**: parses, and every plural category required by the target language is present.
- **Glossary adherence**: score per term; any miss is a fail, not a warning.
- **DNT integrity**: tickers, addresses, product names unchanged, character for character.
- **Length**: within `maxLength`.
- **Round-trip sanity**: back-translate to English and flag large semantic drift for review. Cheap, catches inversions and dropped negations — the failure mode that matters most ("cannot be reversed" → "can be reversed").

**The quality signal to actually track**

- The **diff between the AI draft and the human post-edit** is the strongest quality measure available, and it is free. Track translation edit rate per language pair and categorize the edits (register, glossary, dropped clause, idiom). A pair with a high edit rate is telling you that pair needs a human first, not that the reviewer is fussy.

**What must never ship AI-only**

- The **`security` namespace** — seed warnings, irreversibility, anti-phishing copy.
- **Risk disclosures and any legally required text** (see `bvt-regulatory-translation`).
- Anything in a market you are licensed in, where a regulator reads the local-language version.
- These get a qualified human translator plus a second reviewer. The cost is small and the exposure is not.

**Data handling**

- Do not paste unreleased product copy or anything under NDA into a public MT endpoint. Some free TMS tiers add your translations to a **shared global translation memory** — check the plan terms before enabling machine translation on a free account.

**Honest limits**

- AI translation is good enough for the bulk of UI copy in high-resource languages and improving fast in mid-resource ones. It is not a substitute for a native reviewer in a market you are launching into, and it does not know that your users read "wallet" one way and your competitor's users read it another. Use it to remove the typing, not the judgement.

</details>

## How it works

1. You ask about a language task or share the code.
2. Claude loads the matching playbook.
3. It applies the playbook's rules to your case.
4. It writes or fixes the code, strings or config.
5. It lists the checks to run.
6. It says where a human reviewer is needed.

## Use points

- Machine-translate a language
- Score translation quality
- Decide what needs a human translator
- When to use it, from the skill: Use when machine translating a locale, evaluating translation quality, setting up automated localization quality checks, or deciding which content requires a human translator.

## Help points

- Sets up a second-pass review of every machine translation.
- Checks that glossary terms were used.
- Sorts content into machine-allowed and human-required.
- Scores quality so weak languages are visible.
- Gives the right answer for a task most teams get wrong the first time.
- Explains why a rule exists, with examples.
- Keeps mobile, desktop, web and extension consistent.
- Protects users from misleading translated text.

## Benefit points

- Fast translation with a safety net.
- Money spent on human review only where it matters.
- Fewer embarrassing mistakes.
- Fewer language bugs after release.
- Less rework when adding a language.
- Safer money and security screens.
- Faster entry into new markets.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Apps and websites with users in several countries, fintech, e-commerce, games, government services

Typical users: App developers, localisation managers, translators, designers, product and compliance teams.

## Say to Claude

- “Translate to Hindi and review the quality.”
- “Review these Hindi translations for meaning and glossary use.”
- “Which of my strings need a human translator?”
- “Set up automatic translation quality checks.”

## What you get

- Correct code, strings or config for the task.
- A checklist of tests.
- A list of risks and what needs human review.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Never send a bare string. Every request carries:
- Do not paste unreleased product copy or anything under NDA into a public MT endpoint. Some free TMS tiers add your translations to a shared global translation memory — check the plan terms before enabling...
- Guidance, not legal advice. Legal and regulatory text needs a qualified reviewer.
- Rules for stores and laws change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/translating-app-languages.svg" width="20" alt=""> [**Translating app languages**](../../../bvt-multi-language/skills/translating-app-languages) (`translating-app-languages`): Translates an app's locale files into many languages (Google, Azure, DeepL, LibreTranslate, MADLAD or Claude itself) with caching, glossaries, cost…
- <img src="../../../../docs/icons/bvt-crypto-terminology.svg" width="20" alt=""> [**Crypto Terminology &amp; Glossary**](../../../bvt-i18n-playbooks/skills/bvt-crypto-terminology) (`bvt-crypto-terminology`): Maintains your translation glossary and do not translate list for crypto terminology across all supported languages.
- <img src="../../../../docs/icons/bvt-regulatory-translation.svg" width="20" alt=""> [**Regulatory &amp; Legal Translation**](../../../bvt-i18n-playbooks/skills/bvt-regulatory-translation) (`bvt-regulatory-translation`): Handles translation of crypto legal, risk and regulatory content including white papers, disclosures and terms across jurisdictions.

## Tips and common mistakes

- Never machine-translate security warnings without human review.
- Fix source strings first; bad source text makes bad translations in every language.
- Test with a fake long language before real translation.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Can AI check its own translation?** A separate review pass catches many errors, but high-risk text still needs a person.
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

In the Claude apps (web, desktop, phone): download [`bvt-ai-translation-qa.zip`](../../../../dist/bvt-ai-translation-qa.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
