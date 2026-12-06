<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-seed-phrase-i18n.svg" width="96" align="right" alt="Seed Phrase Localization symbol">

# Seed Phrase Localization

`bvt-seed-phrase-i18n` · part of [BVT i18n Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Governs language handling for BIP-39 seed phrases in crypto wallets.

## What it is

Rules for recovery-phrase language in wallets, and why the phrase normally stays in English.

In the skill's own words: Governs language handling for BIP-39 seed phrases in crypto wallets. Use when implementing wallet creation, mnemonic generation, seed import or recovery in a localized app, or when anyone proposes offering the recovery phrase in a language other than English.

It is one of 15 skills in the [BVT i18n Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

A wallet's recovery phrase is a list of words from a fixed standard list. Showing it in another language can make a wallet impossible to restore in other apps.

## What it does

- **Generate English wordlist mnemonics only. Always.:** BIP-39 defines wordlists in ten languages (English, Japanese, Korean, Chinese Simplified, Chinese Traditional, Spanish, French, Italian, Czech, Portuguese), and the specification strongly discourages using any of them...
- **Why this is a fund-loss issue, not a preference:** A mnemonic is tied to the wordlist that generated it — the same words map to different indices in different languages.
- **What to do instead:** Localize the instructions, never the words.
- **Import:** Validate against the English wordlist only.
- **Rendering in RTL locales:** The word list is LTR content inside a possibly-RTL layout. Wrap it in bidi isolation and force direction: ltr on the container, or the numbering and word order display scrambled (see bvt-rtl-layout).
- **Also do not localize:** Derivation paths, keystore JSON field names, or any error string that a user might paste into another wallet for diagnosis.
- **If someone asks for localized wordlists:** The answer is no, and the reason is interoperability, not effort. Record the request and move on.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Generate English wordlist mnemonics only. Always.**

- BIP-39 defines wordlists in ten languages (English, Japanese, Korean, Chinese Simplified, Chinese Traditional, Spanish, French, Italian, Czech, Portuguese), and the specification **strongly discourages using any of them except English**, because the vast majority of BIP-39 wallets support English only.

**Why this is a fund-loss issue, not a preference**

- A mnemonic is tied to the wordlist that generated it — the same words map to different indices in different languages. A phrase generated from the Spanish wordlist **cannot be recovered in a wallet that only knows English**, and the user will not discover this until they try to restore, possibly years later, possibly after losing the device.
- Worse: multi-language implementations that accept mixed input can silently derive a **different wallet** from a phrase containing one substituted word, with no error. The funds are not lost — they are in a wallet nobody knows the address of.

**What to do instead**

- **Localize the instructions, never the words.**
- All surrounding copy — "Write these 12 words down", "Never share them", the verification prompts, error messages — is fully translated.
- The 12 words themselves render in English, in Latin script, in every locale including Hindi, Arabic and Japanese.
- Add a locale-appropriate explanation of *why* the words are English: they are a technical standard, not English text, and they must be recorded exactly as shown.

**Import**

- Validate against the **English wordlist only**.
- If a submitted word matches a non-English BIP-39 wordlist, do not "helpfully" accept it. Show a specific message: this phrase was created in another language and this app supports English recovery phrases only. Do not attempt a conversion.
- Normalise input (trim, collapse whitespace, lowercase, NFKD) before validation, but never transliterate.

**Rendering in RTL locales**

- The word list is LTR content inside a possibly-RTL layout. Wrap it in bidi isolation and force `direction: ltr` on the container, or the numbering and word order display scrambled (see `bvt-rtl-layout`). A seed phrase shown in the wrong order is a support catastrophe.

**Also do not localize**

- Derivation paths, keystore JSON field names, or any error string that a user might paste into another wallet for diagnosis.

**If someone asks for localized wordlists**

- The answer is no, and the reason is interoperability, not effort. Record the request and move on.

</details>

## How it works

1. You ask about a language task or share the code.
2. Claude loads the matching playbook.
3. It applies the playbook's rules to your case.
4. It writes or fixes the code, strings or config.
5. It lists the checks to run.
6. It says where a human reviewer is needed.

## Use points

- Localise wallet creation and recovery screens
- Answer "can the phrase be in Hindi?"
- When to use it, from the skill: Use when implementing wallet creation, mnemonic generation, seed import or recovery in a localized app, or when anyone proposes offering the recovery phrase in a language other than English.

## Help points

- Explains the BIP-39 word list standard.
- Sets the rule for which language the phrase uses.
- Translates the instructions around the phrase safely.
- Covers import and recovery screens.
- Gives the right answer for a task most teams get wrong the first time.
- Explains why a rule exists, with examples.
- Keeps mobile, desktop, web and extension consistent.
- Protects users from misleading translated text.

## Benefit points

- Users in any language can still recover funds with any wallet.
- Wallets that restore everywhere.
- Clear instructions in the user's language.
- No lost funds from a language choice.
- Fewer language bugs after release.
- Less rework when adding a language.
- Safer money and security screens.
- Faster entry into new markets.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Apps and websites with users in several countries, fintech, e-commerce, games, government services

Typical users: App developers, localisation managers, translators, designers, product and compliance teams.

## Say to Claude

- “Localise the seed phrase screens safely.”
- “Should I offer the recovery phrase in Hindi?”
- “Translate my backup screen without touching the phrase.”
- “Handle seed import in a localized app.”

## What you get

- Correct code, strings or config for the task.
- A checklist of tests.
- A list of risks and what needs human review.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- A mnemonic is tied to the wordlist that generated it — the same words map to different indices in different languages.
- Localize the instructions, never the words.
- All surrounding copy — "Write these 12 words down", "Never share them", the verification prompts, error messages — is fully translated.
- Validate against the English wordlist only.
- Guidance, not legal advice. Legal and regulatory text needs a qualified reviewer.
- Rules for stores and laws change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-seed-phrase-ux.svg" width="20" alt=""> [**Seed Phrase UX &amp; Screen Protection**](../../../bvt-app-playbooks/skills/bvt-seed-phrase-ux) (`bvt-seed-phrase-ux`): Builds seed phrase creation, backup, verification and recovery screens for crypto wallets with correct screen-capture protection and clipboard…
- <img src="../../../../docs/icons/bvt-crypto-terminology.svg" width="20" alt=""> [**Crypto Terminology &amp; Glossary**](../../../bvt-i18n-playbooks/skills/bvt-crypto-terminology) (`bvt-crypto-terminology`): Maintains your translation glossary and do not translate list for crypto terminology across all supported languages.
- <img src="../../../../docs/icons/bvt-rn-crypto-primitives.svg" width="20" alt=""> [**Crypto Primitives (React Native / shared core)**](../../../bvt-app-playbooks/skills/bvt-rn-crypto-primitives) (`bvt-rn-crypto-primitives`): Generates and reviews cryptographic key code for React Native and shared-core crypto apps, covering secp256k1 signing, BIP-39 mnemonics, BIP-32 and…

## Tips and common mistakes

- Translate the guidance, not the words of the phrase.
- Fix source strings first; bad source text makes bad translations in every language.
- Test with a fake long language before real translation.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Why keep the phrase in English?** It is the most widely supported list, so the wallet can be restored in other apps.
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

In the Claude apps (web, desktop, phone): download [`bvt-seed-phrase-i18n.zip`](../../../../dist/bvt-seed-phrase-i18n.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
