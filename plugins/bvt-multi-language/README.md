<!-- bvt-docs:top:start -->
<p align="center"><img src=".claude-plugin/icon.png" width="112" alt="BVT Multi Language symbol"></p>

# BVT Multi Language

<p align="center"><code>bvt-multi-language</code> · version 1.1.0 · 4 skills · MIT licence · by the BitVault Founding Team</p>
<!-- bvt-docs:top:end -->

A Claude skill that makes any website or app multilingual: a language switcher, language files, right-to-left support, SEO for every language, translation into as many languages as possible, and a quality check before release.

## Skills

| Skill | What it does |
|---|---|
| <img src="../../docs/icons/adding-language-switching.svg" width="28" alt=""> [`adding-language-switching`](skills/adding-language-switching) | Adds a full multilingual system and language switcher to any website, web app, mobile app, desktop app, WordPress, Flutter or FlutterFlow project. |
| <img src="../../docs/icons/bvt-multi-language.svg" width="28" alt=""> [`bvt-multi-language`](skills/bvt-multi-language) | BVT Multi Language Skill. |
| <img src="../../docs/icons/checking-translation-quality.svg" width="28" alt=""> [`checking-translation-quality`](skills/checking-translation-quality) | Checks a multilingual product before release - missing keys, broken placeholders and ICU syntax, untranslated or overlong strings, hard-coded text, pseudo-locale and RTL layout tests, Claude review and post-editing, human review, and attribution, privacy and language-law checks. |
| <img src="../../docs/icons/translating-app-languages.svg" width="28" alt=""> [`translating-app-languages`](skills/translating-app-languages) | Translates an app's locale files into many languages (Google, Azure, DeepL, LibreTranslate, MADLAD or Claude itself) with caching, glossaries, cost estimates and quality tiers, and adds live translation for user content. |

`bvt-multi-language` is the main skill. The other three are the same playbook split by job, for when you only need the switcher, only translation, or only the release check.

## Install

```text
/plugin install bvt-multi-language --marketplace bitvault-developers/bvt-skills
```

Or download `bvt-multi-language.zip` from the [`dist`](../../dist) folder and upload it where you add skills in Claude's settings.

## What you get

- **Works on every platform:** plain HTML, React, Next.js, Vue/Nuxt, Svelte, Angular, Flutter, FlutterFlow, React Native/Expo, Android, iOS, Electron, Tauri, WordPress and backends.
- **A proper language switcher:** native language names, search, suggested languages first, no flags, saved choice, correct `lang` and `dir`.
- **Honest quality tiers:** from A (human reviewed) to D (machine only, shown as "beta") and E (community).
- **7 scripts** (Python standard library, plus Node for the registry and Playwright for screenshots):

| Script | What it does |
|---|---|
| `mt_translate.py` | Batch translation with Google, Azure, DeepL, LibreTranslate or Claude. Only new or changed text, cached, placeholders protected, reviewed strings never overwritten, cost estimate first. Claude also writes ICU and the plural forms each language needs. |
| `check_locales.py` | Release gate: missing keys, broken placeholders and ICU, plural forms per language, glossary terms, plus a pseudo-locale for layout tests. |
| `convert_locale_format.py` | Converts JSON, Flutter ARB, gettext PO/POT (WordPress), Android `strings.xml` and iOS `.xcstrings` into each other. |
| `make_registry.mjs` | Builds `languages.json`: native names, script, direction, plural forms, tier and fallback. |
| `find_hardcoded.py` | Finds text still hard-coded in React, Vue, Svelte, Angular, HTML, PHP, Flutter, Android, Kotlin and Swift. |
| `seo_hreflang.py` | Generates hreflang tags and a multilingual sitemap, and checks a built site. |
| `screenshot_langs.py` | Screenshots every language and catches raw keys, unfilled placeholders, wrong `lang`/`dir` and JavaScript errors. |

## Use it

Ask Claude things like:
- "Add a language switcher to this app and make it ready for 100 languages."
- "Translate our app into Hindi, Arabic and Spanish."
- "Check our translations before release."

## Limits

- No translation service covers every language well. Rare languages are labeled "beta" until a native speaker reviews them.
- Paid translation APIs cost money beyond their free tiers. The script always shows the estimate first.

<!-- bvt-docs:more:start -->
## Why it exists

It has three parts that run in order: build the language system, translate the text, and check quality. A fourth skill runs all three as one job. It works with React, Next.js, Vue, Svelte, Angular, Flutter, FlutterFlow, React Native, Android, iOS, Electron, Tauri and WordPress.

It exists because translating an app is more than swapping words. Text must be pulled out of the code, right-to-left languages need mirrored screens, numbers and dates change per country, and one broken placeholder can crash a screen.

## Skill pages

Each skill in the table at the top has its own page with its full description: the problem it solves, what it does, use points, help points, benefit points, example requests, tips, and questions and answers. Tap a skill's name to open it.

## Key benefits

- One request makes an app multilingual.
- Works with many frameworks.
- Supports right-to-left languages.
- Several translation engines, including free ones.
- Shows the cost before any paid run.
- Caches work so nothing is paid for twice.
- Checks for missing and broken text before release.
- Keys stay in environment variables.

## Typical workflows

1. Build the system, translate to five languages first, check, then add the rest.
2. After every new feature, translate only the new text and run the quality check.
3. With BVT EYE &amp; HANDS: screenshot every screen in every language.

## How it works, step by step

1. Claude finds your framework and existing text.
2. It moves hard-coded text into language files.
3. It adds the switcher, detection and right-to-left support.
4. It translates the files with the engine you choose, after showing the cost.
5. It checks every language for missing, broken or too-long text.
6. You review and release.

## Help points

- Opens your product to users who do not read English.
- Removes the slow manual work of pulling text out of code.
- Stops broken translations reaching users.
- Keeps translation costs visible.

## Benefit points

- Bigger audience.
- Lower translation cost.
- Fewer language bugs.
- A system that grows with the app.

These say what the plugin helps with. They are not measured results or promises.

## What you get

- Language files for every language.
- Switcher and language-detection code.
- A quality report.
- Scripts you can run again.

## Who it is for

App and website teams, agencies, WordPress and Flutter builders, startups going global.

## Tips and common mistakes

- Translate a small set of languages first and test the layout.
- Keep product names and crypto terms on a do-not-translate list.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **How many languages?** As many as the engine supports; the skill lists them and their cost.
- **Can Claude translate without a paid engine?** Yes, Claude itself or free engines can be used.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../LICENSE). Any outside tool a skill uses keeps its own licence.

---

Part of [BVT Skills](../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../docs/SKILLS.md).
<!-- bvt-docs:more:end -->
