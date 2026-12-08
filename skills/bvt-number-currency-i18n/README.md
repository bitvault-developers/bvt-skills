<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-number-currency-i18n.svg" width="96" align="right" alt="Numbers &amp; Currency Localization symbol">

# Numbers &amp; Currency Localization

`bvt-number-currency-i18n` · part of [BVT i18n Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Formats numbers, token amounts and fiat currency correctly per locale in crypto apps, covering the Intl API, Hermes gaps on React Native, Indian lakh and crore grouping, native digit systems and bigint token amounts.

## What it is

Formats numbers, token amounts and money per country: Intl API, Indian lakh and crore grouping, native digits and very large token amounts.

In the skill's own words: Formats numbers, token amounts and fiat currency correctly per locale in crypto apps, covering the Intl API, Hermes gaps on React Native, Indian lakh and crore grouping, native digit systems and bigint token amounts. Use when displaying any balance, price, fee, percentage or fiat value.

It is one of 15 skills in the [BVT i18n Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

1,234.56 in one country is 1.234,56 in another, and India groups digits as 12,34,567. A wrong separator on a balance or price is a serious error in a money app.

## What it does

- **The Hermes trap — check this first:** React Native's Hermes engine ships partial Intl support. Constructors and options that work in Node and in a browser can throw or silently misformat on device — currency formatting on Android has produced RangeError...
- **Indian grouping — the one you will get wrong:** India does not group in thousands.
- **Native digit systems:** hi-IN does not produce Devanagari digits by default — it returns 1,23,456. Nor does bare ar. You must request the numbering system explicitly.
- **Token amounts are bigint, not numbers:** // amount: bigint (wei), decimals: number from the token registry
- **Currency vs token:** style: 'currency' is for fiat (INR, USD). Token amounts are formatted as decimals with the ticker appended as a literal — Intl has no currency code for tokens like USDT or ETH, and forcing one produces nonsense.
- **Percentages and prices:** Use style: 'percent' with explicit fraction digits. Price precision comes from the market's tick size, not from the locale.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**The Hermes trap — check this first**

- React Native's Hermes engine ships **partial** `Intl` support. Constructors and options that work in Node and in a browser can throw or silently misformat on device — currency formatting on Android has produced `RangeError: Invalid number value` from Hermes' ICU bridge.
- **Never trust `Intl` on RN without an on-device test.** A CI test in Node proves nothing.
- Polyfill with FormatJS where needed, importing the polyfill **and the locale data for every shipped locale**: `@formatjs/intl-getcanonicallocales/polyfill` → `intl-locale` → `intl-pluralrules` → `intl-numberformat` → `intl-datetimeformat` (+ `locale-data/` for each).
- Polyfill imports go at the very top of `index.js`, alongside `react-native-get-random-values`, before anything else.
- Locale data is per-language and adds bundle weight — load it dynamically for the selected locale rather than bundling all of them.

**Indian grouping — the one you will get wrong**

- India does **not** group in thousands.
- Never hand-roll a comma inserter. A rupee amount grouped Western-style reads as wrong by a factor of ten to an Indian user.

**Native digit systems**

- `hi-IN` does **not** produce Devanagari digits by default — it returns `1,23,456`. Nor does bare `ar`. You must request the numbering system explicitly:
- **Default to Western digits for financial values even in Hindi and Arabic UI.** Most Indian and Gulf users read amounts in Western digits, and mixing digit systems between the app and a bank statement or block explorer causes verification errors. Make native digits an explicit opt-in if you offer it at all.

**Token amounts are bigint, not numbers**

- Convert to a float **only at the final display step**, never for storage, comparison or arithmetic.
- For very large or very precise values, format the decimal string manually against the locale's separators rather than round-tripping through `Number`.
- **Never abbreviate on a confirmation screen.** "1.2M USDT" is a bug where the user is authorizing a transfer.

**Currency vs token**

- `style: 'currency'` is for **fiat** (INR, USD). Token amounts are formatted as decimals with the ticker appended as a literal — `Intl` has no currency code for tokens like USDT or ETH, and forcing one produces nonsense.
- **A rupee-pegged stablecoin displays in ₹ and a dollar-pegged one in $, regardless of the user's locale.** The token defines the unit; the locale defines the separators. Never swap the symbol based on device region.

**Percentages and prices**

- Use `style: 'percent'` with explicit fraction digits. Price precision comes from the market's tick size, not from the locale.

</details>

## How it works

1. You ask about a language task or share the code.
2. Claude loads the matching playbook.
3. It applies the playbook's rules to your case.
4. It writes or fixes the code, strings or config.
5. It lists the checks to run.
6. It says where a human reviewer is needed.

## Use points

- Show a balance, price, fee or percentage correctly
- Fix wrong decimal marks
- When to use it, from the skill: Use when displaying any balance, price, fee, percentage or fiat value.

## Help points

- Formats numbers, percentages and money per locale.
- Handles Indian lakh and crore grouping and native digits.
- Shows very large token amounts without rounding errors.
- Covers gaps in mobile JavaScript engines.
- Gives the right answer for a task most teams get wrong the first time.
- Explains why a rule exists, with examples.
- Keeps mobile, desktop, web and extension consistent.
- Protects users from misleading translated text.

## Benefit points

- Users read amounts correctly, which prevents costly mistakes.
- Balances users can trust.
- No rounding surprises.
- One formatter for the whole app.
- Fewer language bugs after release.
- Less rework when adding a language.
- Safer money and security screens.
- Faster entry into new markets.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Apps and websites with users in several countries, fintech, e-commerce, games, government services

Typical users: App developers, localisation managers, translators, designers, product and compliance teams.

## Say to Claude

- “Format this balance for Indian users.”
- “Format balances for India and Germany.”
- “Show an 18-decimal token amount safely.”
- “Why is Intl missing on my React Native build?”

## What you get

- Correct code, strings or config for the task.
- A checklist of tests.
- A list of risks and what needs human review.

## What you need

- Tools it may use: Node.

## Rules and limits

- Never trust Intl on RN without an on-device test. A CI test in Node proves nothing.
- Never hand-roll a comma inserter. A rupee amount grouped Western-style reads as wrong by a factor of ten to an Indian user.
- Convert to a float only at the final display step, never for storage, comparison or arithmetic.
- Never abbreviate on a confirmation screen. "1.2M USDT" is a bug where the user is authorizing a transfer.
- Guidance, not legal advice. Legal and regulatory text needs a qualified reviewer.
- Rules for stores and laws change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-ts-conventions.svg" width="20" alt=""> [**TypeScript Conventions**](../../../bvt-app-playbooks/skills/bvt-ts-conventions) (`bvt-ts-conventions`): Writes TypeScript to strict, crypto-safe conventions across the monorepo — strict compiler settings, explicit error handling over thrown exceptions…
- <img src="../../../../docs/icons/bvt-datetime-i18n.svg" width="20" alt=""> [**Date &amp; Time Localization**](../../../bvt-i18n-playbooks/skills/bvt-datetime-i18n) (`bvt-datetime-i18n`): Formats dates, times and relative times per locale in crypto apps, covering time zones, exchange timestamps, candle labels and calendar systems.
- <img src="../../../../docs/icons/bvt-i18n-a11y.svg" width="20" alt=""> [**Localization &amp; Accessibility**](../../../bvt-app-playbooks/skills/bvt-i18n-a11y) (`bvt-i18n-a11y`): Implements localization and accessibility for crypto apps, covering Hindi and other Indian languages, number and currency formatting, screen reader…

## Tips and common mistakes

- Keep amounts as whole numbers internally and format only for display.
- Fix source strings first; bad source text makes bad translations in every language.
- Test with a fake long language before real translation.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Can I use normal floating-point numbers?** Not for money. The playbook shows the safe way.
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

In the Claude apps (web, desktop, phone): download [`bvt-number-currency-i18n.zip`](../../../../dist/bvt-number-currency-i18n.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
