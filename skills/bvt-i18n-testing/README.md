<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-i18n-testing.svg" width="96" align="right" alt="Localization Testing symbol">

# Localization Testing

`bvt-i18n-testing` · part of [BVT i18n Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Tests app localization including pseudolocalization, per locale screenshots, missing and hardcoded string detection, right to left smoke tests and on device formatting checks.

## What it is

Tests localisation: fake-language tests, screenshots per language, finding missing or hard-coded text, right-to-left smoke tests.

In the skill's own words: Tests app localization including pseudolocalization, per locale screenshots, missing and hardcoded string detection, right to left smoke tests and on device formatting checks. Use when adding a language, before a release that touches user facing text, or when setting up localization checks in continuous integration.

It is one of 15 skills in the [BVT i18n Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Language bugs hide on screens the developer never opens in that language. Without tests they are found by users.

## What it does

- **Pseudolocalization — run this every build:** Generate a en-XA pseudo-locale that: expands each string ~40%, accents every character, and wraps it in brackets.
- **CI checks (see also bvt-translation-pipeline):** lint rule banning string literals in JSX
- **Per-locale screenshots:** Automate one screenshot per key screen per shipped locale (Maestro or a snapshot runner) and diff them. This is the only reliable way to catch a layout that broke in a language nobody on the team reads.
- **On-device formatting tests — not in Node:** Because Hermes' Intl differs from Node's, formatting assertions must run on a device or emulator: en-IN grouping produces 12,34,567; INR currency renders ₹ in the right position
- **RTL smoke test:** Per RTL locale: layout mirrors, back arrow flips, coin logos do not flip, and — most important — an address and an amount render in correct order inside RTL text.
- **Manual native review before launching a market:** No amount of automation replaces a native speaker walking the send flow, the seed backup flow, and the error states. Budget one review pass per market, not per release.
- **Release gate:** A locale ships only when: completeness threshold met, security at 100% and human-reviewed, screenshots clean, no ICU errors, and on-device formatting tests pass on both platforms.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Pseudolocalization — run this every build**

- Generate a `en-XA` pseudo-locale that: expands each string ~40%, accents every character, and wraps it in brackets. `Confirm transaction` → `[Ĉöñƒîŕɱ ţŕàñšàçţîöñ————]`
- It finds, with zero translation cost:
- **hardcoded strings** — anything rendering unbracketed is not going through `t()`
- **clipped layouts** — anything truncated will break in German or Hindi
- **concatenation** — fragments appear as separate bracketed runs
- Add a second pseudo-locale `en-XB` that reverses text and forces RTL to smoke-test mirroring without shipping Arabic.

**CI checks (see also `bvt-translation-pipeline`)**

- lint rule banning string literals in JSX
- key present in code but missing from `en` → fail
- orphan keys in targets → fail
- ICU parse + argument-set match across all locales → fail
- completeness threshold per locale, 100% on `security` and `errors`

**Per-locale screenshots**

- Automate one screenshot per key screen per shipped locale (Maestro or a snapshot runner) and diff them. This is the only reliable way to catch a layout that broke in a language nobody on the team reads. Prioritise: onboarding, seed backup, seed verify, send review, receive, order ticket, settings.

**On-device formatting tests — not in Node**

- Because Hermes' `Intl` differs from Node's, formatting assertions must run **on a device or emulator**:
- `en-IN` grouping produces `12,34,567`
- INR currency renders `₹` in the right position
- a bigint token amount round-trips to the expected display string
- dates format without throwing in every shipped locale
- plural categories resolve for Arabic (`zero`/`two`/`few`/`many`) and Russian
- A `RangeError` from Hermes' number formatter in one locale on one platform is a real, shipped-in-production failure mode. Test for it explicitly.

**RTL smoke test**

- Per RTL locale: layout mirrors, back arrow flips, coin logos do **not** flip, and — most important — **an address and an amount render in correct order inside RTL text**. Compare the rendered address character by character against the source.

**Manual native review before launching a market**

- No amount of automation replaces a native speaker walking the send flow, the seed backup flow, and the error states. Budget one review pass per market, not per release.

**Release gate**

- A locale ships only when: completeness threshold met, `security` at 100% and human-reviewed, screenshots clean, no ICU errors, and on-device formatting tests pass on both platforms.

</details>

## How it works

1. You ask about a language task or share the code.
2. Claude loads the matching playbook.
3. It applies the playbook's rules to your case.
4. It writes or fixes the code, strings or config.
5. It lists the checks to run.
6. It says where a human reviewer is needed.

## Use points

- Before a release
- When adding a language
- Add language checks to CI
- When to use it, from the skill: Use when adding a language, before a release that touches user facing text, or when setting up localization checks in continuous integration.

## Help points

- Uses a fake language to reveal hard-coded and cut-off text.
- Takes screenshots per language.
- Detects missing strings automatically.
- Runs right-to-left smoke tests.
- Gives the right answer for a task most teams get wrong the first time.
- Explains why a rule exists, with examples.
- Keeps mobile, desktop, web and extension consistent.
- Protects users from misleading translated text.

## Benefit points

- Language bugs are caught by machines, not by users. App foundations playbooks (16) How BitVault structures its apps on every platform. The public copies work for any app team. Where it is used: App studios, fintech, crypto wallets and exchanges, SaaS
- Language bugs caught in CI.
- Visual proof per language.
- Safer releases.
- Fewer language bugs after release.
- Less rework when adding a language.
- Safer money and security screens.
- Faster entry into new markets.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Apps and websites with users in several countries, fintech, e-commerce, games, government services

Typical users: App developers, localisation managers, translators, designers, product and compliance teams.

## Say to Claude

- “Add localisation tests to CI.”
- “Set up pseudo-localization for my app.”
- “Find hard-coded strings in my code.”
- “Add localisation checks to CI.”

## What you get

- Correct code, strings or config for the task.
- A checklist of tests.
- A list of risks and what needs human review.

## What you need

- Tools it may use: Node.

## Rules and limits

- Automate one screenshot per key screen per shipped locale (Maestro or a snapshot runner) and diff them. This is the only reliable way to catch a layout that broke in a language nobody on the team reads.
- A locale ships only when: completeness threshold met, security at 100% and human-reviewed, screenshots clean, no ICU errors, and on-device formatting tests pass on both platforms.
- Guidance, not legal advice. Legal and regulatory text needs a qualified reviewer.
- Rules for stores and laws change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/checking-translation-quality.svg" width="20" alt=""> [**Checking translation quality**](../../../bvt-multi-language/skills/checking-translation-quality) (`checking-translation-quality`): Checks a multilingual product before release - missing keys, broken placeholders and ICU syntax, untranslated or overlong strings, hard-coded text…
- <img src="../../../../docs/icons/bvt-eye-and-hands.svg" width="20" alt=""> [**BVT EYE &amp; HANDS**](../../../bvt-eye-and-hands) (`bvt-eye-and-hands`): BVT EYE &amp; HANDS: see and operate a browser.
- <img src="../../../../docs/icons/bvt-text-expansion-layout.svg" width="20" alt=""> [**Text Expansion &amp; Layout**](../../../bvt-i18n-playbooks/skills/bvt-text-expansion-layout) (`bvt-text-expansion-layout`): Designs interfaces that survive text expansion and script height differences across languages.

## Tips and common mistakes

- Run the fake-language test before paying for translation.
- Fix source strings first; bad source text makes bad translations in every language.
- Test with a fake long language before real translation.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **What is pseudo-localization?** Replacing text with longer, accented fake text to see what breaks.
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

In the Claude apps (web, desktop, phone): download [`bvt-i18n-testing.zip`](../../../../dist/bvt-i18n-testing.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
