<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-i18n-a11y.svg" width="96" align="right" alt="Localization &amp; Accessibility symbol">

# Localization &amp; Accessibility

`bvt-i18n-a11y` · part of [BVT App Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Implements localization and accessibility for crypto apps, covering Hindi and other Indian languages, number and currency formatting, screen reader support and dynamic type.

## What it is

Localisation plus accessibility: Hindi and other Indian languages, number formats, screen readers and adjustable text size.

In the skill's own words: Implements localization and accessibility for crypto apps, covering Hindi and other Indian languages, number and currency formatting, screen reader support and dynamic type. Use when adding user facing strings, formatting balances or fiat amounts, adding screen reader labels, or supporting larger text sizes and higher contrast.

It is one of 29 skills in the [BVT App Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Many users read Hindi or another Indian language, use a screen reader or need larger text. Apps built only for English and perfect eyesight shut them out.

## What it does

- **Localization:** i18next + expo-localization. Namespaced keys, no hardcoded user-facing strings anywhere — enforce with an ESLint rule flagging string literals in JSX.
- **Numbers and money — the part that goes wrong:** Balances format via Intl.NumberFormat with the token's decimals, from a bigint, never from a float.
- **Accessibility:** Every interactive element: accessibilityLabel, accessibilityRole, and accessibilityState where it toggles.
- **Testing:** VoiceOver (iOS) and TalkBack (Android) on the send and backup flows at minimum. Run the app at 200% font scale and confirm nothing critical is clipped.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Localization**

- `i18next` + `expo-localization`. Namespaced keys, no hardcoded user-facing strings anywhere — enforce with an ESLint rule flagging string literals in JSX.
- Priority languages for this market: **English, Hindi (Devanagari)**, then Marathi, Gujarati, Tamil, Telugu, Bengali, Kannada.
- Devanagari renders taller than Latin. **Test every screen at the longest translation** — German and Hindi both break layouts built to English width. Never fix by truncating a balance.
- Pluralization through i18next plural rules, not string concatenation.
- Dates and relative times through `Intl`, locale-aware.

**Numbers and money — the part that goes wrong**

- Balances format via `Intl.NumberFormat` with the token's decimals, **from a bigint**, never from a float.
- **Indian digit grouping is not thousands-grouping.** ₹12,34,567 (lakh/crore), not ₹1,234,567. `Intl.NumberFormat('en-IN')` handles this — do not hand-roll a comma inserter.
- A rupee-pegged stablecoin displays as ₹-denominated; a dollar-pegged one as $-denominated. Never swap the symbol based on device locale — the token defines the unit, not the user's region.
- Never abbreviate an amount on a confirmation screen. "1.2M USDT" on a send confirmation is a bug.

**Accessibility**

- Every interactive element: `accessibilityLabel`, `accessibilityRole`, and `accessibilityState` where it toggles.
- **Amounts must be read in full by the screen reader.** Provide an `accessibilityLabel` that spells the amount and token even when the visual is truncated — a screen-reader user confirming a transfer must hear the whole number.
- Addresses: label the full address, or read it in grouped chunks. A truncated `0x12…ab` is useless aloud.
- Touch targets ≥ 44×44pt. Signing buttons larger.
- Support Dynamic Type / font scaling; no fixed pixel heights on text containers.
- Contrast ≥ 4.5:1 for text. Never encode state by colour alone — a red/green amount needs a sign or an icon too.
- Seed-phrase screens stay accessible: the words must be readable by a screen reader, but the screen still blocks capture and blurs on background.

**Testing**

- VoiceOver (iOS) and TalkBack (Android) on the send and backup flows at minimum. Run the app at 200% font scale and confirm nothing critical is clipped.

</details>

## How it works

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Use points

- Add user-facing text
- Support screen readers
- Support large text
- When to use it, from the skill: Use when adding user facing strings, formatting balances or fiat amounts, adding screen reader labels, or supporting larger text sizes and higher contrast.

## Help points

- Adds Indian languages and number formats.
- Labels controls for screen readers.
- Supports adjustable text size.
- Checks contrast and touch targets.
- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- More people can use the app, including people with disabilities. Mobile and release playbooks (14) Building, securing, testing and shipping phone and desktop apps. Where it is used: Mobile app studios, fintech, crypto wallets, any company shipping to app stores
- A larger audience.
- An app more people can use.
- Better store ratings.
- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

App studios, fintech, crypto wallets and exchanges, SaaS

Typical users: Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Say to Claude

- “Make this screen work with a screen reader.”
- “Add Hindi and screen-reader labels to my app.”
- “Does my app work with large text?”
- “Check this screen for accessibility.”

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## What you need

- Tools it may use: Expo.

## Rules and limits

- Devanagari renders taller than Latin. Test every screen at the longest translation — German and Hindi both break layouts built to English width. Never fix by truncating a balance.
- Balances format via Intl.NumberFormat with the token's decimals, from a bigint, never from a float.
- Indian digit grouping is not thousands-grouping. ₹12,34,567 (lakh/crore), not ₹1,234,567. Intl.NumberFormat('en-IN') handles this — do not hand-roll a comma inserter.
- A rupee-pegged stablecoin displays as ₹-denominated; a dollar-pegged one as $-denominated. Never swap the symbol based on device locale — the token defines the unit, not the user's region.
- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-number-currency-i18n.svg" width="20" alt=""> [**Numbers &amp; Currency Localization**](../../../bvt-i18n-playbooks/skills/bvt-number-currency-i18n) (`bvt-number-currency-i18n`): Formats numbers, token amounts and fiat currency correctly per locale in crypto apps, covering the Intl API, Hermes gaps on React Native, Indian lakh…
- <img src="../../../../docs/icons/bvt-multi-language.svg" width="20" alt=""> [**BVT Multi Language Skill**](../../../bvt-multi-language/skills/bvt-multi-language) (`bvt-multi-language`): Adds a language switcher and full multilingual system to any website, web app, mobile or desktop app, WordPress, Flutter or FlutterFlow project…
- <img src="../../../../docs/icons/bvt-text-expansion-layout.svg" width="20" alt=""> [**Text Expansion &amp; Layout**](../../../bvt-i18n-playbooks/skills/bvt-text-expansion-layout) (`bvt-text-expansion-layout`): Designs interfaces that survive text expansion and script height differences across languages.

## Tips and common mistakes

- Test with the phone's screen reader turned on.
- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is accessibility required?** In many markets it is expected or required; it also helps every user.
- **Only for crypto apps?** No. Many playbooks fit any app; the examples come from wallets and exchanges.
- **Which frameworks?** Mainly React Native with Expo, Tauri for desktop, React for web, and Chrome extensions.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../../../LICENSE). Any outside tool it uses keeps its own licence.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-app-playbooks@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`bvt-i18n-a11y.zip`](../../../../dist/bvt-i18n-a11y.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
