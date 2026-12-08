<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-datetime-i18n.svg" width="96" align="right" alt="Date &amp; Time Localization symbol">

# Date &amp; Time Localization

`bvt-datetime-i18n` · part of [BVT i18n Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Formats dates, times and relative times per locale in crypto apps, covering time zones, exchange timestamps, candle labels and calendar systems.

## What it is

Formats dates, times and "5 minutes ago" per country, with time zones, exchange timestamps and calendar systems.

In the skill's own words: Formats dates, times and relative times per locale in crypto apps, covering time zones, exchange timestamps, candle labels and calendar systems. Use when displaying a transaction time, order history, chart axis, staking period or any time based value.

It is one of 15 skills in the [BVT i18n Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

A date written 03/04 means March in one country and April in another, and a trade time shown in the wrong time zone can mislead a user about when something happened.

## What it does

- **Always store UTC, always display local:** Every timestamp in the ledger, the chain and the API is UTC. Conversion happens at the render edge only. A timestamp stored in local time is unrecoverable once the user travels.
- **Formatting:** new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(d)
- **Relative time:** new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(-2, 'hour') // "2 hours ago"
- **Exchange and chart timestamps:** Candle buckets are UTC-aligned. Axis labels format in the user's locale but the bucket boundary never moves — a chart that shifts candles by timezone is wrong.
- **Calendars:** Some locales default to a non-Gregorian calendar (ar-SA → Islamic, fa-IR → Persian, th-TH → Buddhist era).
- **Durations:** Staking periods, lock-ups and timelock delays ("48 hours") are messages with plural arguments, not concatenated numbers. {hours, plural, one {# hour} other {# hours}}.
- **Never:** Assume a week starts on Monday (or Sunday).

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Always store UTC, always display local**

- Every timestamp in the ledger, the chain and the API is UTC. Conversion happens at the render edge only. A timestamp stored in local time is unrecoverable once the user travels.

**Formatting**

- Never hand-assemble `DD/MM/YYYY` — the order, separator, month name and 12/24-hour convention are all locale-dependent, and `MM/DD` vs `DD/MM` is genuinely ambiguous to the user for half the month.
- On React Native, `Intl.DateTimeFormat` is subject to the same **Hermes gaps** as number formatting — polyfill with `@formatjs/intl-datetimeformat` plus locale data plus a timezone dataset (`add-all-tz` is large; add only the zones you need if size matters). Hermes has also returned `GMT-7` where a browser returns `MST` for `timeZoneName: 'short'` — do not rely on short zone names for anything the user must match.

**Relative time**

- `numeric: 'auto'` gives "yesterday" instead of "1 day ago" where the language has it. Never build relative time by string concatenation — plural forms and word order differ.
- Relative time is right for transaction history. It is **wrong** for anything the user must reconcile against another system: an order fill, a tax statement, a withdrawal record. Show the absolute timestamp there, with the timezone.

**Exchange and chart timestamps**

- Candle buckets are UTC-aligned. Axis labels format in the user's locale but the **bucket boundary never moves** — a chart that shifts candles by timezone is wrong.
- Order and fill timestamps show to the second, with an explicit timezone indicator. A trader disputing a fill needs an unambiguous time.
- Offer a UTC display toggle in the exchange client. Traders expect it.

**Calendars**

- Some locales default to a non-Gregorian calendar (`ar-SA` → Islamic, `fa-IR` → Persian, `th-TH` → Buddhist era). For financial records, **force `calendar: 'gregory'`** on anything that must match a statement, a block explorer or a tax filing, and let purely cosmetic dates follow the locale.

**Durations**

- Staking periods, lock-ups and timelock delays ("48 hours") are messages with plural arguments, not concatenated numbers. `{hours, plural, one {# hour} other {# hours}}`.

**Never**

- Assume a week starts on Monday (or Sunday).
- Use a locale's default calendar for a tax or compliance export.
- Display a time without a zone on a record the user may dispute.

</details>

## How it works

1. You ask about a language task or share the code.
2. Claude loads the matching playbook.
3. It applies the playbook's rules to your case.
4. It writes or fixes the code, strings or config.
5. It lists the checks to run.
6. It says where a human reviewer is needed.

## Use points

- Show a transaction time
- Label a chart axis
- Show a staking period
- When to use it, from the skill: Use when displaying a transaction time, order history, chart axis, staking period or any time based value.

## Help points

- Formats dates, times and relative times per locale.
- Handles time zones and daylight saving.
- Keeps exchange timestamps and chart labels consistent.
- Covers other calendar systems.
- Gives the right answer for a task most teams get wrong the first time.
- Explains why a rule exists, with examples.
- Keeps mobile, desktop, web and extension consistent.
- Protects users from misleading translated text.

## Benefit points

- No confusion about when something happened.
- No confusion about when a transaction happened.
- Charts that read correctly everywhere.
- Less custom date code.
- Fewer language bugs after release.
- Less rework when adding a language.
- Safer money and security screens.
- Faster entry into new markets.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Apps and websites with users in several countries, fintech, e-commerce, games, government services

Typical users: App developers, localisation managers, translators, designers, product and compliance teams.

## Say to Claude

- “Show this timestamp in the user's time zone and language.”
- “Show transaction times in the user's time zone.”
- “Format '5 minutes ago' in every language.”
- “Fix the date labels on my candle chart.”

## What you get

- Correct code, strings or config for the task.
- A checklist of tests.
- A list of risks and what needs human review.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Every timestamp in the ledger, the chain and the API is UTC. Conversion happens at the render edge only. A timestamp stored in local time is unrecoverable once the user travels.
- Never hand-assemble DD/MM/YYYY — the order, separator, month name and 12/24-hour convention are all locale-dependent, and MM/DD vs DD/MM is genuinely ambiguous to the user for half the month.
- On React Native, Intl.DateTimeFormat is subject to the same Hermes gaps as number formatting — polyfill with @formatjs/intl-datetimeformat plus locale data plus a timezone dataset (add-all-tz is large;
- numeric: 'auto' gives "yesterday" instead of "1 day ago" where the language has it. Never build relative time by string concatenation — plural forms and word order differ.
- Guidance, not legal advice. Legal and regulatory text needs a qualified reviewer.
- Rules for stores and laws change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-number-currency-i18n.svg" width="20" alt=""> [**Numbers &amp; Currency Localization**](../../../bvt-i18n-playbooks/skills/bvt-number-currency-i18n) (`bvt-number-currency-i18n`): Formats numbers, token amounts and fiat currency correctly per locale in crypto apps, covering the Intl API, Hermes gaps on React Native, Indian lakh…
- <img src="../../../../docs/icons/bvt-charts-and-market-viz.svg" width="20" alt=""> [**Charts &amp; Market Visualization**](../../../bvt-app-playbooks/skills/bvt-charts-and-market-viz) (`bvt-charts-and-market-viz`): Implements charts and market data visualization for crypto apps including candlestick charts, portfolio and sparkline views, and performant rendering…
- <img src="../../../../docs/icons/bvt-i18n-architecture.svg" width="20" alt=""> [**i18n Architecture**](../../../bvt-i18n-playbooks/skills/bvt-i18n-architecture) (`bvt-i18n-architecture`): Sets up and maintains the internationalization architecture for crypto apps across mobile, desktop, web and extension, covering library choice…

## Tips and common mistakes

- Store time in UTC and format only when showing it.
- Fix source strings first; bad source text makes bad translations in every language.
- Test with a fake long language before real translation.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Should I write my own date formatter?** No. Use the platform's Intl tools as the playbook shows.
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

In the Claude apps (web, desktop, phone): download [`bvt-datetime-i18n.zip`](../../../../dist/bvt-datetime-i18n.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
