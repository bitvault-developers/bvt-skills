<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-rtl-layout.svg" width="96" align="right" alt="RTL Layout symbol">

# RTL Layout

`bvt-rtl-layout` · part of [BVT i18n Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Implements right to left layout for Arabic, Hebrew, Farsi and Urdu across mobile, desktop, web and extension shells, covering layout mirroring, icon flipping, bidirectional text isolation and the restart requirement.

## What it is

Right-to-left layout for Arabic, Hebrew, Farsi and Urdu: mirroring, icon flipping and keeping addresses and amounts readable inside right-to-left text.

In the skill's own words: Implements right to left layout for Arabic, Hebrew, Farsi and Urdu across mobile, desktop, web and extension shells, covering layout mirroring, icon flipping, bidirectional text isolation and the restart requirement. Use when adding an RTL language, fixing a mirrored layout, or rendering an address or amount inside RTL text.

It is one of 15 skills in the [BVT i18n Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Arabic, Hebrew, Farsi and Urdu read right to left. Screens must mirror, some icons must flip, and addresses and amounts inside the text must stay readable.

## What it does

- **Enabling it:** import { I18nManager } from 'react-native';
- **Styles:** Replace every directional property.
- **Icons:** Mirror directional glyphs only: back arrows, next/previous, progress, send/receive arrows, chart direction indicators.
- **Bidirectional text — the crypto-specific hazard:** An address, hash, ticker or amount is LTR content inside RTL text. Without isolation the browser/OS bidi algorithm reorders the surrounding characters and the address renders in a visually different order than it is...
- **Gestures and animation:** Swipe-to-delete, carousels, back-swipe and slide transitions must reverse. Check every translateX animation, chart pan direction, and the order-book side layout (bids/asks swap sides in RTL — decide deliberately whether...
- **Desktop, web, extension:** Web/Tauri: set dir="rtl" on &lt;html&gt; and use CSS logical properties (margin-inline-start, inset-inline-start, text-align: start).
- **Testing:** Every screen gets an RTL screenshot. Layouts that "mostly look fine" in simple views break in nested rows, absolutely positioned badges, and anything with an inline number.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Enabling it**

- **A full app restart is required.** Hot reload will not apply it. Use a restart module and warn the user before switching.
- iOS additionally requires the language to be listed in the app's known localizations; Android requires `android:supportsRTL="true"` on ``. Missing either produces "RTL works on one platform only".
- Set direction **before first render**, in the root layout, alongside i18n init.
- The device locale and the app locale can disagree — an RTL device with the app set to English must force LTR explicitly, or English text renders right-aligned and sliders and toggles run backwards.

**Styles**

- Replace every directional property: `marginLeft/Right → marginStart/End` · `paddingLeft/Right → paddingStart/End` · `left/right → start/end` · `textAlign: 'left' → 'start'`. `flexDirection: 'row'` mirrors automatically once RTL is on. **Absolute positioning does not** — anything positioned absolutely against a flex sibling must be adjusted with `I18nManager.isRTL`.

**Icons**

- Mirror directional glyphs only: back arrows, next/previous, progress, send/receive arrows, chart direction indicators.
- **Do not mirror**: logos, coin icons, clocks, checkmarks, media play buttons, or anything containing Latin text or a numeral.

**Bidirectional text — the crypto-specific hazard**

- An address, hash, ticker or amount is **LTR content inside RTL text**. Without isolation the browser/OS bidi algorithm reorders the surrounding characters and the address renders in a visually different order than it is stored. A user comparing it against a block explorer will see a mismatch — or worse, will not notice one.
- Always isolate LTR runs:
- wrap in the Unicode isolate marks LRI (left-to-right isolate, code point 2066) and PDI (pop directional isolate, code point 2069), for example with your i18n library's isolate helper, or
- render in a container with `direction: 'ltr'` and `writingDirection: 'ltr'` (RN `Text`) / `unicode-bidi: isolate` (web)
- Apply this to: addresses, transaction hashes, seed phrases, derivation paths, chain ids, ticker symbols, and any number rendered next to RTL words. Trailing punctuation next to an isolated run is the classic place it still breaks — test it.

**Gestures and animation**

- Swipe-to-delete, carousels, back-swipe and slide transitions must reverse. Check every `translateX` animation, chart pan direction, and the order-book side layout (bids/asks swap sides in RTL — decide deliberately whether that is correct for traders and document the choice).

**Desktop, web, extension**

- Web/Tauri: set `dir="rtl"` on `` and use CSS logical properties (`margin-inline-start`, `inset-inline-start`, `text-align: start`). No restart needed — which means the web build can switch live while the mobile build cannot. Keep the behaviour difference documented rather than trying to make them identical.

**Testing**

- Every screen gets an RTL screenshot. Layouts that "mostly look fine" in simple views break in nested rows, absolutely positioned badges, and anything with an inline number.

</details>

## How it works

1. You ask about a language task or share the code.
2. Claude loads the matching playbook.
3. It applies the playbook's rules to your case.
4. It writes or fixes the code, strings or config.
5. It lists the checks to run.
6. It says where a human reviewer is needed.

## Use points

- Add Arabic
- Fix a mirrored screen
- Show a wallet address inside Arabic text
- When to use it, from the skill: Use when adding an RTL language, fixing a mirrored layout, or rendering an address or amount inside RTL text.

## Help points

- Mirrors layouts on mobile, desktop, web and extension.
- Lists which icons flip and which do not.
- Isolates addresses and numbers inside right-to-left text.
- Explains when an app restart is needed.
- Gives the right answer for a task most teams get wrong the first time.
- Explains why a rule exists, with examples.
- Keeps mobile, desktop, web and extension consistent.
- Protects users from misleading translated text.

## Benefit points

- The app feels native to right-to-left readers.
- A natural feel for right-to-left users.
- No scrambled addresses.
- One approach on all platforms.
- Fewer language bugs after release.
- Less rework when adding a language.
- Safer money and security screens.
- Faster entry into new markets.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Apps and websites with users in several countries, fintech, e-commerce, games, government services

Typical users: App developers, localisation managers, translators, designers, product and compliance teams.

## Say to Claude

- “Make this screen work in Arabic.”
- “Add Arabic support to my app layout.”
- “My wallet address looks scrambled in Arabic. Fix it.”
- “Which icons should flip in RTL?”

## What you get

- Correct code, strings or config for the task.
- A checklist of tests.
- A list of risks and what needs human review.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- iOS additionally requires the language to be listed in the app's known localizations; Android requires android:supportsRTL="true" on &lt;application&gt;. Missing either produces "RTL works on one platform only".
- Mirror directional glyphs only: back arrows, next/previous, progress, send/receive arrows, chart direction indicators.
- Do not mirror: logos, coin icons, clocks, checkmarks, media play buttons, or anything containing Latin text or a numeral.
- Guidance, not legal advice. Legal and regulatory text needs a qualified reviewer.
- Rules for stores and laws change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-fonts-and-scripts.svg" width="20" alt=""> [**Fonts &amp; Complex Scripts**](../../../bvt-i18n-playbooks/skills/bvt-fonts-and-scripts) (`bvt-fonts-and-scripts`): Selects, loads and tests fonts for the scripts an app supports including Devanagari, Arabic, and CJK, covering complex script shaping, fallback…
- <img src="../../../../docs/icons/bvt-i18n-testing.svg" width="20" alt=""> [**Localization Testing**](../../../bvt-i18n-playbooks/skills/bvt-i18n-testing) (`bvt-i18n-testing`): Tests app localization including pseudolocalization, per locale screenshots, missing and hardcoded string detection, right to left smoke tests and on…
- <img src="../../../../docs/icons/adding-language-switching.svg" width="20" alt=""> [**Adding language switching**](../../../bvt-multi-language/skills/adding-language-switching) (`adding-language-switching`): Adds a full multilingual system and language switcher to any website, web app, mobile app, desktop app, WordPress, Flutter or FlutterFlow project.

## Tips and common mistakes

- Use start and end instead of left and right in styles.
- Fix source strings first; bad source text makes bad translations in every language.
- Test with a fake long language before real translation.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is flipping the whole screen enough?** No. Numbers, charts and some icons stay as they are.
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

In the Claude apps (web, desktop, phone): download [`bvt-rtl-layout.zip`](../../../../dist/bvt-rtl-layout.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
