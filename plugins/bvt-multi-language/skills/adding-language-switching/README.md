<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/adding-language-switching.svg" width="96" align="right" alt="Adding language switching symbol">

# Adding language switching

`adding-language-switching` · part of [BVT Multi Language](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Adds a full multilingual system and language switcher to any website, web app, mobile app, desktop app, WordPress, Flutter or FlutterFlow project.

## What it is

The first part of the language pack: it builds the language system itself (files, switcher, detection, right-to-left support) inside your project.

In the skill's own words: Adds a full multilingual system and language switcher to any website, web app, mobile app, desktop app, WordPress, Flutter or FlutterFlow project. Use when building any digital product, or when languages, translation, multilingual, i18n, localization, locale, RTL or a language switcher come up.

It is one of 4 skills in the [BVT Multi Language](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Before any translation, the app needs a language system: text in files instead of code, a way to detect and remember the user's language, and a switcher. Built wrongly, it must be rebuilt later.

## What it does

- **Workflow checklist:** Copy this list into your task list and tick it off.
- **Decision rules:** Saved strings first. No hard-coded UI text, ever. Even a one-language MVP gets locale files and a switcher-ready structure.
- **Key file rules:** Keys describe place and purpose: checkout.payButton.label, errors.network.offline. Not the English sentence (except gettext/PO projects).
- **Language registry:** Keep one languages.json that every part of the app reads (switcher, SEO, fonts, tiers).
- **Plain HTML/JS (no build step):** Files: /locales/en.json, /locales/hi.json ... Mark elements with data-i18n="nav.home".

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

- Every product built with this skill ships with a language switcher and is ready for hundreds of languages, even if it launches in one.
- Related skills in this pack:
- `translating-app-languages`: fills the locale files with translations (machine, Claude, or human) and adds live translation for user content.
- `checking-translation-quality`: release gate, QA script, review, legal checks.

**The idea in simple words**

- There are two layers:
- **Saved strings (always).** Every visible text lives in a language file (`en.json`, `hi.json`, ...), never inside the code. The app shows the file for the chosen language. Fast, offline, searchable by Google, cheap.
- **Live translation (only when needed).** Text that changes all the time (chat, reviews, comments) or languages you did not prepare are translated on the fly through a translation service, with a cache.
- Default = **hybrid**: layer 1 for all UI and public pages, layer 2 for user content plus an optional "Translate this page (beta)" fallback.
- Never use the old free Google Website Translator embed (`translate_a/element.js`, `google.translate.TranslateElement`). Google ended support for it. Replace it if you find it.

**Workflow checklist**

- Copy this list into your task list and tick it off:
- Detect the platform (table below) and open its recipe.
- Pick languages. If the user names none, ship the base language plus the languages they mention; if they ask for "all" or "maximum", follow the coverage strategy in `translating-app-languages`.
- Externalize every visible string into key files (rules below).
- Wire the platform library from the recipe.
- Add the language switcher (rules + component below).
- Make layout work for RTL and non-Latin scripts; format numbers/dates with Intl.
- Public websites: set up per-language URLs, hreflang and sitemaps.
- …and 2 more points in this part of `SKILL.md`.

**Decision rules**

- **Saved strings first.** No hard-coded UI text, ever. Even a one-language MVP gets locale files and a switcher-ready structure.
- **Library by platform:** Next.js → next-intl. Other React and React Native → i18next. Vue/Nuxt → vue-i18n / @nuxtjs/i18n. Svelte → Paraglide JS. Angular → Transloco (live switching). Flutter → gen-l10n + ARB. FlutterFlow → built-in Languages. Android → string resources + per-app language. iOS → String Catalogs. Electron/Tauri → i18next. WordPress → see recipe.
- **Fallback chain for every lookup:** regional → base language → closest related language → default. Example: `pt-PT → pt → en`, `gsw → de → en`. Never show blank text or raw keys.
- **Public pages are server-rendered per language** with their own URL (`/fr/...`). Client-only translation is invisible to Google and AI search.
- **Live translation only for user content or unshipped languages**, always through your backend with a cache or on-device APIs. Never put a translation API key in client code.
- **Detect, suggest, never force.** No automatic redirects based on IP.

**Platform detection**

- **next.config.*` + `app/:** Next.js · Next.js
- **package.json with react, no Next:** React SPA · React
- **app.json / expo or react-native in package.json:** React Native / Expo · React Native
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
- **Do not translate:** brand names, code, URLs, placeholders. Keep a glossary (see `translating-app-languages`).

**Language registry**

- Keep one `languages.json` that every part of the app reads (switcher, SEO, fonts, tiers):
- Generate the first version with Intl, then store the native names in the registry. Don't rely on `Intl.DisplayNames` for native names at runtime: Chrome ships trimmed locale data, and in testing (Nov 2026) it returned the English name or the bare code for about 40 languages, including Odia, Assamese, Nepali, Sinhala, Burmese, Khmer, Lao, Georgian, Armenian, Basque, Welsh, Irish and Maltese. Node has fuller data, so…
- Native names Chrome was missing, ready to paste into the registry:
- The language names inside sentences ("Marathi isn't translated yet") also come from `Intl.DisplayNames` in the UI language. Write those message templates so any name fits (for example Korean `{fallback}(으)로`, Indonesian `bahasa {fallback}`, Arabic `باللغة {fallback}`).

**Plain HTML/JS (no build step)**

- Files: `/locales/en.json`, `/locales/hi.json` ... Mark elements with `data-i18n="nav.home"`.
- For SEO, pre-render one folder per language (`/fr/index.html`) instead of switching only in the browser.

**React (Vite / SPA): react-i18next**

- `npm i i18next react-i18next i18next-browser-languagedetector i18next-resources-to-backend`
- Use `const { t } = useTranslation(); t('nav.home')`, plurals `t('items', { count })` with `items_one` / `items_other` keys. Change language with `i18n.changeLanguage('hi')`.

**Next.js App Router: next-intl**

- Structure: `messages/en.json`, `src/i18n/routing.ts`, `src/i18n/request.ts`, `app/[locale]/...`, plus `middleware.ts` (named `proxy.ts` on Next.js 16+). Check the installed next-intl version's docs if an API name differs.
- Wrap `next.config` with `createNextIntlPlugin()`.
- In `app/[locale]/layout.tsx`: validate the locale, call `setRequestLocale(locale)`, render ``, wrap children in ``, and export `generateStaticParams` returning every locale.
- Server components: `getTranslations('nav')`; client components: `useTranslations('nav')`.
- Switcher: use next-intl's `Link`/`useRouter` from `createNavigation(routing)` so the URL prefix changes with the language.
- hreflang: return `alternates: { canonical, languages: { en: '/en', hi: '/hi', 'x-default': '/en' } }` from `generateMetadata`.

**React Native / Expo**

- `npx expo install expo-localization @react-native-async-storage/async-storage` + `npm i i18next react-i18next`.
- Initial language: saved choice from AsyncStorage, else `getLocales()[0].languageTag`, matched to supported list.
- Metro cannot do `import(\`./locales/${lng}.json\`)`. Bundle with a static map (`{ en: require('./locales/en.json'), ... }`) or download language files from a CDN and cache them.
- RTL: `I18nManager.allowRTL(true); I18nManager.forceRTL(isRtl)` then reload (`Updates.reloadAsync()`). Use `marginStart`/`paddingEnd`, not left/right.

**Vue, Svelte, Angular**

- **Nuxt:** `@nuxtjs/i18n` with `strategy: 'prefix_except_default'`, `lazy: true`, `langDir: 'locales'`, `locales: [{ code: 'ar', language: 'ar', file: 'ar.json', dir: 'rtl' }]`. `useLocaleHead()` outputs `lang`, `dir` and hreflang.
- **Vue SPA:** `createI18n({ legacy: false, locale, fallbackLocale: 'en', messages })`, load message files on demand.
- **SvelteKit:** Paraglide JS (inlang). Messages in `messages/en.json`, compiled to tree-shaken functions (`m.nav_home()`), supports translated URLs.
- **Angular:** Transloco for live switching (`provideTransloco`, `TranslocoHttpLoader`, `translate` pipe). `@angular/localize` builds one app per language and needs a rebuild per change, so use it only for static per-language deploys.

**Flutter: gen-l10n + ARB**

- `lib/l10n/app_en.arb`:
- Run `flutter gen-l10n` (it prints the import path for `AppLocalizations`). Then:
- Flutter's built-in Material/Cupertino strings cover a fixed list of languages. For any other language, add a fallback so the app doesn't crash:
- Do the same for `CupertinoLocalizations` if Cupertino widgets are used. Keep the chosen locale in a `ValueNotifier` persisted with `shared_preferences`. RTL comes from the locale automatically; use `EdgeInsetsDirectional`, `AlignmentDirectional`, `PositionedDirectional`.

**FlutterFlow**

- Settings &amp; Integrations → Languages: add languages, set the primary language **first**. Changing the primary language later clears existing translations.
- Use the auto-translate ("Translate All", Google Translate) for a first pass, then edit, and mark edited strings as fixed so later runs don't overwrite them.
- Add a switcher with the **Set App Language** action on a dropdown/list (follow the switcher rules below).
- Export translations to CSV for human review, then import back.
- Test regional variants (e.g. `pt_PT`): users have reported blank text instead of fallback. Prefer base languages unless a variant is truly needed.
- User content: Cloud Function calling a translation API with a database cache (see `translating-app-languages`).

**Android native**

- `res/values/strings.xml`, `res/values-hi/strings.xml`, script variants as `res/values-b+sr+Latn/`.
- Compose: `stringResource(R.string.x)`, plurals with `pluralStringResource`.
- Per-app language: `AppCompatDelegate.setApplicationLocales(LocaleListCompat.forLanguageTags("hi"))`. Enable `androidResources { generateLocaleConfig = true }` and add `res/resources.properties` with `unqualifiedResLocale=en-US` so Android settings list your languages.
- Manifest `android:supportsRtl="true"`; use `start`/`end`, never `left`/`right`.

The skill's own file continues with more detail.

</details>

## How it works

1. Claude finds your framework and existing text.
2. It moves hard-coded text into language files.
3. It adds the switcher, detection and right-to-left support.
4. It translates the files with the engine you choose, after showing the cost.
5. It checks every language for missing, broken or too-long text.
6. You review and release.

## Use points

- Set up language files
- Add the switcher button
- Detect the user's language
- Prepare a project so translations can be added later
- When to use it, from the skill: Use when building any digital product, or when languages, translation, multilingual, i18n, localization, locale, RTL or a language switcher come up.

## Help points

- Moves hard-coded text into language files.
- Adds a switcher that remembers the choice.
- Detects the user's language with sensible fallbacks.
- Prepares the layout for right-to-left languages.
- Opens your product to users who do not read English.
- Removes the slow manual work of pulling text out of code.
- Stops broken translations reaching users.
- Keeps translation costs visible.

## Benefit points

- A clean base so adding the tenth language is as easy as the second.
- A solid base for any number of languages.
- No text left behind in code.
- A familiar structure for developers.
- Easy to add a language later.
- Bigger audience.
- Lower translation cost.
- Fewer language bugs.
- A system that grows with the app.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Web and app development

Typical users: App and website teams, agencies, WordPress and Flutter builders, startups going global.

## Say to Claude

- “Set up multi-language support in this React app.”
- “Add a language switcher to my site.”
- “Set up i18n in my Next.js app.”
- “Move all hard-coded text into language files.”
- “Add language detection with English as fallback.”

## What you get

- Language files for every language.
- Switcher and language-detection code.
- A quality report.
- Scripts you can run again.

## What you need

- Tools it may use: Expo, Node, Python, Rust.

## Rules and limits

- Saved strings (always). Every visible text lives in a language file (en.json, hi.json, ...), never inside the code. The app shows the file for the chosen language. Fast, offline, searchable by Google, cheap.
- Live translation (only when needed). Text that changes all the time (chat, reviews, comments) or languages you did not prepare are translated on the fly through a translation service, with a cache.
- Never use the old free Google Website Translator embed (translatea/element.js, google.translate.TranslateElement). Google ended support for it. Replace it if you find it.
- Fallback chain for every lookup: regional → base language → closest related language → default. Example: pt-PT → pt → en, gsw → de → en. Never show blank text or raw keys.
- Machine translation needs a human check for legal, medical and security text.
- Paid engines cost money; the skill always asks first.

## Works well with

- <img src="../../../../docs/icons/translating-app-languages.svg" width="20" alt=""> [**Translating app languages**](../../../bvt-multi-language/skills/translating-app-languages) (`translating-app-languages`): Translates an app's locale files into many languages (Google, Azure, DeepL, LibreTranslate, MADLAD or Claude itself) with caching, glossaries, cost…
- <img src="../../../../docs/icons/bvt-i18n-architecture.svg" width="20" alt=""> [**i18n Architecture**](../../../bvt-i18n-playbooks/skills/bvt-i18n-architecture) (`bvt-i18n-architecture`): Sets up and maintains the internationalization architecture for crypto apps across mobile, desktop, web and extension, covering library choice…
- <img src="../../../../docs/icons/bvt-string-authoring.svg" width="20" alt=""> [**Source String Authoring**](../../../bvt-i18n-playbooks/skills/bvt-string-authoring) (`bvt-string-authoring`): Writes source strings that survive translation, covering context descriptions, length limits, avoiding concatenation and embedded markup, and the…

## Tips and common mistakes

- Do this step even if you start with one extra language.
- Translate a small set of languages first and test the layout.
- Keep product names and crypto terms on a do-not-translate list.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Does it translate?** No. It builds the system; the translating skill fills it.
- **Will it change my design?** It adds a switcher in your existing style.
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

In the Claude apps (web, desktop, phone): download [`adding-language-switching.zip`](../../../../dist/adding-language-switching.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
