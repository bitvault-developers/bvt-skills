<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-multi-language.svg" width="96" align="right" alt="BVT Multi Language Skill symbol">

# BVT Multi Language Skill

`bvt-multi-language` · part of [BVT Multi Language](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Adds a language switcher and full multilingual system to any website, web app, mobile or desktop app, WordPress, Flutter or FlutterFlow project, translates it into as many languages as possible and checks quality before release.

## What it is

Adds a language switcher and a full multi-language system to any website, web app, mobile app, desktop app, WordPress, Flutter or FlutterFlow project, then translates it and checks quality.

In the skill's own words: BVT Multi Language Skill. Adds a language switcher and full multilingual system to any website, web app, mobile or desktop app, WordPress, Flutter or FlutterFlow project, translates it into as many languages as possible and checks quality before release. Use when building any digital product, or when languages, translation, multilingual, i18n, localization, locale, RTL or a language switcher come up.

It is one of 4 skills in the [BVT Multi Language](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

An app in one language reaches only part of its market. Doing translation by hand means finding every piece of text in the code, building a switcher, handling right-to-left screens and checking hundreds of strings per language.

## What it does

- **Workflow checklist:** Copy this list into your task list and tick it off.
- **Decision rules:** Saved strings first. No hard-coded UI text, ever. Even a one-language MVP gets locale files and a switcher-ready structure.
- **Key file rules:** Keys describe place and purpose: checkout.payButton.label, errors.network.offline. Not the English sentence (except gettext/PO projects).
- **Language registry:** Keep one languages.json that every part of the app reads (switcher, SEO, fonts, tiers).
- **Language switcher rules:** Native names (endonyms): "Deutsch", "العربية", "日本語", with the English name small next to them for search.
- **RTL, scripts, fonts, formatting:** RTL (Arabic, Hebrew, Persian, Urdu, Pashto, Sindhi, Uyghur, Yiddish, Dhivehi, Kurdish Sorani): set dir="rtl"; use CSS logical properties (margin-inline-start, padding-inline-end, inset-inline-start, text-align: start);

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

- Every product built with this skill ships with a language switcher and is ready for hundreds of languages, even if it launches in one.
- Files in this skill:
- `references/platform-recipes.md`: setup code for each platform (web, React, Next.js, Vue, Svelte, Angular, Flutter, FlutterFlow, React Native, Android, iOS, Electron, Tauri, WordPress, backend) and a ready language switcher component.
- `references/translating.md`: translation engines, language coverage, the batch script, Claude translation rules, live translation of user content, cost and legal rules.
- `references/quality-checks.md`: release gate, QA script, review workflow, legal checklist.
- `scripts/mt_translate.py`: batch machine translation (diff-only, cached, placeholder-safe, never overwrites reviewed strings).
- `scripts/check_locales.py`: validates locale files (keys, placeholders, ICU, plural forms per language) and builds a pseudo-locale for layout tests.
- `scripts/convert_locale_format.py`: converts JSON, Flutter ARB, gettext PO/POT (WordPress), Android `strings.xml` and iOS `.xcstrings` into each other.
- …and 6 more points in this part of `SKILL.md`.

**The idea in simple words**

- There are two layers:
- **Saved strings (always).** Every visible text lives in a language file (`en.json`, `hi.json`, ...), never inside the code. The app shows the file for the chosen language. Fast, offline, searchable by Google, cheap.
- **Live translation (only when needed).** Text that changes all the time (chat, reviews, comments) or languages you did not prepare are translated on the fly through a translation service, with a cache.
- Default = **hybrid**: layer 1 for all UI and public pages, layer 2 for user content plus an optional "Translate this page (beta)" fallback.
- No translation service covers 500 languages. The biggest cover a few hundred, and quality drops for rare languages, so every language gets an honest **quality tier** (see Translating below).
- Never use the old free Google Website Translator embed (`translate_a/element.js`, `google.translate.TranslateElement`). Google ended support for it. Replace it if you find it.

**Workflow checklist**

- Copy this list into your task list and tick it off:
- Detect the platform (table below) and open its recipe in `references/platform-recipes.md`.
- Pick languages. If the user names none, ship the base language plus the languages they mention; if they ask for "all" or "maximum", follow the coverage strategy below. Build the registry with `node scripts/make_registry.mjs`.
- Externalize every visible string into key files (rules below). On an existing project, start with `python scripts/find_hardcoded.py `.
- Wire the platform library from the recipe.
- Add the language switcher (rules below, component in the recipes file).
- Make layout work for RTL and non-Latin scripts; format numbers and dates with Intl.
- Public websites: per-language URLs, hreflang and sitemaps (`scripts/seo_hreflang.py`).
- …and 2 more points in this part of `SKILL.md`.

**Decision rules**

- **Saved strings first.** No hard-coded UI text, ever. Even a one-language MVP gets locale files and a switcher-ready structure.
- **Library by platform:** Next.js → next-intl. Other React and React Native → i18next. Vue/Nuxt → vue-i18n / @nuxtjs/i18n. Svelte → Paraglide JS. Angular → Transloco (live switching). Flutter → gen-l10n + ARB. FlutterFlow → built-in Languages. Android → string resources + per-app language. iOS → String Catalogs. Electron/Tauri → i18next. WordPress → see recipe.
- **Fallback chain for every lookup:** regional → base language → closest related language → default. Example: `pt-PT → pt → en`, `gsw → de → en`. Never show blank text or raw keys.
- **Public pages are server-rendered per language** with their own URL (`/fr/...`). Client-only translation is invisible to Google and AI search.
- **Live translation only for user content or unshipped languages**, always through your backend with a cache or on-device APIs. Never put a translation API key in client code.
- **Detect, suggest, never force.** No automatic redirects based on IP.
- **Currency follows the user's account or region, never the UI language.**
- **Ask before spending:** print the translation cost estimate and get a yes before any paid run beyond the free tier.

**Platform detection**

- **next.config.*` + `app/:** Next.js · Next.js App Router
- **package.json with react, no Next:** React SPA · React
- **app.json / expo or react-native in package.json:** React Native / Expo · React Native / Expo
- **nuxt.config.*` / `vue:** Vue / Nuxt · Vue, Svelte, Angular
- **svelte.config.:** SvelteKit · Vue, Svelte, Angular
- **angular.json:** Angular · Vue, Svelte, Angular
- **pubspec.yaml:** Flutter · Flutter
- **FlutterFlow project / user says FlutterFlow:** FlutterFlow · FlutterFlow
- …and 5 more points in this part of `SKILL.md`.

**Key file rules**

- **Keys** describe place and purpose: `checkout.payButton.label`, `errors.network.offline`. Not the English sentence (except gettext/PO projects).
- **Whole sentences only.** Never glue fragments (`"You have " + n + " coins"`). Use placeholders: `"You have {count} coins"`.
- **Plurals:** use the library's plural system (ICU `{count, plural, one {# coin} other {# coins}}` or i18next `_one`/`_other` keys). Languages need different forms: Arabic has 6, Chinese 1. `new Intl.PluralRules('ar').resolvedOptions().pluralCategories` lists them.
- **Context for translators:** add a description per key where the meaning is unclear (ARB `@key.description`, a `_context` comment file, or TMS notes). "Save" (button) and "Save" (discount) are different words in many languages.
- **Language tags:** BCP 47 (`pt-BR`, `zh-Hans`, `zh-Hant`, `sr-Latn`, `es-419`). Flutter/Android file names use `_` or `b+` forms; map them, don't invent tags.
- **Lazy-load:** ship only the active language file. 200 languages must not bloat the bundle.
- **Do not translate:** brand names, code, URLs, placeholders. Keep a glossary (see `references/translating.md`).
- **Translations are untrusted text.** Machine output, translators and TMS imports can contain HTML or script. Render strings as text (`textContent`, React children, Flutter `Text`); never put a translation into `innerHTML`, `dangerouslySetInnerHTML` or `v-html` unless it passes an allow-list sanitizer (for example DOMPurify with only `b`, `i`, `a`). Prefer rich-text APIs (`` in react-i18next, `t.rich` in next-intl)…
- …and 2 more points in this part of `SKILL.md`.

**Language registry**

- Keep one `languages.json` that every part of the app reads (switcher, SEO, fonts, tiers):
- Generate it with `node scripts/make_registry.mjs en,hi,ar,fr --tiers en=A,fr=B --fallback mr=hi --out languages.json`. It uses Intl plus the endonym table below and flags names a human should check. Store the native names in the registry. Don't rely on `Intl.DisplayNames` for native names at runtime: Chrome ships trimmed locale data, and in testing (Nov 2026) it returned the English name or the bare code for about…
- Native names Chrome was missing, ready to paste into the registry:
- The language names inside sentences ("Marathi isn't translated yet") also come from `Intl.DisplayNames` in the UI language. Write those message templates so any name fits (for example Korean `{fallback}(으)로`, Indonesian `bahasa {fallback}`, Arabic `باللغة {fallback}`).

**Language switcher rules**

- **Native names (endonyms):** "Deutsch", "العربية", "日本語", with the English name small next to them for search.
- **No flags.** Flags are countries, not languages.
- **Search box when there are more than 10 languages**, matching native name, English name and code, ignoring accents and case ("espanol" finds "español": compare `s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()`). Put "Suggested" (detected) languages on top; sort the rest with `Intl.Collator`, not plain `<`.
- **Placement:** header top-right (top-left in RTL), again in the footer, and in Settings in apps. Show a globe/language icon **plus** the current language name.
- **On change:** update `` and `dir` (or the platform equivalent), save the choice (localStorage/cookie + user profile when logged in), keep the user on the same page.
- **Order of signals:** the URL decides what a page shows; the saved choice decides where `/` sends a visitor; then device languages; then the default. IP location is a weak hint only.
- **Quality badge:** show "beta" next to machine-only (Tier D) languages.
- **Accessibility:** each option has its own `lang` attribute; keyboard reachable; the switcher's own labels come from translation keys too.
- …and 1 more points in this part of `SKILL.md`.

**RTL, scripts, fonts, formatting**

- **RTL** (Arabic, Hebrew, Persian, Urdu, Pashto, Sindhi, Uyghur, Yiddish, Dhivehi, Kurdish Sorani): set `dir="rtl"`; use CSS logical properties (`margin-inline-start`, `padding-inline-end`, `inset-inline-start`, `text-align: start`); mirror directional icons (arrows, back), not logos, media controls or checkmarks; wrap user names and numbers in `` or `unicode-bidi: isolate`.
- **Complex scripts** (Devanagari, Bengali, Tamil, Thai, Khmer, Myanmar, Ethiopic): rely on the platform text engine; never split strings by character. Thai, Khmer and Lao have no spaces, so use `Intl.Segmenter`/ICU for line breaks. CJK needs taller line height.
- **Fonts:** Noto families as fallback stack; load per script with `unicode-range` so Latin users don't download CJK fonts.
- **Text grows 30–40%** (more for short labels): no fixed-width buttons, allow wrapping, test with the pseudo-locale.
- **Formatting:** never hand-format. Use `Intl.NumberFormat`, `DateTimeFormat`, `RelativeTimeFormat`, `PluralRules`, `ListFormat`, `DisplayNames` (or Flutter `intl`, Android/iOS formatters). Currency comes from the user's account/region, not the UI language. Support other calendars if the market needs them.
- **Normalize** text to NFC before comparing, hashing or caching.
- **Sorting and search:** sort lists with `new Intl.Collator(lang).compare` (Swedish "ä" sorts after "z", Spanish "ñ" after "n"); search case- and accent-insensitively.
- **Time zones:** store times in UTC; show them with `Intl.DateTimeFormat(lang, { timeZone: userTimeZone })`. Language is not location.
- …and 2 more points in this part of `SKILL.md`.

**SEO for public websites**

- One URL per language, preferably subdirectories: `example.com/fr/`. Query params work but are weaker; cookie-only switching is invisible to crawlers.
- Every page lists all its language versions plus `x-default` with ``, and every version links back (reciprocal).
- Translate slugs, titles, meta descriptions and Open Graph tags; put all language URLs in the sitemap (`xhtml:link` alternates).
- Server-render translated HTML; client-only translations are mostly not indexed by search engines or AI crawlers.
- Machine translation is allowed when useful, but mass-producing low-value unreviewed pages risks Google's scaled-content policy. Review the top languages.
- Showing raw Google Translate output on indexable pages requires machine-translation markup and "powered by Google Translate" attribution.

The skill's own file continues with more detail.

</details>

## Files that come with it

Reference guides and scripts in the skill's folder. Claude reads or runs them only when the task needs them.

- [`references/platform-recipes.md`](references/platform-recipes.md): Platform recipes
- [`references/quality-checks.md`](references/quality-checks.md): Checking translation quality
- [`references/translating.md`](references/translating.md): Translating
- [`scripts/check_locales.py`](scripts/check_locales.py): Locale QA: validate translations against the base file, or build a pseudo-locale.
- [`scripts/convert_locale_format.py`](scripts/convert_locale_format.py): Convert locale files between formats, so one translation pipeline serves every platform.
- [`scripts/find_hardcoded.py`](scripts/find_hardcoded.py): Find user-facing text that is still hard-coded instead of coming from a language file.
- [`scripts/make_registry.mjs`](scripts/make_registry.mjs): Builds languages.json: one entry per language with native name, English name, script, direction,
- [`scripts/mt_translate.py`](scripts/mt_translate.py): Batch machine-translate a base locale file (JSON or Flutter ARB) into many languages.
- [`scripts/screenshot_langs.py`](scripts/screenshot_langs.py): Open the app in every language, take screenshots and catch translation bugs a person would miss.
- [`scripts/seo_hreflang.py`](scripts/seo_hreflang.py): hreflang tags and a multilingual sitemap for a public website, and a checker for a built site.
- Other folders: `assets/`

## How it works

1. Claude finds your framework and existing text.
2. It moves hard-coded text into language files.
3. It adds the switcher, detection and right-to-left support.
4. It translates the files with the engine you choose, after showing the cost.
5. It checks every language for missing, broken or too-long text.
6. You review and release.

## Use points

- Add Hindi and Arabic to a site
- Add a language menu
- Make right-to-left layouts work
- Translate all app text
- A small job like one new language file
- When to use it, from the skill: Use when building any digital product, or when languages, translation, multilingual, i18n, localization, locale, RTL or a language switcher come up.

## Help points

- Runs build, translate and check as one job.
- Picks the right method for your framework.
- Handles right-to-left languages and local number formats.
- Keeps a cache so only new text is translated.
- Opens your product to users who do not read English.
- Removes the slow manual work of pulling text out of code.
- Stops broken translations reaching users.
- Keeps translation costs visible.

## Benefit points

- Opens new markets without hiring a translation team for the first version.
- Many languages from one request.
- Predictable cost.
- A system the team can maintain.
- Fewer broken screens.
- Bigger audience.
- Lower translation cost.
- Fewer language bugs.
- A system that grows with the app.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Any business with users in more than one country; e-commerce, apps, government and education sites

Typical users: App and website teams, agencies, WordPress and Flutter builders, startups going global.

## Say to Claude

- “Add a language switcher with Hindi, Spanish and Arabic to this site.”
- “Add a language switcher and translate my app into 20 languages.”
- “Make my WordPress site multilingual.”
- “Add Hindi and Arabic to my React app.”
- “Translate only the new strings and run the check.”

## What you get

- Language files for every language.
- Switcher and language-detection code.
- A quality report.
- Scripts you can run again.

## What you need

- Tools it may use: Expo, Node, Playwright, Python.
- Optional keys, read from environment variables, never pasted in chat: ANTHROPIC_API_KEY.

## Rules and limits

- scripts/mttranslate.py: batch machine translation (diff-only, cached, placeholder-safe, never overwrites reviewed strings).
- Saved strings (always). Every visible text lives in a language file (en.json, hi.json, ...), never inside the code. The app shows the file for the chosen language. Fast, offline, searchable by Google, cheap.
- Live translation (only when needed). Text that changes all the time (chat, reviews, comments) or languages you did not prepare are translated on the fly through a translation service, with a cache.
- Never use the old free Google Website Translator embed (translatea/element.js, google.translate.TranslateElement). Google ended support for it. Replace it if you find it.
- Machine translation needs a human check for legal, medical and security text.
- Paid engines cost money; the skill always asks first.

## Works well with

- <img src="../../../../docs/icons/bvt-i18n-architecture.svg" width="20" alt=""> [**i18n Architecture**](../../../bvt-i18n-playbooks/skills/bvt-i18n-architecture) (`bvt-i18n-architecture`): Sets up and maintains the internationalization architecture for crypto apps across mobile, desktop, web and extension, covering library choice…
- <img src="../../../../docs/icons/bvt-rtl-layout.svg" width="20" alt=""> [**RTL Layout**](../../../bvt-i18n-playbooks/skills/bvt-rtl-layout) (`bvt-rtl-layout`): Implements right to left layout for Arabic, Hebrew, Farsi and Urdu across mobile, desktop, web and extension shells, covering layout mirroring, icon…
- <img src="../../../../docs/icons/bvt-eye-and-hands.svg" width="20" alt=""> [**BVT EYE &amp; HANDS**](../../../bvt-eye-and-hands) (`bvt-eye-and-hands`): BVT EYE &amp; HANDS: see and operate a browser.

## Tips and common mistakes

- Start with your top markets, then add more.
- Translate a small set of languages first and test the layout.
- Keep product names and crypto terms on a do-not-translate list.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Which frameworks?** React, Next.js, Vue, Svelte, Angular, Flutter, FlutterFlow, React Native, Android, iOS, Electron, Tauri and WordPress.
- **Do I need an API key?** Only for paid engines. Free engines and Claude itself work without one.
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

In the Claude apps (web, desktop, phone): download [`bvt-multi-language.zip`](../../../../dist/bvt-multi-language.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
