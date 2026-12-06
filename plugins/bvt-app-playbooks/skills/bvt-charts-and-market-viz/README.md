<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-charts-and-market-viz.svg" width="96" align="right" alt="Charts &amp; Market Visualization symbol">

# Charts &amp; Market Visualization

`bvt-charts-and-market-viz` · part of [BVT App Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Implements charts and market data visualization for crypto apps including candlestick charts, portfolio and sparkline views, and performant rendering on mobile.

## What it is

Charts and market views: candlesticks, portfolio and mini charts, and smooth drawing on phones.

In the skill's own words: Implements charts and market data visualization for crypto apps including candlestick charts, portfolio and sparkline views, and performant rendering on mobile. Use when adding a price chart, portfolio allocation view, historical performance graph, or any data visualization that updates in real time.

It is one of 29 skills in the [BVT App Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Price charts with thousands of points stutter on phones, and a badly drawn chart misleads traders.

## What it does

- **Renderer choice:** Do not render a candlestick chart with per-candle SVG nodes. It works in a demo and janks at 500 candles on a mid-range Android.
- **Data handling:** Candles bucketed by open time, UTC-aligned. An interval with no trades carries the previous close with zero volume — do not leave a gap.
- **Precision:** Prices and volumes arrive as strings/bigints. Convert to float only at the pixel-mapping step, never for storage, comparison, or display. Axis labels format from the source value, not the plotted float.
- **Interaction:** Crosshair and tooltip driven by Reanimated on the UI thread, not JS state per touch move.
- **Portfolio views:** Allocation by value, with a clearly labelled "other" bucket — a 900-token pie chart is unreadable.
- **Accessibility:** Every chart carries a text summary (accessibilityLabel) with the range, open, close and change. A chart with no screen-reader equivalent is invisible to part of your users.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Renderer choice**

- **candlesticks, high-frequency updates, mobile:** Skia (`@shopify/react-native-skia`)
- **simple sparklines / small series:** `react-native-svg` (fine below ~200 points)
- **web/desktop shell:** lightweight-charts or a canvas renderer
- **Do not render a candlestick chart with per-candle SVG nodes.** It works in a demo and janks at 500 candles on a mid-range Android.

**Data handling**

- Candles bucketed by **open time**, UTC-aligned. An interval with no trades carries the previous close with zero volume — do not leave a gap.
- **A closed candle is immutable.** Corrections arrive as new events; never mutate history in place, or the chart flickers and the user loses trust in it.
- Only the in-progress candle updates live; throttle its redraw (~4–10 fps is plenty).
- Downsample before rendering: LTTB (largest-triangle-three-buckets) preserves visual shape far better than naive decimation for long ranges.
- Keep the full series out of React state — hold it in a ref/store and drive redraws imperatively.

**Precision**

- Prices and volumes arrive as strings/bigints. Convert to float **only at the pixel-mapping step**, never for storage, comparison, or display. Axis labels format from the source value, not the plotted float.

**Interaction**

- Crosshair and tooltip driven by Reanimated on the UI thread, not JS state per touch move.
- Pinch-zoom and pan on the time axis; clamp to loaded range and lazy-load older candles at the edge.
- Haptic tick on crosshair snap is a nice touch; make it respect reduce-motion/haptic settings.

**Portfolio views**

- Allocation by **value**, with a clearly labelled "other" bucket — a 900-token pie chart is unreadable.
- Historical portfolio value needs a stated methodology (which price source, which timestamp) shown in the UI. An unexplained performance number in a wallet is a support ticket.
- Never annualize or project a return. Show what happened, not what might.

**Accessibility**

- Every chart carries a text summary (`accessibilityLabel`) with the range, open, close and change. A chart with no screen-reader equivalent is invisible to part of your users.

</details>

## How it works

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Use points

- Add a price chart
- A portfolio graph
- Fix a slow chart
- When to use it, from the skill: Use when adding a price chart, portfolio allocation view, historical performance graph, or any data visualization that updates in real time.

## Help points

- Builds candlestick, portfolio and mini charts.
- Keeps drawing smooth on phones.
- Handles live updates.
- Formats axes and labels correctly.
- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- Clear, fast market screens.
- Charts that feel instant.
- Clear market views.
- Less battery use.
- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

App studios, fintech, crypto wallets and exchanges, SaaS

Typical users: Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Say to Claude

- “Add a candlestick chart to this screen.”
- “Add a candlestick chart to my app.”
- “My chart lags on Android. Fix it.”
- “Build a portfolio value chart.”

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Do not render a candlestick chart with per-candle SVG nodes. It works in a demo and janks at 500 candles on a mid-range Android.
- Candles bucketed by open time, UTC-aligned. An interval with no trades carries the previous close with zero volume — do not leave a gap.
- A closed candle is immutable. Corrections arrive as new events; never mutate history in place, or the chart flickers and the user loses trust in it.
- Only the in-progress candle updates live; throttle its redraw (~4–10 fps is plenty).
- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/market-data-feeds.svg" width="20" alt=""> [**Market Data Feeds**](../../../bvt-crypto-architecture/skills/market-data-feeds) (`market-data-feeds`): Builds exchange market data distribution.
- <img src="../../../../docs/icons/bvt-exchange-client-ui.svg" width="20" alt=""> [**Exchange Client UI**](../../../bvt-app-playbooks/skills/bvt-exchange-client-ui) (`bvt-exchange-client-ui`): Builds a crypto exchange client interface including real time order book rendering, websocket reconnection with sequence gap recovery, order entry…
- <img src="../../../../docs/icons/bvt-mobile-perf.svg" width="20" alt=""> [**Mobile Performance**](../../../bvt-app-playbooks/skills/bvt-mobile-perf) (`bvt-mobile-perf`): Optimizes crypto mobile app performance including virtualizing large token lists, coin logo image pipelines, startup time, JavaScript bundle size and…

## Tips and common mistakes

- Reduce points to what the screen can show.
- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Which chart library?** The playbook compares choices for web and mobile.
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

In the Claude apps (web, desktop, phone): download [`bvt-charts-and-market-viz.zip`](../../../../dist/bvt-charts-and-market-viz.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
