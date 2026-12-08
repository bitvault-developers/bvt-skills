<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/checking-translation-quality.svg" width="96" align="right" alt="Checking translation quality symbol">

# Checking translation quality

`checking-translation-quality` · part of [BVT Multi Language](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Checks a multilingual product before release - missing keys, broken placeholders and ICU syntax, untranslated or overlong strings, hard-coded text, pseudo-locale and RTL layout tests, Claude review and post-editing, human review, and attribution, privacy and language-law checks.

## What it is

The third part: it checks a multi-language product before release for missing text, broken placeholders, text that is too long, hard-coded text and layout problems.

In the skill's own words: Checks a multilingual product before release - missing keys, broken placeholders and ICU syntax, untranslated or overlong strings, hard-coded text, pseudo-locale and RTL layout tests, Claude review and post-editing, human review, and attribution, privacy and language-law checks. Use before shipping translations or when translation quality is questioned.

It is one of 4 skills in the [BVT Multi Language](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

A translated app can ship with missing text, a broken placeholder that shows code to the user, or a button label too long for its button. These are found by users unless checked first.

## What it does

- **The QA script:** Write this into the project as scripts/checklocales.py (Python 3.8+, standard library only).
- **Hard-coded string hunt:** Search for visible text that skipped the translation system, then move each hit into the locale files.
- **Claude review and post-editing:** For each Tier B language (and as first pass for Tier A).
- **Human review and translation management:** Use a translation management system (TMS) once there are more than a handful of languages or any outside reviewers.
- **Layout and script tests:** Take screenshots of key screens (home, signup, checkout/wallet, settings, an error state) in: pseudo-locale (en-XA);;
- **Legal, privacy and accessibility checklist:** Google Translate output shown raw: "powered by Google Translate" attribution visible; indexable pages marked as machine-translated.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

- Run this before every release of a multilingual product, and whenever someone says a translation looks wrong. Setup lives in `adding-language-switching`; translating lives in `translating-app-languages`.

**Release gate**

- All must pass:
- `check_locales.py validate` → 0 errors (missing, empty, placeholder, ICU braces).
- Hard-coded string hunt → nothing user-facing left in code.
- Pseudo-locale build looks right: every string bracketed and accented, nothing clipped.
- RTL check (Arabic or Hebrew) and one complex-script check (Hindi, Thai or Chinese) on key screens.
- Plural forms complete for each language (Arabic needs 6 categories, Polish/Russian 3–4). List what each language needs with: `node -e 'for (const l of process.argv.slice(1)) console.log(l, new Intl.PluralRules(l).resolvedOptions().pluralCategories.join(","))' ar ru ja`
- Claude review done for every Tier B language; native-speaker sign-off for Tier A.
- Public sites: hreflang reciprocal, `x-default` present, codes valid, sitemap lists all languages.
- …and 3 more points in this part of `SKILL.md`.

**The QA script**

- Write this into the project as `scripts/check_locales.py` (Python 3.8+, standard library only).
- `validate` reports per file: ERROR for missing key, empty value, placeholder lost/added, broken ICU braces (exit code 1); warn for text identical to source, text over 2.5× longer than source, and extra keys. It understands i18next plural keys (`_zero`, `_one`, `_two`, `_few`, `_many`, `_other`): a language may skip categories it doesn't use as long as `_other` exists, may add categories the base lacks (Arabic…

**Hard-coded string hunt**

- Search for visible text that skipped the translation system, then move each hit into the locale files:
- **React / Next / React Native:** `rg -n '>[^<>{}]*[A-Za-z]{3,}[^<>{}]*<' --glob '*.{jsx,tsx}'`, plus `placeholder="`, `title="`, `aria-label="`, `alt="` with literal text
- **Vue / Svelte / Angular:** literal text inside templates; attributes as above
- **Flutter:** `rg -n "Text\(\s*['\"]" lib`, `hintText: '`, `labelText: '`, `tooltip: '`
- **Android:** `rg -n 'android:text="[^@]' res`, `Text("` in Compose
- **iOS:** `Text("` with sentences that are not keys; `NSLocalizedString` missing
- **Backend / email:** subject lines, templates, error messages returned to users
- Also check: `toLocaleString()` without a locale, hand-built dates (`d + '/' + m`), string concatenation around variables, and images with text baked in.

**Claude review and post-editing**

- For each Tier B language (and as first pass for Tier A):
- Take a sample: all strings under 4 words (buttons, menu items), all errors/warnings, and 50 random others.
- Score each 1–5 on meaning, terminology (glossary), fluency, length fit, tone (formal/informal consistent).
- Fix everything scoring 3 or less with minimal edits. Keep placeholders, tags and ICU syntax exactly.
- Write fixes back to the locale file; keep `"status": "machine"` unless a human signs off.
- Summarize: average score per language, top problem types, strings needing a native speaker.
- Prompt pattern per chunk:
- Be honest about rare languages: if Claude cannot judge quality reliably, say so and route the language to native-speaker review (Tier D stays "beta").

**Human review and translation management**

- Use a translation management system (TMS) once there are more than a handful of languages or any outside reviewers:
- **Weblate:** Open source, Git-native · Self-host free; free hosting for open-source projects
- **Tolgee:** Open source, in-context editing · Free self-host; small free cloud plan
- **Pontoon:** Open source (Mozilla) · Self-host
- **Crowdin:** SaaS, strong community features · Free plan for open-source projects
- **Lokalise, Phrase, Transifex, POEditor:** SaaS · Trials / limited free plans
- Workflow: push base file → MT pre-fill → reviewers edit in context with screenshots → reviewed strings sync back and get `"status": "reviewed"` in `_meta/.json` so machine runs never overwrite them. Keep a translation memory so repeated strings are reused.

**Layout and script tests**

- Take screenshots of key screens (home, signup, checkout/wallet, settings, an error state) in:
- pseudo-locale (`en-XA`);
- one RTL language: layout mirrored, arrows flipped, logos and media controls not flipped, numbers and names isolated;
- one long-text language (German or Finnish): no clipped buttons, labels wrap;
- one complex script (Hindi, Thai or Khmer) and one CJK language: correct font, no boxes (tofu), line breaks sensible.
- Check numbers, dates, currency and relative times are formatted per locale.

**Legal, privacy and accessibility checklist**

- **Google Translate output shown raw:** "powered by Google Translate" attribution visible; indexable pages marked as machine-translated.
- **Personal data:** never sent to free MT tiers (DeepL free can use text for training); cloud MT covered by a data processing agreement and the privacy notice.
- **Licences:** no NLLB-200 in commercial products; AGPL LibreTranslate only as a separate service.
- **Quebec (Charter of the French Language):** commercial sites serving Quebec need a French version at least as available as the English one.
- **EU Accessibility Act (since June 2025)** for e-commerce sites and apps, via WCAG: 3.1.1 Language of Page and 3.1.2 Language of Parts → correct `lang` everywhere, including switcher options and mixed-language content.
- **Language tier honesty:** machine-only languages labeled "beta"; no claim of "500 languages" unless each is actually shipped and its tier is shown.

</details>

## How it works

1. Claude finds your framework and existing text.
2. It moves hard-coded text into language files.
3. It adds the switcher, detection and right-to-left support.
4. It translates the files with the engine you choose, after showing the cost.
5. It checks every language for missing, broken or too-long text.
6. You review and release.

## Use points

- Pre-release check
- Find untranslated strings
- Test right-to-left screens
- Review machine translations
- Check language-law and privacy points
- When to use it, from the skill: Use before shipping translations or when translation quality is questioned.

## Help points

- Finds missing keys and untranslated strings.
- Checks placeholders and plural syntax.
- Flags text that is too long for its place.
- Tests layout with a fake long language and right-to-left.
- Opens your product to users who do not read English.
- Removes the slow manual work of pulling text out of code.
- Stops broken translations reaching users.
- Keeps translation costs visible.

## Benefit points

- Catches embarrassing language mistakes before customers see them.
- A release without language bugs.
- Proof of quality per language.
- Fewer support tickets.
- A check you can put in CI.
- Bigger audience.
- Lower translation cost.
- Fewer language bugs.
- A system that grows with the app.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Any product shipping in several languages

Typical users: App and website teams, agencies, WordPress and Flutter builders, startups going global.

## Say to Claude

- “Check my translations before release.”
- “Which strings are missing in German?”
- “Find hard-coded text in my code.”
- “Run the pseudo-language layout test.”

## What you get

- Language files for every language.
- Switcher and language-detection code.
- A quality report.
- Scripts you can run again.

## What you need

- Tools it may use: Node, Python.

## Rules and limits

- Write this into the project as scripts/checklocales.py (Python 3.8+, standard library only).
- For each key give: score 1-5, issue (if any), fixed text (only if score &lt;= 3).
- Never change placeholders like {name}, {{count}}, %1$s, HTML tags or ICU syntax.
- Workflow: push base file → MT pre-fill → reviewers edit in context with screenshots → reviewed strings sync back and get "status": "reviewed" in meta/&lt;lang&gt;.json so machine runs never overwrite them.
- Machine translation needs a human check for legal, medical and security text.
- Paid engines cost money; the skill always asks first.

## Works well with

- <img src="../../../../docs/icons/bvt-i18n-testing.svg" width="20" alt=""> [**Localization Testing**](../../../bvt-i18n-playbooks/skills/bvt-i18n-testing) (`bvt-i18n-testing`): Tests app localization including pseudolocalization, per locale screenshots, missing and hardcoded string detection, right to left smoke tests and on…
- <img src="../../../../docs/icons/bvt-text-expansion-layout.svg" width="20" alt=""> [**Text Expansion &amp; Layout**](../../../bvt-i18n-playbooks/skills/bvt-text-expansion-layout) (`bvt-text-expansion-layout`): Designs interfaces that survive text expansion and script height differences across languages.
- <img src="../../../../docs/icons/bvt-eye-and-hands.svg" width="20" alt=""> [**BVT EYE &amp; HANDS**](../../../bvt-eye-and-hands) (`bvt-eye-and-hands`): BVT EYE &amp; HANDS: see and operate a browser.

## Tips and common mistakes

- Run it after every translation run, not only before big releases.
- Translate a small set of languages first and test the layout.
- Keep product names and crypto terms on a do-not-translate list.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Does it need a native speaker?** It catches technical problems; a native speaker should still review important text.
- **Can it fix what it finds?** Yes, it can correct and re-translate with your approval.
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

In the Claude apps (web, desktop, phone): download [`checking-translation-quality.zip`](../../../../dist/checking-translation-quality.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
