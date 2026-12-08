<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-mobile-perf.svg" width="96" align="right" alt="Mobile Performance symbol">

# Mobile Performance

`bvt-mobile-perf` · part of [BVT App Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Optimizes crypto mobile app performance including virtualizing large token lists, coin logo image pipelines, startup time, JavaScript bundle size and animation smoothness.

## What it is

Mobile speed: long token lists, coin-logo images, start-up time, bundle size and smooth animation.

In the skill's own words: Optimizes crypto mobile app performance including virtualizing large token lists, coin logo image pipelines, startup time, JavaScript bundle size and animation smoothness. Use when rendering long lists such as the wrapped token registry, when addressing jank or slow cold start, or when reducing bundle size.

It is one of 29 skills in the [BVT App Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Token lists with hundreds of rows, many coin logos and heavy start-up code make an app feel slow, and slow apps get deleted.

## What it does

- **Lists — the 900-token problem:** FlatList is not adequate at this size. Use FlashList (recycling, no blank cells while scrolling).
- **Images / coin logos:** Use expo-image — memory + disk caching, recyclingKey for lists, placeholder for blur-up.
- **Startup:** Hermes on, bytecode precompiled.
- **Bundle size:** npx expo-atlas or source-map-explorer to find the offenders.; Import narrowly (import { formatUnits } from 'viem'), never a namespace import of a large library.; Watch for a full ethers or moment pull;
- **Animation:** Reanimated on the UI thread; nothing driving an animation from JS state per frame. Gesture Handler for touch.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Lists — the 900-token problem**

- `FlatList` is not adequate at this size. Use **FlashList** (recycling, no blank cells while scrolling).
- Set `estimatedItemSize` accurately; a wrong estimate defeats the recycler.
- **Every row is `React.memo`'d** with a stable comparator. One unmemoized row re-renders the visible window on every parent state change.
- Stable `keyExtractor` from the token address, never the array index.
- No inline arrow props on rows — they break memoization every render.
- Search/filter is debounced (~200ms) and runs over a prebuilt index, not a `filter()` over hundreds of objects per keystroke.
- Consider a section list keyed by rank so the common tokens are reachable without scrolling 900 rows.

**Images / coin logos**

- Use `expo-image` — memory + disk caching, `recyclingKey` for lists, `placeholder` for blur-up.
- Ship logos at the **display size**, transparent PNG (or SVG where the renderer supports it). A 1024px PNG scaled to 40px costs full decode memory per row.
- Bundle the top ~50 tokens' logos locally; lazy-fetch the tail with a cached fallback avatar. Never let a missing logo block a row render.

**Startup**

- Hermes on, bytecode precompiled.
- **Nothing crypto-heavy on the render path.** Derivation, wallet unlock and RPC fanout happen after first paint, behind a splash/skeleton.
- Lazy-load routes with Expo Router's automatic code splitting; keep the initial route's dependency graph small.
- Measure cold start on a **low-end Android device**, not a flagship or the simulator. That is the device your Indian market is on.

**Bundle size**

- `npx expo-atlas` or source-map-explorer to find the offenders.
- Import narrowly (`import { formatUnits } from 'viem'`), never a namespace import of a large library.
- Watch for a full `ethers` or `moment` pull; prefer `viem` + `Intl` / `date-fns`.
- No barrel re-exports in packages — they defeat tree-shaking.

**Animation**

- Reanimated on the UI thread; nothing driving an animation from JS state per frame. Gesture Handler for touch. If a list janks during scroll, the cause is almost always a non-memoized row or an oversized image, not the animation library.

**Rule**

- Profile before optimizing, and profile on a release build. Dev-mode React Native is 3–10× slower and will send you after the wrong bottleneck.

</details>

## How it works

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Use points

- Fix a slow list
- Speed up start
- Reduce app size
- When to use it, from the skill: Use when rendering long lists such as the wrapped token registry, when addressing jank or slow cold start, or when reducing bundle size.

## Help points

- Speeds up long lists.
- Caches and sizes images.
- Cuts start-up time and bundle size.
- Keeps animation smooth.
- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- A fast app keeps users.
- A fast first screen.
- Smooth scrolling.
- Lower battery and data use.
- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Mobile app studios, fintech, crypto wallets, any company shipping to app stores

Typical users: Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Say to Claude

- “The token list is laggy. Fix it.”
- “My token list scrolls badly. Fix it.”
- “Reduce my app's start-up time.”
- “Shrink my bundle size.”

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## What you need

- Tools it may use: Expo.

## Rules and limits

- Stable keyExtractor from the token address, never the array index.
- Bundle the top ~50 tokens' logos locally; lazy-fetch the tail with a cached fallback avatar. Never let a missing logo block a row render.
- Import narrowly (import { formatUnits } from 'viem'), never a namespace import of a large library.
- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-charts-and-market-viz.svg" width="20" alt=""> [**Charts &amp; Market Visualization**](../../../bvt-app-playbooks/skills/bvt-charts-and-market-viz) (`bvt-charts-and-market-viz`): Implements charts and market data visualization for crypto apps including candlestick charts, portfolio and sparkline views, and performant rendering…
- <img src="../../../../docs/icons/react-native-callstack.svg" width="20" alt=""> [**React Native (Callstack)**](../../../bvt-skill-loaders/skills/react-native-callstack) (`react-native-callstack`): Callstack's React Native skills: performance best practices, React Navigation, upgrading React Native, testing, brownfield migration, libraries and…
- <img src="../../../../docs/icons/bvt-app-observability.svg" width="20" alt=""> [**App Observability (privacy-safe)**](../../../bvt-app-playbooks/skills/bvt-app-observability) (`bvt-app-observability`): Adds crash reporting, error tracking and privacy safe analytics to crypto apps without leaking wallet addresses, balances or key material.

## Tips and common mistakes

- Measure on a low-cost phone, not your newest one.
- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Where do I start?** Measure first; the playbook shows how.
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

In the Claude apps (web, desktop, phone): download [`bvt-mobile-perf.zip`](../../../../dist/bvt-mobile-perf.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
