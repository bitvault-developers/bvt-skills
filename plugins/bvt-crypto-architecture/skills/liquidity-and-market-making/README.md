<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/liquidity-and-market-making.svg" width="96" align="right" alt="Liquidity &amp; Market Making symbol">

# Liquidity &amp; Market Making

`liquidity-and-market-making` · part of [BVT Crypto Architecture](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Plans liquidity for a new exchange or token pair.

## What it is

Plans liquidity for a new exchange or pair: market-maker programmes, quoting bots, pool seeding, spread and depth targets.

In the skill's own words: Plans liquidity for a new exchange or token pair. Use when designing market maker incentive programmes, internal quoting bots, automated market maker pool seeding and ratio setting, spread and depth targets, or assessing wash trading and manipulation risk.

It is one of 19 skills in the [BVT Crypto Architecture](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

A new exchange or pair with an empty order book cannot be traded: prices jump and users leave.

## What it does

- **AMM seeding — the fact that governs pricing:** Price is set by the pool ratio, not the pool size. Seeding 10 TOKEN + 100 USDC and 10,000 TOKEN + 100,000 USDC give the same starting price; only depth and slippage differ.
- **Depth and spread targets:** Define per pair, then measure continuously: spread in bps at the top of book; depth within ±0.5% and ±2% of mid
- **Market maker programmes:** Maker rebate tiers based on measured uptime and depth, not volume alone
- **Internal quoting:** If quoting your own book: quote around an external reference price, never around your own last trade (a feedback loop). Inventory limits, a maximum position per asset, and a hard kill switch.
- **Manipulation surveillance:** Detect and alert on: self-trading (blocked at the engine by STP), matched orders between related accounts, layering/spoofing (repeated placement and cancellation away from touch), momentum ignition, and wash volume...

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**AMM seeding — the fact that governs pricing**

- **Price is set by the pool ratio, not the pool size.** Seeding 10 TOKEN + 100 USDC and 10,000 TOKEN + 100,000 USDC give the same starting price; only depth and slippage differ.
- Consequences: choose the ratio to set the price you intend, and the size to set the slippage you can tolerate. A thin pool at the right ratio prices correctly and is trivially manipulable — which is exactly why an AMM spot price must not be used as an oracle (see `oracle-integration`).

**Depth and spread targets**

- Define per pair, then measure continuously:
- spread in bps at the top of book
- depth within ±0.5% and ±2% of mid
- uptime: percentage of the session with two-sided quotes inside the target spread
- These are the terms a market-maker agreement should be written against — not "provide liquidity".

**Market maker programmes**

- Maker rebate tiers based on measured uptime and depth, not volume alone
- Obligations stated as spread/depth/uptime with a measurement method
- Separate API keys and a distinct account kind so MM flow is identifiable in reporting
- Volume-based incentives without depth obligations reliably produce wash trading — do not ship them that way

**Internal quoting**

- If quoting your own book: quote around an **external reference price**, never around your own last trade (a feedback loop). Inventory limits, a maximum position per asset, and a hard kill switch. Log every quote decision — an internal MM is an operational risk and must be auditable.

**Manipulation surveillance**

- Detect and alert on: self-trading (blocked at the engine by STP), matched orders between related accounts, layering/spoofing (repeated placement and cancellation away from touch), momentum ignition, and wash volume concentrated in incentive windows. Retain the data — this is also a regulatory expectation, not just hygiene.

</details>

## How it works

1. You describe the system you want to build or fix.
2. Claude loads the matching guide.
3. It lays out the parts and how they talk.
4. It gives the safe build order.
5. It lists the failure cases and how to handle them.
6. It says what needs an audit or legal check.

## Use points

- Launch a new pair
- Seed a pool
- Set spread targets
- When to use it, from the skill: Use when designing market maker incentive programmes, internal quoting bots, automated market maker pool seeding and ratio setting, spread and depth targets, or assessing wash trading and manipulation risk.

## Help points

- Plans market-maker programmes.
- Designs quoting bots.
- Seeds liquidity pools.
- Sets spread and depth targets.
- Shows the whole system before you commit to code.
- Warns about money-losing mistakes early.
- Gives engineers and founders one picture.
- Prepares you for an audit.

## Benefit points

- A market people can actually trade in from day one.
- Tradable markets from day one.
- Stable prices.
- Clear terms with market makers.
- Fewer redesigns.
- Safer user funds.
- Faster reviews.
- Clearer plans for investors and partners.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Crypto exchanges, brokers, payment companies, fintech, trading firms

Typical users: Exchange, wallet and chain builders, architects, backend engineers, founders and compliance leads.

## Say to Claude

- “Plan liquidity for a new token pair.”
- “Plan liquidity for my new trading pair.”
- “Set spread and depth targets.”
- “How do I seed a pool safely?”

## What you get

- A design with parts, data and flows.
- A build order.
- A list of risks and controls.
- Code or schema sketches where useful.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Price is set by the pool ratio, not the pool size. Seeding 10 TOKEN + 100 USDC and 10,000 TOKEN + 100,000 USDC give the same starting price; only depth and slippage differ.
- Consequences: choose the ratio to set the price you intend, and the size to set the slippage you can tolerate.
- Volume-based incentives without depth obligations reliably produce wash trading — do not ship them that way
- If quoting your own book: quote around an external reference price, never around your own last trade (a feedback loop). Inventory limits, a maximum position per asset, and a hard kill switch.
- Not a security audit and not legal advice.
- Laws differ by country and change; check the current rules.

## Works well with

- <img src="../../../../docs/icons/matching-engine-design.svg" width="20" alt=""> [**Matching Engine Design**](../../../bvt-crypto-architecture/skills/matching-engine-design) (`matching-engine-design`): Designs and reviews an order matching engine.
- <img src="../../../../docs/icons/market-data-feeds.svg" width="20" alt=""> [**Market Data Feeds**](../../../bvt-crypto-architecture/skills/market-data-feeds) (`market-data-feeds`): Builds exchange market data distribution.
- <img src="../../../../docs/icons/oracle-integration.svg" width="20" alt=""> [**Oracle Integration**](../../../bvt-crypto-architecture/skills/oracle-integration) (`oracle-integration`): Integrates and hardens price and foreign exchange oracles for crypto protocols.

## Tips and common mistakes

- Set limits on any quoting bot before it runs.
- Build the ledger first; everything else depends on it.
- Decide failure handling before the happy path.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is this trading advice?** No. It is system design, not investment advice.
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

In the Claude apps (web, desktop, phone): download [`liquidity-and-market-making.zip`](../../../../dist/liquidity-and-market-making.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
