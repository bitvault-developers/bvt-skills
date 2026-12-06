<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/translating-app-languages.svg" width="96" align="right" alt="Translating app languages symbol">

# Translating app languages

`translating-app-languages` · part of [BVT Multi Language](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Translates an app's locale files into many languages (Google, Azure, DeepL, LibreTranslate, MADLAD or Claude itself) with caching, glossaries, cost estimates and quality tiers, and adds live translation for user content.

## What it is

The second part: it translates your app's text files into many languages using Google, Azure, DeepL, LibreTranslate, MADLAD or Claude, with caching, word lists and cost estimates.

In the skill's own words: Translates an app's locale files into many languages (Google, Azure, DeepL, LibreTranslate, MADLAD or Claude itself) with caching, glossaries, cost estimates and quality tiers, and adds live translation for user content. Use when adding languages, filling missing translations, or maximizing language coverage.

It is one of 4 skills in the [BVT Multi Language](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Translating hundreds of strings into dozens of languages by hand is slow and costly, and sending everything to a paid engine again after each small change wastes money.

## What it does

- **The idea in simple words:** Translate once, at build time, and save the result in the language files. Only new or changed text gets translated next time, and results are cached, so the second run costs almost nothing.
- **Quality tiers:** Store the tier per language in languages.json (see adding-language-switching).
- **Choosing the engine:** Language counts and prices change often. Always read the live list with --list-languages and check the provider's pricing page before quoting numbers to the user.
- **Maximum coverage strategy:** When the user asks for "all languages" or "500+".
- **The batch script:** Write this script into the project as scripts/mttranslate.py (Python 3.8+, standard library only). It: reads a base file (en.json, nested or flat, or Flutter appen.arb);;
- **Translating with Claude directly:** Use Claude itself (no API key) for: ICU plural/select messages the script skipped, small apps, post-editing machine output, and adding plural forms other languages need.
- **Live translation for user content:** For chat, reviews, comments, listings, support tickets: translate on demand, never at build time.
- **Cost and legal guardrails:** Always print the cost estimate and get a yes before any paid run beyond the free tier. Example: 10,000 strings × 80 chars × 100 languages = 80M chars ≈ $1,600 on Google or ≈ $800 on Azure for the first run;

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

- This skill fills locale files (JSON, ARB, and anything convertible to them) with translations, as cheaply and safely as possible, and adds live translation for content users write. It assumes the strings are already externalized (`adding-language-switching`). Quality checks before release live in `checking-translation-quality`.

**The idea in simple words**

- Translate **once, at build time**, and save the result in the language files. Only new or changed text gets translated next time, and results are cached, so the second run costs almost nothing.
- Every translated string remembers **who made it** (machine or human). Human-reviewed strings are locked and never overwritten.
- No service covers 500 languages. The biggest cover a few hundred (Google Translate is around 250, others far fewer), and quality drops a lot for rare languages. So every language gets an honest **quality tier**.

**Quality tiers**

- **A, Reviewed:** Human checked · MT or Claude draft + native reviewer · none
- **B, Premium MT:** Strong engine + polish · DeepL/Google/Azure + Claude post-edit + glossary · none
- **C, Broad MT:** Raw machine output · Google/Azure/Baidu for any language in their live list · none
- **D, Experimental:** Rare languages, quality unknown · MADLAD-400 self-hosted or Claude · "beta"
- **E, Community:** Not translated yet · Volunteers via Weblate/Tolgee/Crowdin · falls back, "help translate"
- Store the tier per language in `languages.json` (see `adding-language-switching`).

**Choosing the engine**

- Language counts and prices change often. Always read the live list with `--list-languages` and check the provider's pricing page before quoting numbers to the user. Approximate picture as of late 2026:
- **Google Cloud Translation:** ~190 on API page (app shows ~250) · 500K chars/month · ~$20 · Broadest. Raw output shown to users needs "powered by Google Translate" attribution
- **Azure AI Translator:** ~135 · 2M chars/month · ~$10 · Cheapest at volume
- **DeepL API:** ~36 GA, expanding past 100 · Free tier (plans changing) · ~$25 + monthly fee · Best for European languages. Free tier text may be used for training: never send personal data
- **Amazon Translate:** ~75 · 2M/month for 12 months · ~$15 · For AWS stacks
- **LibreTranslate / Argos (self-host):** ~45–50 · Free software (AGPL) · Your server · Data stays with you
- **MADLAD-400 (self-host):** 400+ on paper, only ~200 evaluated · Free (Apache 2.0, commercial OK) · Your GPU · Tier D only
- **Meta NLLB-200:** 200 · — · — · **Non-commercial licence: never use in commercial products**
- …and 6 more points in this part of `SKILL.md`.

**Maximum coverage strategy**

- When the user asks for "all languages" or "500+":
- Run `--list-languages` for the main engine; that list is the Tier C ceiling.
- Translate all of them (diff-only, cached). Print the cost estimate first.
- Upgrade the top 5–20 markets to Tier B/A (post-edit + review).
- Only if the user wants more: add Tier D languages via self-hosted MADLAD-400 or Claude, labeled "beta".
- List remaining languages as Tier E with a "help translate" link to the TMS; they fall back to the closest language (e.g. `gsw → de`, `ast → es`, `oc → fr`).
- A language also needs CLDR data (plurals, dates) and a font that covers its script. Check `new Intl.PluralRules(code)` and Noto coverage before promising it.
- Tell the user plainly which tier each language landed in.

**The batch script**

- Write this script into the project as `scripts/mt_translate.py` (Python 3.8+, standard library only). It:
- reads a base file (`en.json`, nested or flat, or Flutter `app_en.arb`);
- translates only new or changed strings, caching by hash of text + language + engine + glossary;
- protects placeholders (`{name}`, `{{count}}`, `%1$s`, HTML tags) and glossary terms by sending them as `translate="no"` spans;
- skips ICU plural/select messages (list printed) so Claude or a human translates them;
- never overwrites reviewed strings, and treats existing untracked translations as human work;
- removes keys deleted from the base file;
- writes status files in `/_meta/` and prints a cost estimate. Nothing is sent until `--yes`.
- …and 3 more points in this part of `SKILL.md`.

**Translating with Claude directly**

- Use Claude itself (no API key) for: ICU plural/select messages the script skipped, small apps, post-editing machine output, and adding plural forms other languages need.
- Work in chunks of about 100 keys per language; output **valid JSON with exactly the same keys**.
- Keep placeholders, HTML tags and ICU syntax byte-for-byte; translate only the human text inside ICU branches.
- **Plural forms:** produce every category the target language needs (`new Intl.PluralRules('ar').resolvedOptions().pluralCategories` → zero, one, two, few, many, other). For ICU add the missing branches; for i18next add `_zero`, `_two`, `_few`, `_many` keys.
- Follow the glossary and do-not-translate list; match the app's tone (formal/informal "you").
- Short UI labels: stay short; ask for screen context when a word is ambiguous.
- Record these strings as `"status": "machine", "engine": "claude"` in `_meta/.json`.
- For rare languages, say honestly that quality is unverified and mark the language Tier D.
- …and 1 more points in this part of `SKILL.md`.

**Live translation for user content**

- For chat, reviews, comments, listings, support tickets: translate on demand, never at build time.
- Order of preference:
- **On-device** (free, private): Chrome/Edge built-in Translator API on desktop browsers; Google ML Kit on Android/iOS/Flutter (`google_mlkit_translation`); Apple Translation framework on iOS 18+.
- **Your backend + cache**: a small endpoint calls the MT API and stores results in a database/KV keyed by hash.
- **Never** call the MT API from the client with an exposed key.
- Browser on-device (progressive enhancement, check support first):
- Backend endpoint pattern (TypeScript, fetch-style handler; swap the Map for Redis, KV, D1 or a DB table):
- UI rules for live translation: show a "Translated by …" label (required for raw Google output) and a "Show original" toggle; translate when the user taps, or automatically when their language differs and they enabled auto-translate; detect the source language (Chrome Language Detector API on-device, or the MT API's detect).
- …and 1 more points in this part of `SKILL.md`.

**Cost and legal guardrails**

- Always print the cost estimate and get a yes before any paid run beyond the free tier. Example: 10,000 strings × 80 chars × 100 languages = 80M chars ≈ $1,600 on Google or ≈ $800 on Azure for the **first** run; later runs only pay for changes.
- Google: visible "powered by Google Translate" attribution next to raw results; mark indexable raw output as machine-translated; don't use "Google" in product names. Long-term storage of raw Google output under current terms is unclear: human-edited strings saved as your own locale files are the safest position.
- DeepL free tier may use text for training: no personal or confidential data.
- NLLB-200 is non-commercial only. MADLAD-400 (Apache 2.0) and Opus-MT (CC-BY 4.0) allow commercial use; LibreTranslate is AGPL (fine as a separate service).
- User content to a cloud MT service = personal data processing: data processing agreement, privacy notice, EU region where possible.

</details>

## How it works

1. Claude finds your framework and existing text.
2. It moves hard-coded text into language files.
3. It adds the switcher, detection and right-to-left support.
4. It translates the files with the engine you choose, after showing the cost.
5. It checks every language for missing, broken or too-long text.
6. You review and release.

## Use points

- Fill missing translations
- Add 20 languages at once
- Estimate cost before translating
- Translate user content live
- When to use it, from the skill: Use when adding languages, filling missing translations, or maximizing language coverage.

## Help points

- Supports Google, Azure, DeepL, LibreTranslate, MADLAD and Claude itself.
- Shows a cost estimate and waits for your yes.
- Uses a glossary so product and crypto terms stay correct.
- Protects placeholders such as names and numbers.
- Opens your product to users who do not read English.
- Removes the slow manual work of pulling text out of code.
- Stops broken translations reaching users.
- Keeps translation costs visible.

## Benefit points

- Fast, cheap coverage of many languages with consistent wording.
- Wide language coverage quickly.
- Pay only for new text.
- Consistent wording.
- A choice of free and paid quality.
- Bigger audience.
- Lower translation cost.
- Fewer language bugs.
- A system that grows with the app.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Apps, websites, games, online shops

Typical users: App and website teams, agencies, WordPress and Flutter builders, startups going global.

## Say to Claude

- “Translate my locale files into 15 languages and tell me the cost first.”
- “Translate my app into Spanish, Hindi and Arabic.”
- “How much would 40 languages cost?”
- “Fill in the missing translations only.”
- “Translate with a free engine.”

## What you get

- Language files for every language.
- Switcher and language-detection code.
- A quality report.
- Scripts you can run again.

## What you need

- Tools it may use: Python.
- Optional keys, read from environment variables, never pasted in chat: AZURE_TRANSLATOR_KEY, DEEPL_KEY, GOOGLE_TRANSLATE_KEY, LIBRE_KEY, LIBRE_URL.

## Rules and limits

- Translate once, at build time, and save the result in the language files. Only new or changed text gets translated next time, and results are cached, so the second run costs almost nothing.
- Every translated string remembers who made it (machine or human). Human-reviewed strings are locked and never overwritten.
- Private data (user content, KYC, messages): on-device or self-hosted first; cloud only under a data processing agreement.
- Translate all of them (diff-only, cached). Print the cost estimate first.
- Machine translation needs a human check for legal, medical and security text.
- Paid engines cost money; the skill always asks first.

## Works well with

- <img src="../../../../docs/icons/checking-translation-quality.svg" width="20" alt=""> [**Checking translation quality**](../../../bvt-multi-language/skills/checking-translation-quality) (`checking-translation-quality`): Checks a multilingual product before release - missing keys, broken placeholders and ICU syntax, untranslated or overlong strings, hard-coded text…
- <img src="../../../../docs/icons/bvt-crypto-terminology.svg" width="20" alt=""> [**Crypto Terminology &amp; Glossary**](../../../bvt-i18n-playbooks/skills/bvt-crypto-terminology) (`bvt-crypto-terminology`): Maintains your translation glossary and do not translate list for crypto terminology across all supported languages.
- <img src="../../../../docs/icons/bvt-ai-translation-qa.svg" width="20" alt=""> [**AI Translation &amp; QA**](../../../bvt-i18n-playbooks/skills/bvt-ai-translation-qa) (`bvt-ai-translation-qa`): Uses large language models to translate app strings and reviews the output for quality, glossary adherence and safety before shipping.

## Tips and common mistakes

- Add a glossary before the first run.
- Translate a small set of languages first and test the layout.
- Keep product names and crypto terms on a do-not-translate list.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Which engine is best?** It depends on the language; the skill explains the trade-offs.
- **Can it translate user content live?** Yes, it includes a pattern for live translation.
- **How many languages?** As many as the engine supports; the skill lists them and their cost.
- **Can Claude translate without a paid engine?** Yes, Claude itself or free engines can be used.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../../../LICENSE). Any outside tool it uses keeps its own licence.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-multi-language@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`translating-app-languages.zip`](../../../../dist/translating-app-languages.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
