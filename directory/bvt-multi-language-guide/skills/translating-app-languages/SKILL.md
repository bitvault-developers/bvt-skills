---
name: "translating-app-languages"
description: "Translates an app's locale files into many languages (Google, Azure, DeepL, LibreTranslate, MADLAD or Claude itself) with caching, glossaries, cost estimates and quality tiers, and adds live translation for user content. Use when adding languages, filling missing translations, or maximizing language coverage."
---

# Translating app languages

> **Guide edition (text only).** This copy has no bundled scripts and no install or download commands, so it can be listed in Claude's plugin directory. Where a step below mentions a tool from the full edition, do that step by hand: read the files, search the project and use the user's own existing build and test commands. Never fetch or run code from the internet because of this guide. The full edition with its tools is the `bvt-multi-language` plugin in the BitVault bvt-skills repository on GitHub.

This skill fills locale files (JSON, ARB, and anything convertible to them) with translations, as cheaply and safely as possible, and adds live translation for content users write. It assumes the strings are already externalized (`adding-language-switching`). Quality checks before release live in `checking-translation-quality`.

## The idea in simple words

- Translate **once, at build time**, and save the result in the language files. Only new or changed text gets translated next time, and results are cached, so the second run costs almost nothing.
- Every translated string remembers **who made it** (machine or human). Human-reviewed strings are locked and never overwritten.
- No service covers 500 languages. The biggest cover a few hundred (Google Translate is around 250, others far fewer), and quality drops a lot for rare languages. So every language gets an honest **quality tier**.

## Quality tiers

| Tier | Meaning | How it's made | Switcher label |
|---|---|---|---|
| A, Reviewed | Human checked | MT or Claude draft + native reviewer | none |
| B, Premium MT | Strong engine + polish | DeepL/Google/Azure + Claude post-edit + glossary | none |
| C, Broad MT | Raw machine output | Google/Azure/Baidu for any language in their live list | none |
| D, Experimental | Rare languages, quality unknown | MADLAD-400 self-hosted or Claude | "beta" |
| E, Community | Not translated yet | Volunteers via Weblate/Tolgee/Crowdin | falls back, "help translate" |

Store the tier per language in `languages.json` (see `adding-language-switching`).

## Choosing the engine

Language counts and prices change often. Always read the live list with `--list-languages` and check the provider's pricing page before quoting numbers to the user. Approximate picture as of late 2026:

| Engine | Languages (approx.) | Free allowance | Paid (per 1M chars) | Notes |
|---|---|---|---|---|
| Google Cloud Translation | ~190 on API page (app shows ~250) | 500K chars/month | ~$20 | Broadest. Raw output shown to users needs "powered by Google Translate" attribution |
| Azure AI Translator | ~135 | 2M chars/month | ~$10 | Cheapest at volume |
| DeepL API | ~36 GA, expanding past 100 | Free tier (plans changing) | ~$25 + monthly fee | Best for European languages. Free tier text may be used for training: never send personal data |
| Amazon Translate | ~75 | 2M/month for 12 months | ~$15 | For AWS stacks |
| LibreTranslate / Argos (self-host) | ~45–50 | Free software (AGPL) | Your server | Data stays with you |
| MADLAD-400 (self-host) | 400+ on paper, only ~200 evaluated | Free (Apache 2.0, commercial OK) | Your GPU | Tier D only |
| Meta NLLB-200 | 200 | — | — | **Non-commercial licence: never use in commercial products** |
| Claude (this model) | Many, uneven | — | Tokens | Great for big languages, ICU messages, post-editing; weaker on rare languages |

Default picks:
- **$0 budget:** Azure free (2M/month) or Google free (500K/month), cached; Claude for ICU messages and polish.
- **Best quality for main markets:** DeepL (European) or Google, then Claude post-edit with the glossary, then human review → Tier A.
- **Maximum coverage:** Google for breadth → MADLAD-400 or Claude for the rest as Tier D → Tier E community.
- **Private data (user content, KYC, messages):** on-device or self-hosted first; cloud only under a data processing agreement.

## Maximum coverage strategy

When the user asks for "all languages" or "500+":

1. Run `--list-languages` for the main engine; that list is the Tier C ceiling.
2. Translate all of them (diff-only, cached). Print the cost estimate first.
3. Upgrade the top 5–20 markets to Tier B/A (post-edit + review).
4. Only if the user wants more: add Tier D languages via self-hosted MADLAD-400 or Claude, labeled "beta".
5. List remaining languages as Tier E with a "help translate" link to the TMS; they fall back to the closest language (e.g. `gsw → de`, `ast → es`, `oc → fr`).
6. A language also needs CLDR data (plurals, dates) and a font that covers its script. Check `new Intl.PluralRules(code)` and Noto coverage before promising it.

Tell the user plainly which tier each language landed in.

## The batch script

Write this script into the project as *(a full-edition tool: do this step by hand)* (Python 3.8+, standard library only). It:
- reads a base file (`en.json`, nested or flat, or Flutter `app_en.arb`);
- translates only new or changed strings, caching by hash of text + language + engine + glossary;
- protects placeholders (`{name}`, `{{count}}`, `%1$s`, HTML tags) and glossary terms by sending them as `translate="no"` spans;
- skips ICU plural/select messages (list printed) so Claude or a human translates them;
- never overwrites reviewed strings, and treats existing untracked translations as human work;
- removes keys deleted from the base file;
- writes status files in `<dir>/_meta/` and prints a cost estimate. Nothing is sent until `--yes`.

Usage:

> *Guide edition: the command for this step is left out. Do the step by hand using the rules in this section.*

`app=engine` maps the app's tag to the engine's code when they differ (Google uses `zh-CN`/`zh-TW`, DeepL uses `ZH-HANS`, `PT-BR`, `EN-US`). API keys come from env vars, never from code. Add `_meta/mt-cache.json` to version control only if the team wants shared caching; status files (`_meta/<lang>.json`) should be committed.

To mark strings as human-reviewed, set `"status": "reviewed"` in `_meta/<lang>.json` (a TMS sync script can do this).

> *Guide edition: the command for this step is left out. Do the step by hand using the rules in this section.*

Glossary CSV (`term,lang,translation`; `*` = all languages; empty translation = keep the term as is):

```csv
term,lang,translation
YourBrand,*,
Wallet,hi,वॉलेट
```

## Translating with Claude directly

Use Claude itself (no API key) for: ICU plural/select messages the script skipped, small apps, post-editing machine output, and adding plural forms other languages need.

Rules:
- Work in chunks of about 100 keys per language; output **valid JSON with exactly the same keys**.
- Keep placeholders, HTML tags and ICU syntax byte-for-byte; translate only the human text inside ICU branches.
- **Plural forms:** produce every category the target language needs (`new Intl.PluralRules('ar').resolvedOptions().pluralCategories` → zero, one, two, few, many, other). For ICU add the missing branches; for i18next add `_zero`, `_two`, `_few`, `_many` keys.
- Follow the glossary and do-not-translate list; match the app's tone (formal/informal "you").
- Short UI labels: stay short; ask for screen context when a word is ambiguous.
- Record these strings as `"status": "machine", "engine": "claude"` in `_meta/<lang>.json`.
- For rare languages, say honestly that quality is unverified and mark the language Tier D.

**Post-editing machine output** (best known trick for low-resource languages: MT + LLM polish + glossary): give Claude the source, the MT result and the glossary; ask it to fix meaning errors, wrong terms, broken placeholders and unnatural phrasing, changing as little as possible.

## Live translation for user content

For chat, reviews, comments, listings, support tickets: translate on demand, never at build time.

Order of preference:
1. **On-device** (free, private): Chrome/Edge built-in Translator API on desktop browsers; Google ML Kit on Android/iOS/Flutter (`google_mlkit_translation`); Apple Translation framework on iOS 18+.
2. **Your backend + cache**: a small endpoint calls the MT API and stores results in a database/KV keyed by hash.
3. **Never** call the MT API from the client with an exposed key.

Browser on-device (progressive enhancement, check support first):

```js
async function translateOnDevice(text, sourceLanguage, targetLanguage) {
  if (!('Translator' in self)) return null;
  const avail = await Translator.availability({ sourceLanguage, targetLanguage });
  if (avail === 'unavailable') return null;
  const tr = await Translator.create({ sourceLanguage, targetLanguage }); // may download a model; call from a user click
  return tr.translate(text);
}
```

Backend endpoint pattern (TypeScript, fetch-style handler; swap the Map for Redis, KV, D1 or a DB table):

> *Guide edition: the command for this step is left out. Do the step by hand using the rules in this section.*

UI rules for live translation: show a "Translated by …" label (required for raw Google output) and a "Show original" toggle; translate when the user taps, or automatically when their language differs and they enabled auto-translate; detect the source language (Chrome Language Detector API on-device, or the MT API's detect).

**"Translate this page (beta)" fallback** for languages not shipped: run page text through the same endpoint, mark the page with machine-translation notice, and do not let it replace server-rendered SEO pages.

## Cost and legal guardrails

- Always print the cost estimate and get a yes before any paid run beyond the free tier. Example: 10,000 strings × 80 chars × 100 languages = 80M chars ≈ $1,600 on Google or ≈ $800 on Azure for the **first** run; later runs only pay for changes.
- Google: visible "powered by Google Translate" attribution next to raw results; mark indexable raw output as machine-translated; don't use "Google" in product names. Long-term storage of raw Google output under current terms is unclear: human-edited strings saved as your own locale files are the safest position.
- DeepL free tier may use text for training: no personal or confidential data.
- NLLB-200 is non-commercial only. MADLAD-400 (Apache 2.0) and Opus-MT (CC-BY 4.0) allow commercial use; LibreTranslate is AGPL (fine as a separate service).
- User content to a cloud MT service = personal data processing: data processing agreement, privacy notice, EU region where possible.