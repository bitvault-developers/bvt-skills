<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-fonts-and-scripts.svg" width="96" align="right" alt="Fonts &amp; Complex Scripts symbol">

# Fonts &amp; Complex Scripts

`bvt-fonts-and-scripts` · part of [BVT i18n Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Selects, loads and tests fonts for the scripts an app supports including Devanagari, Arabic, and CJK, covering complex script shaping, fallback chains, bundle size and tabular figures.

## What it is

Chooses, loads and tests fonts for scripts such as Devanagari, Arabic and Chinese, Japanese and Korean, with fallbacks and small download size.

In the skill's own words: Selects, loads and tests fonts for the scripts an app supports including Devanagari, Arabic, and CJK, covering complex script shaping, fallback chains, bundle size and tabular figures. Use when adding a language whose script the current font does not cover, fixing missing or broken glyphs, or reducing font payload.

It is one of 15 skills in the [BVT i18n Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

A font made for English shows empty boxes or broken letters in Hindi, Arabic or Chinese. Loading every font makes the app heavy.

## What it does

- **Coverage first:** Most Latin UI fonts cover no Devanagari, Arabic or CJK. A missing glyph renders as tofu (□) or silently falls back to a system font that does not match your design — usually noticed only after launch, by users.
- **Do not bundle everything:** CJK fonts alone can exceed the whole JS bundle. Strategy: Rely on the platform font for CJK and Arabic where the design allows — iOS and Android ship good ones, and they update with the OS.;
- **Complex script correctness:** Devanagari and Arabic are shaped, not just mapped: conjuncts, matras, ligatures, and contextual letter forms.
- **Legacy encodings:** Indian content sometimes arrives in legacy non-Unicode fonts (Kruti Dev and similar) that map Devanagari glyphs onto ASCII positions. Never accept these into the pipeline — convert to Unicode at the boundary.
- **Numerals:** Use tabular (monospaced) figures for balances, order books and any numeric column so digits align. Check that the tabular feature exists in the weight you shipped — it often does not in a light weight.
- **Fallback chain:** Define an explicit chain per locale and verify on a real device: emulators carry a different font set than shipping phones, and low-end Android devices in the Indian market frequently lack fonts the emulator has.
- **Test set:** Render one screen per script with: the longest translation, a conjunct-heavy string, a number, an address, and an emoji. That single screen catches most font defects.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Coverage first**

- Most Latin UI fonts cover **no** Devanagari, Arabic or CJK. A missing glyph renders as tofu (□) or silently falls back to a system font that does not match your design — usually noticed only after launch, by users.
- Plan a family per script group:
- Latin/Cyrillic/Greek: the base UI family
- Devanagari (Hindi, Marathi): a matching Devanagari companion
- Arabic/Urdu: an Arabic companion with proper contextual shaping
- CJK: a CJK family — these are **large** (multiple MB per weight)
- Prefer a superfamily designed for cross-script harmony so the app does not look like three different products.

**Do not bundle everything**

- CJK fonts alone can exceed the whole JS bundle. Strategy:
- **Rely on the platform font** for CJK and Arabic where the design allows — iOS and Android ship good ones, and they update with the OS.
- Bundle **only** the scripts where the brand font matters and the file is small (Latin, Devanagari).
- Load script-specific fonts **dynamically when that locale is selected**, not at startup.
- Subset aggressively: strip unused weights, styles and glyph ranges.

**Complex script correctness**

- Devanagari and Arabic are **shaped**, not just mapped: conjuncts, matras, ligatures, and contextual letter forms. Consequences:
- Never letter-space, force-uppercase, or apply per-character animation to these scripts — it destroys shaping.
- Do not measure text by character count; measure rendered width.
- Custom text rendering (Skia, canvas) must go through the platform shaper. A hand-rolled glyph renderer will produce broken Devanagari.
- Test with real strings containing conjuncts (क्ष, त्र, ज्ञ) and Arabic initial/medial/final forms, not lorem ipsum.

**Legacy encodings**

- Indian content sometimes arrives in legacy non-Unicode fonts (Kruti Dev and similar) that map Devanagari glyphs onto ASCII positions. **Never accept these into the pipeline** — convert to Unicode at the boundary. Non-Unicode text is unsearchable, unsortable, and breaks the moment the font is absent.

**Numerals**

- Use **tabular (monospaced) figures** for balances, order books and any numeric column so digits align. Check that the tabular feature exists in the weight you shipped — it often does not in a light weight.

**Fallback chain**

- Define an explicit chain per locale and verify on a **real device**: emulators carry a different font set than shipping phones, and low-end Android devices in the Indian market frequently lack fonts the emulator has.

**Test set**

- Render one screen per script with: the longest translation, a conjunct-heavy string, a number, an address, and an emoji. That single screen catches most font defects.

</details>

## How it works

1. You ask about a language task or share the code.
2. Claude loads the matching playbook.
3. It applies the playbook's rules to your case.
4. It writes or fixes the code, strings or config.
5. It lists the checks to run.
6. It says where a human reviewer is needed.

## Use points

- Add a language whose letters the font lacks
- Fix empty boxes instead of letters
- Reduce font size
- When to use it, from the skill: Use when adding a language whose script the current font does not cover, fixing missing or broken glyphs, or reducing font payload.

## Help points

- Chooses fonts that cover each script.
- Builds a fallback chain.
- Keeps download size small.
- Tests complex letter shaping and number alignment.
- Gives the right answer for a task most teams get wrong the first time.
- Explains why a rule exists, with examples.
- Keeps mobile, desktop, web and extension consistent.
- Protects users from misleading translated text.

## Benefit points

- Every language displays properly without a heavy app.
- Text that renders correctly in every language.
- A smaller app.
- Tables where numbers line up.
- Fewer language bugs after release.
- Less rework when adding a language.
- Safer money and security screens.
- Faster entry into new markets.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Apps and websites with users in several countries, fintech, e-commerce, games, government services

Typical users: App developers, localisation managers, translators, designers, product and compliance teams.

## Say to Claude

- “Hindi text shows boxes. Fix the fonts.”
- “Which font should I use for Hindi and Arabic?”
- “My app shows boxes instead of letters. Fix it.”
- “Reduce my font payload.”

## What you get

- Correct code, strings or config for the task.
- A checklist of tests.
- A list of risks and what needs human review.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Most Latin UI fonts cover no Devanagari, Arabic or CJK. A missing glyph renders as tofu (□) or silently falls back to a system font that does not match your design — usually noticed only after launch, by users.
- Bundle only the scripts where the brand font matters and the file is small (Latin, Devanagari).
- Never letter-space, force-uppercase, or apply per-character animation to these scripts — it destroys shaping.
- Do not measure text by character count; measure rendered width.
- Guidance, not legal advice. Legal and regulatory text needs a qualified reviewer.
- Rules for stores and laws change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-rtl-layout.svg" width="20" alt=""> [**RTL Layout**](../../../bvt-i18n-playbooks/skills/bvt-rtl-layout) (`bvt-rtl-layout`): Implements right to left layout for Arabic, Hebrew, Farsi and Urdu across mobile, desktop, web and extension shells, covering layout mirroring, icon…
- <img src="../../../../docs/icons/bvt-text-expansion-layout.svg" width="20" alt=""> [**Text Expansion &amp; Layout**](../../../bvt-i18n-playbooks/skills/bvt-text-expansion-layout) (`bvt-text-expansion-layout`): Designs interfaces that survive text expansion and script height differences across languages.
- <img src="../../../../docs/icons/bvt-app-design-system.svg" width="20" alt=""> [**App Design System**](../../../bvt-app-playbooks/skills/bvt-app-design-system) (`bvt-app-design-system`): Applies your design system across the mobile, desktop, web and extension app shells, covering design tokens, token colour conventions, component…

## Tips and common mistakes

- Test with real sentences in each script, not sample letters.
- Fix source strings first; bad source text makes bad translations in every language.
- Test with a fake long language before real translation.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Can one font cover everything?** Rarely. A fallback chain is the usual answer.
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

In the Claude apps (web, desktop, phone): download [`bvt-fonts-and-scripts.zip`](../../../../dist/bvt-fonts-and-scripts.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
