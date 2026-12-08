<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/matching-engine-design.svg" width="96" align="right" alt="Matching Engine Design symbol">

# Matching Engine Design

`matching-engine-design` · part of [BVT Crypto Architecture](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Designs and reviews an order matching engine.

## What it is

Designs an order matching engine: price-time priority, order book structure and order types (limit, market, stop, post-only).

In the skill's own words: Designs and reviews an order matching engine. Use when implementing price-time priority, the in-memory order book structure, order types such as limit, market, stop, post-only, immediate-or-cancel and fill-or-kill, self-trade prevention, deterministic sequencing and replay, partial fills, or throughput and latency tuning.

It is one of 19 skills in the [BVT Crypto Architecture](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

The matching engine pairs buyers and sellers. It must be exact, fair and fast; one ordering bug gives the wrong person the trade.

## What it does

- **Core model:** Price-time priority. Best price first; within a price level, earliest first.
- **Determinism — the property everything else depends on:** Single writer. One thread owns the book.
- **Self-trade prevention:** Choose one and document it: cancel-newest, cancel-oldest, or cancel-both. Do not allow an account to trade with itself — it is a wash-trading and a reporting problem.
- **Precision:** Integers only. Fixed-point with an explicit scale per asset. Never floats anywhere in the path. Define tick size and lot size per market and validate at the gateway.
- **Circuit breakers:** Price bands relative to a reference price, per-market halt state, and a documented reopening procedure (auction, not just resume).
- **Performance:** The engine is CPU-bound and cache-sensitive. Batch the network I/O outside it, keep the hot loop allocation-free, and measure with a replayed journal rather than synthetic load.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Core model**

- **Price-time priority.** Best price first; within a price level, earliest first.
- Data structure that works: two price-indexed maps (bids descending, asks ascending), each price level holding a **FIFO queue** of orders, plus an `orderId → node` index for O(1) cancel. Array-indexed price levels beat trees when the tick grid is bounded.
- Operations: insert O(1) amortised at an existing level, cancel O(1), match walks levels from the top.

**Determinism — the property everything else depends on**

- **Single writer.** One thread owns the book.
- **Sequence every input** before it reaches the engine; the sequence is the order of truth.
- **No wall-clock reads, no randomness, no map iteration order** inside matching. Timestamps come in as input fields.
- **Journal inputs, not outputs.** Replaying the input sequence must reproduce the book exactly. This is how you recover, test, and settle disputes.

**Order types**

- **limit:** rests if unmatched
- **market:** matches until filled or book exhausted; **must have slippage protection or a price band**
- **IOC:** match what's available, cancel remainder
- **FOK:** match fully or cancel entirely
- **post-only:** reject if it would take
- **stop / stop-limit:** held **outside** the book, triggered by last-trade or mark price
- **iceberg:** display quantity only, refill on fill

**Self-trade prevention**

- Choose one and document it: cancel-newest, cancel-oldest, or cancel-both. Do not allow an account to trade with itself — it is a wash-trading and a reporting problem.

**Precision**

- Integers only. Fixed-point with an explicit scale per asset. Never floats anywhere in the path. Define tick size and lot size per market and validate at the gateway.

**Circuit breakers**

- Price bands relative to a reference price, per-market halt state, and a documented reopening procedure (auction, not just resume).

**Performance**

- The engine is CPU-bound and cache-sensitive. Batch the network I/O outside it, keep the hot loop allocation-free, and measure with a replayed journal rather than synthetic load. Correctness and determinism first — a fast engine that cannot replay is unusable.

</details>

## How it works

1. You describe the system you want to build or fix.
2. Claude loads the matching guide.
3. It lays out the parts and how they talk.
4. It gives the safe build order.
5. It lists the failure cases and how to handle them.
6. It says what needs an audit or legal check.

## Use points

- Build or review a matching engine
- Add an order type
- When to use it, from the skill: Use when implementing price-time priority, the in-memory order book structure, order types such as limit, market, stop, post-only, immediate-or-cancel and fill-or-kill, self-trade prevention, deterministic sequencing and replay, partial fills, or throughput and latency tuning.

## Help points

- Applies price-time priority.
- Designs the order book structure.
- Covers limit, market, stop and post-only orders.
- Keeps results repeatable.
- Shows the whole system before you commit to code.
- Warns about money-losing mistakes early.
- Gives engineers and founders one picture.
- Prepares you for an audit.

## Benefit points

- Fair, fast and correct trade matching.
- Fair matching.
- Results you can replay and verify.
- A core that scales.
- Fewer redesigns.
- Safer user funds.
- Faster reviews.
- Clearer plans for investors and partners.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Crypto exchanges, brokers, payment companies, fintech, trading firms

Typical users: Exchange, wallet and chain builders, architects, backend engineers, founders and compliance leads.

## Say to Claude

- “Design a price-time priority matching engine.”
- “Design a matching engine.”
- “How do I handle a market order with no liquidity?”
- “Add post-only orders.”

## What you get

- A design with parts, data and flows.
- A build order.
- A list of risks and controls.
- Code or schema sketches where useful.

## What you need

- Tools it may use: Node.

## Rules and limits

- Choose one and document it: cancel-newest, cancel-oldest, or cancel-both. Do not allow an account to trade with itself — it is a wash-trading and a reporting problem.
- Integers only. Fixed-point with an explicit scale per asset. Never floats anywhere in the path. Define tick size and lot size per market and validate at the gateway.
- Not a security audit and not legal advice.
- Laws differ by country and change; check the current rules.

## Works well with

- <img src="../../../../docs/icons/exchange-ledger-accounting.svg" width="20" alt=""> [**Exchange Ledger Accounting**](../../../bvt-crypto-architecture/skills/exchange-ledger-accounting) (`exchange-ledger-accounting`): Designs and audits an exchange internal balance ledger using double-entry accounting.
- <img src="../../../../docs/icons/market-data-feeds.svg" width="20" alt=""> [**Market Data Feeds**](../../../bvt-crypto-architecture/skills/market-data-feeds) (`market-data-feeds`): Builds exchange market data distribution.
- <img src="../../../../docs/icons/trading-api-design.svg" width="20" alt=""> [**Trading API Design**](../../../bvt-crypto-architecture/skills/trading-api-design) (`trading-api-design`): Designs an exchange public and private trading API.

## Tips and common mistakes

- Make the engine single-writer so results are always the same.
- Build the ledger first; everything else depends on it.
- Decide failure handling before the happy path.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **What is price-time priority?** Best price first; at the same price, the earlier order first.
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

In the Claude apps (web, desktop, phone): download [`matching-engine-design.zip`](../../../../dist/matching-engine-design.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
