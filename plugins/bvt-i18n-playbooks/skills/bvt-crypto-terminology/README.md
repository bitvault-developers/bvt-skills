<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-crypto-terminology.svg" width="96" align="right" alt="Crypto Terminology &amp; Glossary symbol">

# Crypto Terminology &amp; Glossary

`bvt-crypto-terminology` · part of [BVT i18n Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Maintains your translation glossary and do not translate list for crypto terminology across all supported languages.

## What it is

Keeps the translation word list and the "do not translate" list for crypto terms in all languages.

In the skill's own words: Maintains your translation glossary and do not translate list for crypto terminology across all supported languages. Use when preparing strings for translation, configuring a term base in a translation management system, reviewing translated crypto copy, or deciding whether a term should be localized at all.

It is one of 15 skills in the [BVT i18n Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Words like gas, stake, seed phrase and wallet are translated differently by every translator, and some should not be translated at all. Mixed terms confuse users and can mislead them about money.

## What it does

- **Never translate (do-not-translate list):** Ticker symbols: your own tokens and every listed or wrapped ticker (BTC, ETH, USDT, WBTC, WETH, …). A ticker is an identifier, not a word, even when a token factory adds a prefix.
- **Translate, but from the glossary — one target term per language:** These have real translations and must be consistent everywhere, because a user who sees two different words for "wallet" in one app stops trusting it.
- **Terms that are borrowed, not translated, in most markets:** "blockchain", "token", "staking", "DeFi", "NFT" are commonly kept in Latin script or transliterated rather than calqued — including in Hindi and Arabic UI. Ask a native reviewer per market rather than assuming;
- **Register:** Financial, plain, non-promotional. Japanese needs a politeness level decided up front (です/ます for consumer finance) and held consistently — this is the most common Japanese UI translation defect.
- **Never let terminology drift between surfaces:** The glossary governs the app, the store listing, the docs, the support articles and the whitepaper. A term translated one way in the app and another in the risk disclosure is a compliance problem, not a style problem...
- **Maintenance:** The glossary is versioned in the repo, exported to the TMS, and reviewed whenever a new product surface ships. A term added to the UI without a glossary entry is an incomplete change.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Never translate (do-not-translate list)**

- Ticker symbols: your own tokens and every listed or wrapped ticker (`BTC`, `ETH`, `USDT`, `WBTC`, `WETH`, …). A ticker is an identifier, not a word, even when a token factory adds a prefix.
- Also literal, in every language:
- addresses, transaction hashes, block hashes, chain ids (`1`, `56`, `137`), derivation paths (`m/44'/60'/0'/0`)
- product and brand names: your company, app, token and network names, plus third-party ones (MetaMask, WalletConnect, Ethereum)
- units and standards: wei, gwei, ERC-20, BIP-39, BIP-32, TOTP, QR
- protocol words used as identifiers in the UI: `nonce`, `gas`, `mempool` where they name a field the user must match against a block explorer
- **Rule of thumb: if the user will compare it character-for-character against another tool, it does not get translated.**

**Translate, but from the glossary — one target term per language**

- These have real translations and must be **consistent everywhere**, because a user who sees two different words for "wallet" in one app stops trusting it: wallet · seed phrase / recovery phrase · private key · public key · address · send · receive · swap · stake · fee · network · confirmation · balance · order book · limit order · market order · maker · taker · deposit · withdraw · custody · non-custodial.
- Ship these as a **term base** in the TMS with a definition and a forbidden-alternatives list per language. Score glossary adherence on every AI or vendor translation.

**Terms that are borrowed, not translated, in most markets**

- "blockchain", "token", "staking", "DeFi", "NFT" are commonly kept in Latin script or transliterated rather than calqued — including in Hindi and Arabic UI. **Ask a native reviewer per market rather than assuming**; getting this wrong reads as machine-translated and costs credibility instantly.

**Register**

- Financial, plain, non-promotional. Japanese needs a politeness level decided up front (です/ます for consumer finance) and held consistently — this is the most common Japanese UI translation defect. Hindi should be everyday Hindi, not Sanskritised officialese; over-formal Hindi reads as a government form, not a wallet.

**Never let terminology drift between surfaces**

- The glossary governs the app, the store listing, the docs, the support articles and the whitepaper. A term translated one way in the app and another in the risk disclosure is a compliance problem, not a style problem (see `bvt-regulatory-translation`).

**Maintenance**

- The glossary is versioned in the repo, exported to the TMS, and reviewed whenever a new product surface ships. A term added to the UI without a glossary entry is an incomplete change.

</details>

## How it works

1. You ask about a language task or share the code.
2. Claude loads the matching playbook.
3. It applies the playbook's rules to your case.
4. It writes or fixes the code, strings or config.
5. It lists the checks to run.
6. It says where a human reviewer is needed.

## Use points

- Prepare text for translators
- Review translated crypto text
- Decide if a term should be translated
- When to use it, from the skill: Use when preparing strings for translation, configuring a term base in a translation management system, reviewing translated crypto copy, or deciding whether a term should be localized at all.

## Help points

- Keeps one glossary for every language.
- Keeps a do-not-translate list for names, tickers and technical terms.
- Loads the glossary into translation tools.
- Reviews translated crypto text against it.
- Gives the right answer for a task most teams get wrong the first time.
- Explains why a rule exists, with examples.
- Keeps mobile, desktop, web and extension consistent.
- Protects users from misleading translated text.

## Benefit points

- The same crypto word means the same thing in every language.
- The same word means the same thing everywhere in the app.
- Clearer security screens.
- Faster translator onboarding.
- Fewer language bugs after release.
- Less rework when adding a language.
- Safer money and security screens.
- Faster entry into new markets.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Apps and websites with users in several countries, fintech, e-commerce, games, government services

Typical users: App developers, localisation managers, translators, designers, product and compliance teams.

## Say to Claude

- “Should 'gas fee' be translated in Hindi?”
- “Build a crypto glossary for my app in Hindi and Spanish.”
- “Should 'gas fee' be translated?”
- “Check this translated screen against the glossary.”

## What you get

- Correct code, strings or config for the task.
- A checklist of tests.
- A list of risks and what needs human review.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Guidance, not legal advice. Legal and regulatory text needs a qualified reviewer.
- Rules for stores and laws change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-string-authoring.svg" width="20" alt=""> [**Source String Authoring**](../../../bvt-i18n-playbooks/skills/bvt-string-authoring) (`bvt-string-authoring`): Writes source strings that survive translation, covering context descriptions, length limits, avoiding concatenation and embedded markup, and the…
- <img src="../../../../docs/icons/bvt-ai-translation-qa.svg" width="20" alt=""> [**AI Translation &amp; QA**](../../../bvt-i18n-playbooks/skills/bvt-ai-translation-qa) (`bvt-ai-translation-qa`): Uses large language models to translate app strings and reviews the output for quality, glossary adherence and safety before shipping.
- <img src="../../../../docs/icons/bvt-seed-phrase-i18n.svg" width="20" alt=""> [**Seed Phrase Localization**](../../../bvt-i18n-playbooks/skills/bvt-seed-phrase-i18n) (`bvt-seed-phrase-i18n`): Governs language handling for BIP-39 seed phrases in crypto wallets.

## Tips and common mistakes

- Decide terms once, early, and reuse them.
- Fix source strings first; bad source text makes bad translations in every language.
- Test with a fake long language before real translation.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Who decides the term?** You do; the skill proposes options used in each language community.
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

In the Claude apps (web, desktop, phone): download [`bvt-crypto-terminology.zip`](../../../../dist/bvt-crypto-terminology.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
