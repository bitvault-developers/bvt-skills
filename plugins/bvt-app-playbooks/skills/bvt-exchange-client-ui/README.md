<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-exchange-client-ui.svg" width="96" align="right" alt="Exchange Client UI symbol">

# Exchange Client UI

`bvt-exchange-client-ui` · part of [BVT App Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Builds a crypto exchange client interface including real time order book rendering, websocket reconnection with sequence gap recovery, order entry, and application background and foreground handling.

## What it is

The exchange screen: live order book, reconnecting data streams with gap recovery, order entry and background handling.

In the skill's own words: Builds a crypto exchange client interface including real time order book rendering, websocket reconnection with sequence gap recovery, order entry, and application background and foreground handling. Use for order book, trade feed, depth, order ticket or any live market data code in the mobile, desktop or web client.

It is one of 29 skills in the [BVT App Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

A trading screen shows data that changes many times a second. If updates are missed or the connection drops silently, a trader acts on wrong prices.

## What it does

- **Order book rendering:** Fixed row count (e.g. 20 levels a side); never render an unbounded book. Aggregate the tail.
- **The websocket contract (implement exactly):** Buffer incremental depth events.
- **Reconnection:** Exponential backoff with jitter, capped. On reconnect: resubscribe all topics, then resnapshot every book — never assume the book survived. Heartbeat/ping ~20–30s; treat a missed pong as a disconnect.
- **Order entry:** Client order id on every placement — idempotent, so a retry after a timeout cannot double-fill.
- **Charts:** A canvas/Skia-based renderer, not a DOM/SVG chart, on mobile. Never revise a closed candle — a correction arrives as a new event.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Order book rendering**

- Fixed row count (e.g. 20 levels a side); **never render an unbounded book.** Aggregate the tail.
- Keep the book in a **ref or an external store, not React state.** A state update per depth message re-renders at message rate and destroys the frame budget. Render on an interval (~10 fps) from the current snapshot.
- Recycled rows keyed by **price level**, not array index, so a level insert doesn't repaint the whole ladder.
- Depth bars drawn as a scaled background width, not a nested view tree per row.
- Price/size formatting from bigint with the market's tick and lot precision — never a float.

**The websocket contract (implement exactly)**

- Buffer incremental depth events.
- Fetch the snapshot with `lastUpdateId`.
- Drop buffered events where `u <= lastUpdateId`.
- First applied event must satisfy `U <= lastUpdateId + 1 <= u`.
- Thereafter each event's `U` must equal the previous `u + 1`.
- **On any gap: discard the local book and restart from step 1.**
- A gap is not recoverable by patching. Silently continuing after a missed sequence produces a book that is wrong in a way the user cannot see. Surface a brief "resyncing" state rather than showing stale depth as live.
- Zero quantity at a price means **remove the level**.

**Reconnection**

- Exponential backoff with jitter, capped. On reconnect: resubscribe all topics, then resnapshot every book — never assume the book survived. Heartbeat/ping ~20–30s; treat a missed pong as a disconnect. Show connection state in the UI; a frozen book that looks live is worse than a visible "disconnected".

**Background / foreground**

- On background: close or suspend market data streams (battery, and the data is stale on return anyway). On foreground: reconnect, resnapshot, and **clear any displayed price older than a few seconds** before showing it. Never let a chart or ticker render pre-background data as current.

**Order entry**

- Client order id on every placement — **idempotent**, so a retry after a timeout cannot double-fill.
- Show the full effect before submit: pair, side, type, price, quantity, estimated fee, total.
- Market orders require slippage protection or a price band; never submit an unbounded market order from mobile.
- Optimistic UI for *acknowledgement*, never for a fill. A fill is only real when the exchange says so.
- Cancel is idempotent — cancelling an already-cancelled order shows current state, not an error.

**Charts**

- A canvas/Skia-based renderer, not a DOM/SVG chart, on mobile. Never revise a closed candle — a correction arrives as a new event.

</details>

## How it works

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Use points

- Build an order book
- Fix missing updates after reconnect
- Build an order form
- When to use it, from the skill: Use for order book, trade feed, depth, order ticket or any live market data code in the mobile, desktop or web client.

## Help points

- Builds a live order book.
- Reconnects streams and recovers gaps.
- Builds safe order entry.
- Handles the app going to the background.
- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- A trading screen users can trust.
- Prices traders can trust.
- No accidental double orders.
- A fast, calm screen.
- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

App studios, fintech, crypto wallets and exchanges, SaaS

Typical users: Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Say to Claude

- “Build a live order book component.”
- “Build an order book component.”
- “Recover my WebSocket stream after a gap.”
- “Make order entry safe against double taps.”

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Fixed row count (e.g. 20 levels a side); never render an unbounded book. Aggregate the tail.
- Exponential backoff with jitter, capped. On reconnect: resubscribe all topics, then resnapshot every book — never assume the book survived. Heartbeat/ping ~20–30s; treat a missed pong as a disconnect.
- On background: close or suspend market data streams (battery, and the data is stale on return anyway).
- Market orders require slippage protection or a price band; never submit an unbounded market order from mobile.
- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/market-data-feeds.svg" width="20" alt=""> [**Market Data Feeds**](../../../bvt-crypto-architecture/skills/market-data-feeds) (`market-data-feeds`): Builds exchange market data distribution.
- <img src="../../../../docs/icons/bvt-charts-and-market-viz.svg" width="20" alt=""> [**Charts &amp; Market Visualization**](../../../bvt-app-playbooks/skills/bvt-charts-and-market-viz) (`bvt-charts-and-market-viz`): Implements charts and market data visualization for crypto apps including candlestick charts, portfolio and sparkline views, and performant rendering…
- <img src="../../../../docs/icons/trading-api-design.svg" width="20" alt=""> [**Trading API Design**](../../../bvt-crypto-architecture/skills/trading-api-design) (`trading-api-design`): Designs an exchange public and private trading API.

## Tips and common mistakes

- Show clearly when data is stale.
- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Why sequence numbers?** They reveal a missed update so the book can be rebuilt.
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

In the Claude apps (web, desktop, phone): download [`bvt-exchange-client-ui.zip`](../../../../dist/bvt-exchange-client-ui.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
