<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-icu-message-format.svg" width="96" align="right" alt="ICU MessageFormat symbol">

# ICU MessageFormat

`bvt-icu-message-format` · part of [BVT i18n Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Writes ICU MessageFormat strings for apps including plurals, select, gender, nested arguments, interpolation and escaping.

## What it is

Writes ICU message strings: plurals, select, gender, variables and escaping.

In the skill's own words: Writes ICU MessageFormat strings for apps including plurals, select, gender, nested arguments, interpolation and escaping. Use when authoring or reviewing any translatable string that contains a variable, a count, a conditional or embedded formatting.

It is one of 15 skills in the [BVT i18n Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

English has two plural forms; Arabic has six and Russian four. A sentence built by gluing a number to a word is wrong in most languages. ICU MessageFormat is the standard way to write such sentences.

## What it does

- **Plurals — never hand-roll:** "tx.confirmations": "{count, plural, one {# confirmation} other {# confirmations}}"
- **Select and gender:** "order.status": "{side, select, buy {Buy order} sell {Sell order} other {Order}}"
- **Do not concatenate — ever:** // WRONG — untranslatable; word order differs by language
- **Interpolation and markup:** Keep markup out of the string. Use component interpolation (&lt;Trans&gt; / rich-text arguments) so the translator moves the tag with the words.
- **Escaping:** A literal { or } is escaped with single quotes: '{'.
- **Number and date arguments:** "balance.line": "{amount, number, ::currency/INR} available"
- **Every message gets a description:** The description/context field is what a translator sees instead of your screen. "Confirm" with no context becomes six different words in six languages. Say what it does and where it appears.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Plurals — never hand-roll**

- `#` inserts the formatted number in the current locale. Do not write `{count} confirmations` and hope.
- **English has 2 plural forms. Others do not.** `Intl.PluralRules` defines the categories per language:
- Arabic: `zero`, `one`, `two`, `few`, `many`, `other` — six.
- Russian/Polish/Czech: `one`, `few`, `many`, `other`.
- Hindi: `one`, `other` (but the boundary differs from English).
- Japanese/Chinese/Korean: `other` only.
- **Never assume the target has the same forms as the source.** Authoring an English string with only `one`/`other` is correct — the *translator* adds the categories their language needs. Your job is to use `plural`, not to enumerate forms.

**Select and gender**

- Always include an `other` branch. A missing `other` is a runtime throw, not a fallback.

**Do not concatenate — ever**

- Sentence fragments assembled in code are the single most common i18n defect. German, Hindi, Japanese and Arabic all reorder the pieces.

**Interpolation and markup**

- Keep markup out of the string. Use component interpolation (`` / rich-text arguments) so the translator moves the tag with the words:
- Never split a sentence around a `` in JSX — that is concatenation wearing a costume.

**Escaping**

- A literal `{` or `}` is escaped with single quotes: `'{'`.
- A literal apostrophe in a message containing arguments must be doubled: `''`. Otherwise ICU treats it as a quote and silently swallows the rest of the segment. This bites French and Italian constantly.
- `#` inside a nested `plural` refers to the innermost count — use the named argument if you mean the outer one.

**Number and date arguments**

- Prefer formatting **outside** the message when the value is a token amount (see `bvt-number-currency-i18n`) — ICU number skeletons cannot do bigint token math.

**Every message gets a description**

- The `description`/context field is what a translator sees instead of your screen. "Confirm" with no context becomes six different words in six languages. Say what it does and where it appears.

</details>

## How it works

1. You ask about a language task or share the code.
2. Claude loads the matching playbook.
3. It applies the playbook's rules to your case.
4. It writes or fixes the code, strings or config.
5. It lists the checks to run.
6. It says where a human reviewer is needed.

## Use points

- "1 coin / 2 coins" plurals
- Messages with names and numbers
- Fix a broken placeholder
- When to use it, from the skill: Use when authoring or reviewing any translatable string that contains a variable, a count, a conditional or embedded formatting.

## Help points

- Writes plural, select and gender messages.
- Handles nested variables and number or date arguments.
- Explains escaping rules.
- Reviews existing strings for mistakes.
- Gives the right answer for a task most teams get wrong the first time.
- Explains why a rule exists, with examples.
- Keeps mobile, desktop, web and extension consistent.
- Protects users from misleading translated text.

## Benefit points

- Correct grammar in every language, including ones with many plural forms.
- Correct grammar in every language.
- No crashes from broken message syntax.
- Translators get clear messages.
- Fewer language bugs after release.
- Less rework when adding a language.
- Safer money and security screens.
- Faster entry into new markets.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Apps and websites with users in several countries, fintech, e-commerce, games, government services

Typical users: App developers, localisation managers, translators, designers, product and compliance teams.

## Say to Claude

- “Write the plural message for 'X transactions pending'.”
- “Write an ICU plural message for 'N transactions'.”
- “Why does this ICU string fail?”
- “Review my messages with variables.”

## What you get

- Correct code, strings or config for the task.
- A checklist of tests.
- A list of risks and what needs human review.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- English has 2 plural forms. Others do not. Intl.PluralRules defines the categories per language:
- Japanese/Chinese/Korean: other only.
- Never assume the target has the same forms as the source. Authoring an English string with only one/other is correct — the translator adds the categories their language needs.
- Never split a sentence around a &lt;Link&gt; in JSX — that is concatenation wearing a costume.
- Guidance, not legal advice. Legal and regulatory text needs a qualified reviewer.
- Rules for stores and laws change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-string-authoring.svg" width="20" alt=""> [**Source String Authoring**](../../../bvt-i18n-playbooks/skills/bvt-string-authoring) (`bvt-string-authoring`): Writes source strings that survive translation, covering context descriptions, length limits, avoiding concatenation and embedded markup, and the…
- <img src="../../../../docs/icons/bvt-number-currency-i18n.svg" width="20" alt=""> [**Numbers &amp; Currency Localization**](../../../bvt-i18n-playbooks/skills/bvt-number-currency-i18n) (`bvt-number-currency-i18n`): Formats numbers, token amounts and fiat currency correctly per locale in crypto apps, covering the Intl API, Hermes gaps on React Native, Indian lakh…
- <img src="../../../../docs/icons/bvt-i18n-testing.svg" width="20" alt=""> [**Localization Testing**](../../../bvt-i18n-playbooks/skills/bvt-i18n-testing) (`bvt-i18n-testing`): Tests app localization including pseudolocalization, per locale screenshots, missing and hardcoded string detection, right to left smoke tests and on…

## Tips and common mistakes

- Keep the whole sentence inside the message; never join pieces in code.
- Fix source strings first; bad source text makes bad translations in every language.
- Test with a fake long language before real translation.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Do I need this for English only?** No, but you will the day you add a second language.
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

In the Claude apps (web, desktop, phone): download [`bvt-icu-message-format.zip`](../../../../dist/bvt-icu-message-format.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
