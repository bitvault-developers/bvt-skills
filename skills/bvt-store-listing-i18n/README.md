<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-store-listing-i18n.svg" width="96" align="right" alt="Store Listing Localization symbol">

# Store Listing Localization

`bvt-store-listing-i18n` · part of [BVT i18n Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Localizes crypto app store listings and metadata for the App Store and Google Play, covering supported metadata languages, locale inheritance, keyword research per market and localized screenshots.

## What it is

Localises App Store and Google Play listings: supported languages, keyword research per market and translated screenshots.

In the skill's own words: Localizes crypto app store listings and metadata for the App Store and Google Play, covering supported metadata languages, locale inheritance, keyword research per market and localized screenshots. Use when preparing a store listing for a new market, translating app metadata, or planning app store optimization across languages.

It is one of 15 skills in the [BVT i18n Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

People search app stores in their own language. An English-only listing is invisible in many markets, and each store supports different languages and rules.

## What it does

- **What each store supports:** App Store Connect: 50 metadata languages (expanded in March 2026 with Bangla, Gujarati, Kannada, Malayalam, Marathi, Odia, Punjabi, Slovenian, Tamil, Telugu and Urdu — a meaningful expansion for the Indian market).
- **App Store locale inheritance — use it:** Add one variant and related locales inherit it automatically.
- **Keywords are researched, not translated:** The App Store indexes metadata per country. Translating your English keyword list produces terms nobody searches.
- **Screenshots:** Localize them. A store page in Hindi with English screenshots converts badly and signals an unlocalized app.
- **Consistency with the app:** Users bounce when the store page is in their language and the app opens in English. Do not localize a store listing for a market the app itself does not support. Ship the in-app locale first, the listing second.
- **Crypto-specific listing constraints:** Store copy must not overstate: no yield promises, no "guaranteed", no price projections, and the same risk framing in every language.
- **Support content:** Localize at minimum: the seed-phrase backup article, the recovery article, and the "we will never ask for your seed phrase" notice. These carry the anti-phishing load in-market.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**What each store supports**

- **App Store Connect: 50 metadata languages** (expanded in March 2026 with Bangla, Gujarati, Kannada, Malayalam, Marathi, Odia, Punjabi, Slovenian, Tamil, Telugu and Urdu — a meaningful expansion for the Indian market). Localize name, subtitle, description, keywords, promotional text and **screenshots**.
- **Google Play Console: 80+ listing translations**, with store listing experiments and custom listings per country.
- Confirm the current list in each console before planning — both stores add languages without much notice.

**App Store locale inheritance — use it**

- Add one variant and related locales inherit it automatically: `en-US ↔ en-GB ↔ en-AU ↔ en-CA` · `pt-PT ↔ pt-BR` · `fr-FR ↔ fr-CA` · `es-ES ↔ es-MX ↔ Catalan`. So localizing `en-GB` and `es-MX` covers more storefronts than the count suggests. Some locales (en-CA, fr-CA, Catalan) cannot be added directly at all and are served from their parent.

**Keywords are researched, not translated**

- The App Store indexes metadata **per country**. Translating your English keyword list produces terms nobody searches. Research the actual local query for each market — in India that often means the **English or transliterated term** ("crypto wallet") outranks the Hindi calque, because that is what people type.
- Cross-localization: for a given country the store may index both the primary and a secondary language's keywords. Use both fields rather than duplicating.

**Screenshots**

- Localize them. A store page in Hindi with English screenshots converts badly and signals an unlocalized app. Requirements:
- screenshot sizes must match your primary language's set, or a primary-language change is blocked later
- device frames and captions translated; captions are where the expansion budget bites
- show localized **in-app** UI, not translated captions over English screens

**Consistency with the app**

- Users bounce when the store page is in their language and the app opens in English. **Do not localize a store listing for a market the app itself does not support.** Ship the in-app locale first, the listing second.

**Crypto-specific listing constraints**

- Store copy must not overstate: no yield promises, no "guaranteed", no price projections, and the same risk framing in every language. Apple's crypto rules and Google's financial-features declarations apply to the **localized** listing too — a claim that is fine in English and stronger in translation is a rejection risk, and a regulator in that market reads the local version.
- Keep the do-not-translate list in force: ticker symbols, the brand name and product names are identifiers in every listing.

**Support content**

- Localize at minimum: the seed-phrase backup article, the recovery article, and the "we will never ask for your seed phrase" notice. These carry the anti-phishing load in-market.

</details>

## How it works

1. You ask about a language task or share the code.
2. Claude loads the matching playbook.
3. It applies the playbook's rules to your case.
4. It writes or fixes the code, strings or config.
5. It lists the checks to run.
6. It says where a human reviewer is needed.

## Use points

- Prepare a store listing for a new country
- Translate app description and keywords
- When to use it, from the skill: Use when preparing a store listing for a new market, translating app metadata, or planning app store optimization across languages.

## Help points

- Lists supported listing languages for each store.
- Researches keywords per market.
- Plans translated screenshots.
- Explains how one language falls back to another.
- Gives the right answer for a task most teams get wrong the first time.
- Explains why a rule exists, with examples.
- Keeps mobile, desktop, web and extension consistent.
- Protects users from misleading translated text.

## Benefit points

- More downloads in each country.
- More downloads from more countries.
- Listings that match how locals search.
- Less wasted translation.
- Fewer language bugs after release.
- Less rework when adding a language.
- Safer money and security screens.
- Faster entry into new markets.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Apps and websites with users in several countries, fintech, e-commerce, games, government services

Typical users: App developers, localisation managers, translators, designers, product and compliance teams.

## Say to Claude

- “Localise my Play Store listing for Japan.”
- “Localize my App Store listing for Brazil and India.”
- “Which keywords should I use in Japan?”
- “Plan translated screenshots for Google Play.”

## What you get

- Correct code, strings or config for the task.
- A checklist of tests.
- A list of risks and what needs human review.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Users bounce when the store page is in their language and the app opens in English. Do not localize a store listing for a market the app itself does not support.
- Store copy must not overstate: no yield promises, no "guaranteed", no price projections, and the same risk framing in every language.
- Localize at minimum: the seed-phrase backup article, the recovery article, and the "we will never ask for your seed phrase" notice. These carry the anti-phishing load in-market.
- Guidance, not legal advice. Legal and regulatory text needs a qualified reviewer.
- Rules for stores and laws change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-appstore-release.svg" width="20" alt=""> [**App Store &amp; Play Submission**](../../../bvt-app-playbooks/skills/bvt-appstore-release) (`bvt-appstore-release`): Prepares crypto apps for App Store and Google Play submission, covering Apple's cryptocurrency rules, Google Play's crypto and financial policies…
- <img src="../../../../docs/icons/apple-compliance.svg" width="20" alt=""> [**Apple compliance check**](../../../bvt-apple-builder/skills/apple-compliance) (`apple-compliance`): Checks an iPhone, iPad or Mac app against Apple's upload and review rules.
- <img src="../../../../docs/icons/translating-app-languages.svg" width="20" alt=""> [**Translating app languages**](../../../bvt-multi-language/skills/translating-app-languages) (`translating-app-languages`): Translates an app's locale files into many languages (Google, Azure, DeepL, LibreTranslate, MADLAD or Claude itself) with caching, glossaries, cost…

## Tips and common mistakes

- Translate keywords by research, not word for word.
- Fix source strings first; bad source text makes bad translations in every language.
- Test with a fake long language before real translation.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Do I need the app translated first?** It helps; a translated listing for an English-only app disappoints users.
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

In the Claude apps (web, desktop, phone): download [`bvt-store-listing-i18n.zip`](../../../../dist/bvt-store-listing-i18n.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
