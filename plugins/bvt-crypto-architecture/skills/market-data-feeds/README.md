<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/market-data-feeds.svg" width="96" align="right" alt="Market Data Feeds symbol">

# Market Data Feeds

`market-data-feeds` · part of [BVT Crypto Architecture](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Builds exchange market data distribution.

## What it is

Market data distribution: order book snapshots and updates, trades, candles, tickers, sequence numbers and gap recovery.

In the skill's own words: Builds exchange market data distribution. Use when publishing order book snapshots and incremental depth updates, trade streams, candlesticks and tickers, handling sequence numbers and gap recovery, fanning out to many WebSocket subscribers, or integrating a charting library. Clients must be able to detect a missed sequence and resynchronise.

It is one of 19 skills in the [BVT Crypto Architecture](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Traders and apps need the order book, trades and candles in real time. A missed update silently corrupts every client's view.

## What it does

- **Depth protocol (the part clients get wrong):** Publish a snapshot plus incremental updates, each carrying U (first update id) and u (last update id).
- **Streams:** trade — id, price, qty, side, timestamp
- **Fanout:** One engine → one publisher → N subscriber connections. The engine never writes to sockets.
- **Integrity:** Sequence numbers on every stream. Publish the current sequence in the snapshot. Monitor and alert on publisher lag behind the engine — market data lag is a trading-fairness issue, not a cosmetic one.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Depth protocol (the part clients get wrong)**

- Publish a **snapshot** plus **incremental updates**, each carrying `U` (first update id) and `u` (last update id).
- Documented client procedure:
- Buffer the incremental stream.
- Fetch a snapshot with `lastUpdateId`.
- Discard buffered events where `u <= lastUpdateId`.
- The first applied event must satisfy `U <= lastUpdateId + 1 <= u`.
- Thereafter each event's `U` must equal the previous `u + 1` — **if not, discard the book and restart from step 1.**
- Publish this procedure in your docs verbatim. Without it, every integrator builds a subtly wrong book.
- …and 1 more points in this part of `SKILL.md`.

**Streams**

- `trade` — id, price, qty, side, timestamp
- `ticker` — 24h rolling stats; throttle to ~1s
- `kline` — send the in-progress candle on an interval plus a final closed candle flagged as closed
- `depth` — snapshot + increments as above
- Candle rules: bucket by open time, UTC aligned; an interval with no trades carries the previous close with zero volume; **never revise a closed candle** — a correction is a new event.

**Fanout**

- One engine → one publisher → N subscriber connections. The engine never writes to sockets.
- Per-connection outbound queue with a bounded size; **slow consumer gets disconnected**, not backpressured into the publisher.
- Coalesce updates per tick for throttled streams rather than sending every change.
- Heartbeat/ping every ~20–30s; drop on missed pong.
- Subscribe/unsubscribe per topic on one connection; cap topics per connection.

**Integrity**

- Sequence numbers on every stream. Publish the current sequence in the snapshot. Monitor and alert on publisher lag behind the engine — market data lag is a trading-fairness issue, not a cosmetic one.

</details>

## How it works

1. You describe the system you want to build or fix.
2. Claude loads the matching guide.
3. It lays out the parts and how they talk.
4. It gives the safe build order.
5. It lists the failure cases and how to handle them.
6. It says what needs an audit or legal check.

## Use points

- Publish live prices
- Build candle data
- Handle missed updates
- When to use it, from the skill: Use when publishing order book snapshots and incremental depth updates, trade streams, candlesticks and tickers, handling sequence numbers and gap recovery, fanning out to many WebSocket subscribers, or integrating a charting library.

## Help points

- Designs snapshots and updates.
- Adds sequence numbers.
- Designs gap recovery.
- Covers trades, candles and tickers.
- Shows the whole system before you commit to code.
- Warns about money-losing mistakes early.
- Gives engineers and founders one picture.
- Prepares you for an audit.

## Benefit points

- Traders always see correct, current prices.
- Consistent data for every client.
- Self-healing streams.
- Lower server load.
- Fewer redesigns.
- Safer user funds.
- Faster reviews.
- Clearer plans for investors and partners.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Crypto exchanges, brokers, payment companies, fintech, trading firms

Typical users: Exchange, wallet and chain builders, architects, backend engineers, founders and compliance leads.

## Say to Claude

- “Design the WebSocket feed for order book updates.”
- “Design WebSocket market data for my exchange.”
- “How should clients recover from a gap?”
- “Build candles from trades.”

## What you get

- A design with parts, data and flows.
- A build order.
- A list of risks and controls.
- Code or schema sketches where useful.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Candle rules: bucket by open time, UTC aligned; an interval with no trades carries the previous close with zero volume; never revise a closed candle — a correction is a new event.
- One engine → one publisher → N subscriber connections. The engine never writes to sockets.
- Not a security audit and not legal advice.
- Laws differ by country and change; check the current rules.

## Works well with

- <img src="../../../../docs/icons/bvt-exchange-client-ui.svg" width="20" alt=""> [**Exchange Client UI**](../../../bvt-app-playbooks/skills/bvt-exchange-client-ui) (`bvt-exchange-client-ui`): Builds a crypto exchange client interface including real time order book rendering, websocket reconnection with sequence gap recovery, order entry…
- <img src="../../../../docs/icons/trading-api-design.svg" width="20" alt=""> [**Trading API Design**](../../../bvt-crypto-architecture/skills/trading-api-design) (`trading-api-design`): Designs an exchange public and private trading API.
- <img src="../../../../docs/icons/matching-engine-design.svg" width="20" alt=""> [**Matching Engine Design**](../../../bvt-crypto-architecture/skills/matching-engine-design) (`matching-engine-design`): Designs and reviews an order matching engine.

## Tips and common mistakes

- Number every update so clients can detect a gap.
- Build the ledger first; everything else depends on it.
- Decide failure handling before the happy path.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Snapshot or updates?** Both: a snapshot to start, then updates.
- **Can it design my exchange?** It gives the design and build order. You still need engineers, audits and licences.
- **Does it cover my country's law?** One guide covers India. For others, use a local adviser.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../../../LICENSE). Any outside tool it uses keeps its own licence.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-crypto-architecture@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`market-data-feeds.zip`](../../../../dist/market-data-feeds.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
