<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-string-authoring.svg" width="96" align="right" alt="Source String Authoring symbol">

# Source String Authoring

`bvt-string-authoring` · part of [BVT i18n Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Writes source strings that survive translation, covering context descriptions, length limits, avoiding concatenation and embedded markup, and the security copy that must not be softened.

## What it is

Rules for writing source text that survives translation: context notes, length limits, no glued-together sentences, and security wording that must stay strong.

In the skill's own words: Writes source strings that survive translation, covering context descriptions, length limits, avoiding concatenation and embedded markup, and the security copy that must not be softened. Use when adding user facing text to any screen, writing error messages, or reviewing English copy before it goes to translators.

It is one of 15 skills in the [BVT i18n Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Translators see one string at a time with no screen. 'Send' could be a button or a noun. Sentences built from pieces cannot be translated at all.

## What it does

- **Errors:** Error strings are the worst-translated part of most apps because they are written last. Give each one: what happened, what it means for the user's money, and what to do next.
- **Security copy that must not be softened by a translator:** Mark these as locked / review-required in the TMS: the seed phrase is the wallet; anyone with it controls the funds; [App name] cannot recover it; there is no reset
- **Length discipline:** Buttons and tab labels get a hard maxLength. Balances and addresses get none — they are never truncated on a confirmation screen. If a translation cannot fit a button, change the design, not the meaning.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**The translator sees the string, not the screen**

- Every key carries:
- Without `description`, "Confirm" is ambiguous in most languages (confirm-an-action vs confirm-a-fact vs acknowledge). Without `maxLength`, German and Hindi overflow the button.
- Better still: attach a **screenshot** in the TMS. Context beats prose.

**Rules**

- **One message per sentence.** Never assemble from fragments.
- **No markup in the string.** Use component interpolation.
- **No runtime key construction.** `t('status.' + s)` is invisible to extraction and lint.
- **Name arguments meaningfully.** `{amount}` and `{token}`, never `{0}` and `{1}` — a translator reordering positional args gets it wrong.
- **Never translate an identifier.** Ticker symbols, network names, chain ids, addresses, hashes, derivation paths and units stay literal (see `bvt-crypto-terminology`).
- **Write for expansion.** Assume the target is 30–40% longer than English; Devanagari is also taller.
- **No baked-in units or symbols.** Not "Amount in ₹" — pass the currency as an argument so the formatter decides.
- **No humour, no idiom, no puns** in a finance UI. They do not survive translation and they undermine trust.

**Errors**

- Error strings are the worst-translated part of most apps because they are written last. Give each one: what happened, what it means for the user's money, and what to do next. Map every provider error to a stable key — never surface a raw RPC string, which is untranslatable by definition.

**Security copy that must not be softened by a translator**

- Mark these as **locked / review-required** in the TMS:
- the seed phrase is the wallet; anyone with it controls the funds
- [App name] cannot recover it; there is no reset
- no support flow will ever ask for it
- this transaction is irreversible
- These are anti-phishing controls, not marketing copy. A translator who softens "irreversible" into "final" has changed the product's risk profile. Require a second reviewer on the `security` namespace.

**Length discipline**

- Buttons and tab labels get a hard `maxLength`. Balances and addresses get **none** — they are never truncated on a confirmation screen. If a translation cannot fit a button, change the design, not the meaning.

</details>

## How it works

1. You ask about a language task or share the code.
2. Claude loads the matching playbook.
3. It applies the playbook's rules to your case.
4. It writes or fixes the code, strings or config.
5. It lists the checks to run.
6. It says where a human reviewer is needed.

## Use points

- Write a new error message
- Review English text before translators get it
- Add a button label
- When to use it, from the skill: Use when adding user facing text to any screen, writing error messages, or reviewing English copy before it goes to translators.

## Help points

- Adds context notes and length limits to each string.
- Avoids glued-together sentences and embedded markup.
- Protects security wording that must not be softened.
- Reviews English text before it goes out.
- Gives the right answer for a task most teams get wrong the first time.
- Explains why a rule exists, with examples.
- Keeps mobile, desktop, web and extension consistent.
- Protects users from misleading translated text.

## Benefit points

- Fewer wrong translations because the source text is clear.
- Better translations in every language at once.
- Fewer translator questions.
- Security messages that keep their force.
- Fewer language bugs after release.
- Less rework when adding a language.
- Safer money and security screens.
- Faster entry into new markets.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Apps and websites with users in several countries, fintech, e-commerce, games, government services

Typical users: App developers, localisation managers, translators, designers, product and compliance teams.

## Say to Claude

- “Review these strings before translation.”
- “Review my English strings before translation.”
- “Write the error messages for my send screen.”
- “Add translator notes to these keys.”

## What you get

- Correct code, strings or config for the task.
- A checklist of tests.
- A list of risks and what needs human review.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- One message per sentence. Never assemble from fragments.
- Name arguments meaningfully. {amount} and {token}, never {0} and {1} — a translator reordering positional args gets it wrong.
- Never translate an identifier. Ticker symbols, network names, chain ids, addresses, hashes, derivation paths and units stay literal (see bvt-crypto-terminology).
- No humour, no idiom, no puns in a finance UI. They do not survive translation and they undermine trust.
- Guidance, not legal advice. Legal and regulatory text needs a qualified reviewer.
- Rules for stores and laws change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-icu-message-format.svg" width="20" alt=""> [**ICU MessageFormat**](../../../bvt-i18n-playbooks/skills/bvt-icu-message-format) (`bvt-icu-message-format`): Writes ICU MessageFormat strings for apps including plurals, select, gender, nested arguments, interpolation and escaping.
- <img src="../../../../docs/icons/bvt-crypto-terminology.svg" width="20" alt=""> [**Crypto Terminology &amp; Glossary**](../../../bvt-i18n-playbooks/skills/bvt-crypto-terminology) (`bvt-crypto-terminology`): Maintains your translation glossary and do not translate list for crypto terminology across all supported languages.
- <img src="../../../../docs/icons/humanizer.svg" width="20" alt=""> [**Humanizer**](../../../bvt-skill-loaders/skills/humanizer) (`humanizer`): Rewrite AI-sounding text so it reads like a person wrote it, without changing what it says.

## Tips and common mistakes

- Write full sentences with named variables.
- Fix source strings first; bad source text makes bad translations in every language.
- Test with a fake long language before real translation.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Why fix English first?** Every problem in the source is copied into every language.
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

In the Claude apps (web, desktop, phone): download [`bvt-string-authoring.zip`](../../../../dist/bvt-string-authoring.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
