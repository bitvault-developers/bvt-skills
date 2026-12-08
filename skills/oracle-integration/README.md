<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/oracle-integration.svg" width="96" align="right" alt="Oracle Integration symbol">

# Oracle Integration

`oracle-integration` · part of [BVT Crypto Architecture](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Integrates and hardens price and foreign exchange oracles for crypto protocols.

## What it is

Integrates and hardens price and currency feeds: Chainlink, time-weighted prices, stale-data checks.

In the skill's own words: Integrates and hardens price and foreign exchange oracles for crypto protocols. Use when consuming Chainlink feeds, building or repairing TWAP sources, adding staleness and round-completeness checks, handling multi-source aggregation and outlier rejection, or assessing oracle manipulation risk in a contract under review.

It is one of 19 skills in the [BVT Crypto Architecture](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Contracts cannot see outside prices by themselves. A wrong or old price feed lets attackers borrow or mint too much.

## What it does

- **Chainlink read — the minimum safe pattern:** (uint80 roundId, int256 answer, , uint256 updatedAt, uint80 answeredInRound) = feed.latestRoundData();
- **Failure policy:** Decide explicitly, per consumer, what happens when the feed is unusable: halt the dependent operation (correct for minting and redemption), or;
- **TWAP / multi-source:** Aggregate at least 3 sources; take the median, not the mean.
- **Manipulation classes to check in review:** Spot price read from a DEX pool with shallow liquidity (flash-loan manipulable)

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Chainlink read — the minimum safe pattern**

- `MAX_AGE` must be set per feed from that feed's documented heartbeat — not a single global constant.
- Also: read `decimals()` from the feed; never hardcode 8 or 18.

**Failure policy**

- Decide explicitly, per consumer, what happens when the feed is unusable:
- **halt** the dependent operation (correct for minting and redemption), or
- **fall back** to a last-good value with a hard maximum age and a visible degraded state.
- Never allow a silent stale read to price a mint.

**TWAP / multi-source**

- Aggregate at least 3 sources; take the median, not the mean.
- Reject any source deviating beyond a fixed band from the median.
- Bound the per-update move; a change beyond the bound is treated as a fault, not a price.
- Record which sources contributed to each update so a bad print can be attributed.
- Window length is a security parameter: short windows are manipulable, long windows lag a real move.

**Manipulation classes to check in review**

- Spot price read from a DEX pool with shallow liquidity (flash-loan manipulable)
- Single-source dependency with no fallback
- Missing staleness check (the most common finding)
- Price used both to mint and to value collateral, with no bound on divergence
- Rounding that always favours the caller

</details>

## How it works

1. You describe the system you want to build or fix.
2. Claude loads the matching guide.
3. It lays out the parts and how they talk.
4. It gives the safe build order.
5. It lists the failure cases and how to handle them.
6. It says what needs an audit or legal check.

## Use points

- Read a price feed safely
- Add a stale check
- Repair a price source
- When to use it, from the skill: Use when consuming Chainlink feeds, building or repairing TWAP sources, adding staleness and round-completeness checks, handling multi-source aggregation and outlier rejection, or assessing oracle manipulation risk in a contract under review.

## Help points

- Integrates price and currency feeds such as Chainlink.
- Uses time-weighted prices.
- Checks for stale data.
- Adds limits and fallbacks.
- Shows the whole system before you commit to code.
- Warns about money-losing mistakes early.
- Gives engineers and founders one picture.
- Prepares you for an audit.

## Benefit points

- Protection against wrong or old prices, a common attack path.
- Prices contracts can rely on.
- Protection against manipulation.
- Clear behaviour when a feed fails.
- Fewer redesigns.
- Safer user funds.
- Faster reviews.
- Clearer plans for investors and partners.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Blockchain projects, DeFi, token issuers, auditors

Typical users: Exchange, wallet and chain builders, architects, backend engineers, founders and compliance leads.

## Say to Claude

- “Add staleness checks to this Chainlink feed.”
- “Add a price feed to my contract.”
- “Protect against a stale oracle price.”
- “Use a USD to INR feed safely.”

## What you get

- A design with parts, data and flows.
- A build order.
- A list of risks and controls.
- Code or schema sketches where useful.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Also: read decimals() from the feed; never hardcode 8 or 18.
- Never allow a silent stale read to price a mint.
- Not a security audit and not legal advice.
- Laws differ by country and change; check the current rules.

## Works well with

- <img src="../../../../docs/icons/stablecoin-mechanics.svg" width="20" alt=""> [**Stablecoin Mechanics**](../../../bvt-crypto-architecture/skills/stablecoin-mechanics) (`stablecoin-mechanics`): Designs and maintains fiat-pegged stablecoins: a USD stablecoin backed one to one by USDC or USDT, and a local-currency stablecoin (for example INR)…
- <img src="../../../../docs/icons/smart-contract-audit-checklist.svg" width="20" alt=""> [**Pre-Audit Checklist**](../../../bvt-smart-contracts/skills/smart-contract-audit-checklist) (`smart-contract-audit-checklist`): Runs a pre-audit security review of Solidity contracts and produces a severity-classified report.
- <img src="../../../../docs/icons/openzeppelin.svg" width="20" alt=""> [**OpenZeppelin Contracts**](../../../bvt-skill-loaders/skills/openzeppelin) (`openzeppelin`): OpenZeppelin's official skills for secure smart contracts: set up Solidity projects with OpenZeppelin Contracts, write secure contracts, and plan…

## Tips and common mistakes

- Always check the feed's last update time.
- Build the ledger first; everything else depends on it.
- Decide failure handling before the happy path.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **What is an oracle?** A service that brings outside data on to the chain.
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

In the Claude apps (web, desktop, phone): download [`oracle-integration.zip`](../../../../dist/oracle-integration.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
