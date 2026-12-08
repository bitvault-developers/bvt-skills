<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-text-expansion-layout.svg" width="96" align="right" alt="Text Expansion &amp; Layout symbol">

# Text Expansion &amp; Layout

`bvt-text-expansion-layout` · part of [BVT i18n Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Designs interfaces that survive text expansion and script height differences across languages.

## What it is

Designs screens that survive longer text and taller scripts in other languages.

In the skill's own words: Designs interfaces that survive text expansion and script height differences across languages. Use when building a screen, setting a button width, choosing a truncation strategy, or fixing a layout that breaks in German, Hindi, Arabic or Japanese.

It is one of 15 skills in the [BVT i18n Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

German and Hindi text is often much longer than English, and some scripts are taller. Buttons overflow and labels are cut off.

## What it does

- **Budget for growth:** Rough expansion from English source text.
- **Truncation policy:** If a translated label cannot fit, the fix is the layout or a shorter source string. It is never a shorter translation that drops meaning, and it is never a smaller font on a financial value.
- **Pseudolocalization catches this before translators do:** Run the app in a pseudo-locale that expands every string ~40% and wraps it in brackets with accented characters.
- **Numbers are not immune:** 12,34,567.89 (Indian grouping) is wider than 1,234,567.89. Currency symbols vary in width. Right-align numeric columns and use tabular figures so digits line up regardless of locale.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Budget for growth**

- Rough expansion from English source text:
- **German, Russian, Finnish:** +30–40%
- **French, Spanish, Portuguese, Italian:** +20–30%
- **Hindi and other Indic:** +15–25%, **and noticeably taller**
- **Arabic:** +20–25%, taller, RTL
- **Japanese, Chinese, Korean:** −20–40% shorter, but **taller line boxes**
- Short strings expand worst: a 4-character English button label can triple.

**Rules**

- **Never fix a text container's height.** Height is content-driven, always.
- Buttons size to content with a sensible minimum; they do not clip.
- Avoid side-by-side equal-width buttons for long labels — stack on narrow screens.
- Indic and Arabic scripts have taller ascenders/descenders and need more line-height than Latin. Set line-height as a **multiplier**, never a fixed pixel value.
- Tab bars and segmented controls are the first thing to break. Prefer icons with short labels, and test at the longest translation.
- Test at **200% font scale** as well as the longest translation — expansion and Dynamic Type compound.

**Truncation policy**

- **descriptive labels, list subtitles:** ellipsize, full value available on tap
- **addresses:** middle-truncate (`0x1234…abcd`), full value in the a11y label
- **amounts and balances:** **never truncate on a confirmation or signing screen**
- **button labels:** never truncate — resize the design instead
- If a translated label cannot fit, the fix is the layout or a shorter source string. **It is never a shorter translation that drops meaning**, and it is never a smaller font on a financial value.

**Pseudolocalization catches this before translators do**

- Run the app in a pseudo-locale that expands every string ~40% and wraps it in brackets with accented characters: `[Ĉöñƒîŕɱ ţŕàñšàçţîöñ————]` Anything unbracketed is a hardcoded string; anything clipped is a layout bug. This finds both classes of defect with zero translation cost. Wire it as a build flag and run it every release.

**Numbers are not immune**

- `12,34,567.89` (Indian grouping) is wider than `1,234,567.89`. Currency symbols vary in width. Right-align numeric columns and use tabular figures so digits line up regardless of locale.

</details>

## How it works

1. You ask about a language task or share the code.
2. Claude loads the matching playbook.
3. It applies the playbook's rules to your case.
4. It writes or fixes the code, strings or config.
5. It lists the checks to run.
6. It says where a human reviewer is needed.

## Use points

- Set a button width
- Choose how to cut long text
- Fix a layout that breaks in German or Hindi
- When to use it, from the skill: Use when building a screen, setting a button width, choosing a truncation strategy, or fixing a layout that breaks in German, Hindi, Arabic or Japanese.

## Help points

- Designs flexible widths and wrapping.
- Chooses a truncation approach per element.
- Allows for taller scripts.
- Fixes layouts that break in specific languages.
- Gives the right answer for a task most teams get wrong the first time.
- Explains why a rule exists, with examples.
- Keeps mobile, desktop, web and extension consistent.
- Protects users from misleading translated text.

## Benefit points

- No cut-off or overlapping text after translation.
- Screens that work in any language.
- No cut-off buttons.
- Less redesign per language.
- Fewer language bugs after release.
- Less rework when adding a language.
- Safer money and security screens.
- Faster entry into new markets.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Apps and websites with users in several countries, fintech, e-commerce, games, government services

Typical users: App developers, localisation managers, translators, designers, product and compliance teams.

## Say to Claude

- “This button breaks in German. Fix the layout.”
- “My buttons overflow in German. Fix the layout.”
- “How wide should this label be?”
- “Review this screen for text expansion.”

## What you get

- Correct code, strings or config for the task.
- A checklist of tests.
- A list of risks and what needs human review.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Never fix a text container's height. Height is content-driven, always.
- Buttons size to content with a sensible minimum; they do not clip.
- Indic and Arabic scripts have taller ascenders/descenders and need more line-height than Latin. Set line-height as a multiplier, never a fixed pixel value.
- If a translated label cannot fit, the fix is the layout or a shorter source string. It is never a shorter translation that drops meaning, and it is never a smaller font on a financial value.
- Guidance, not legal advice. Legal and regulatory text needs a qualified reviewer.
- Rules for stores and laws change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-i18n-testing.svg" width="20" alt=""> [**Localization Testing**](../../../bvt-i18n-playbooks/skills/bvt-i18n-testing) (`bvt-i18n-testing`): Tests app localization including pseudolocalization, per locale screenshots, missing and hardcoded string detection, right to left smoke tests and on…
- <img src="../../../../docs/icons/bvt-fonts-and-scripts.svg" width="20" alt=""> [**Fonts &amp; Complex Scripts**](../../../bvt-i18n-playbooks/skills/bvt-fonts-and-scripts) (`bvt-fonts-and-scripts`): Selects, loads and tests fonts for the scripts an app supports including Devanagari, Arabic, and CJK, covering complex script shaping, fallback…
- <img src="../../../../docs/icons/bvt-app-design-system.svg" width="20" alt=""> [**App Design System**](../../../bvt-app-playbooks/skills/bvt-app-design-system) (`bvt-app-design-system`): Applies your design system across the mobile, desktop, web and extension app shells, covering design tokens, token colour conventions, component…

## Tips and common mistakes

- Never set a fixed width on a text button.
- Fix source strings first; bad source text makes bad translations in every language.
- Test with a fake long language before real translation.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **How much longer can text get?** It varies by language; the playbook gives planning allowances.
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

In the Claude apps (web, desktop, phone): download [`bvt-text-expansion-layout.zip`](../../../../dist/bvt-text-expansion-layout.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
