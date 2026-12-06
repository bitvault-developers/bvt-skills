<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/stablecoin-mechanics.svg" width="96" align="right" alt="Stablecoin Mechanics symbol">

# Stablecoin Mechanics

`stablecoin-mechanics` · part of [BVT Crypto Architecture](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Designs and maintains fiat-pegged stablecoins: a USD stablecoin backed one to one by USDC or USDT, and a local-currency stablecoin (for example INR) backed by USDC with a USD to INR foreign exchange oracle.

## What it is

Designs and maintains USDC-backed stablecoins (a dollar coin and a rupee coin that uses a USD-to-INR price feed): mint, burn and backing.

In the skill's own words: Designs and maintains fiat-pegged stablecoins: a USD stablecoin backed one to one by USDC or USDT, and a local-currency stablecoin (for example INR) backed by USDC with a USD to INR foreign exchange oracle. Use when working on mint and burn paths, collateral accounting, reserve attestation, peg defence, redemption flows, or supply and exposure audits.

It is one of 19 skills in the [BVT Crypto Architecture](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

A stablecoin promises a fixed value. That only holds if every coin is backed and mint and burn follow strict rules.

## What it does

- **Model:** USD stablecoin — USDC- or USDT-backed 1:1. Supply may only increase against verified collateral received.
- **Invariants to enforce in code and monitor off-chain:** totalSupply &lt;= collateralvalueatcurrentrate at all times.
- **Redemption:** Redemption is the peg. Design it first, not last: fixed, published redemption fee (or zero); redemption queue with a bounded worst-case delay
- **FX oracle handling for the local-currency stablecoin:** See oracle-integration. Minimum: reject stale rounds, reject non-positive answers, bound the per-update move, and fall back to the last good rate with an explicit halt rather than a silent stale read.
- **Exposure audit:** Periodically report: supply, holder distribution, and how much sits in deployer/protocol contracts vs external accounts.
- **Attestation:** Publish, on a fixed cadence: supply, collateral held, custodian, ratio, and the block/timestamp of measurement. Reserve attestation is a product feature; treat a missed cadence as an incident.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Model**

- **USD stablecoin** — USDC- or USDT-backed 1:1. Supply may only increase against verified collateral received.
- **Local-currency stablecoin** (for example INR) — USDC-backed with a USD/INR FX oracle determining the peg. Two risks stack: collateral risk *and* oracle risk.
- **Retire old units cleanly.** When a stablecoin is merged into another, say so publicly and stop referencing the old one.

**Invariants to enforce in code and monitor off-chain**

- `totalSupply <= collateral_value_at_current_rate` at all times.
- Mint requires proof of collateral receipt; burn releases collateral. No path mints without a corresponding deposit.
- `minter` is a single, timelock-controlled address. **Verify on-chain where `minter` actually lives** — the storage layout in the repo may not match deployed bytecode.
- Pause must halt minting without halting redemption.

**Redemption**

- Redemption is the peg. Design it first, not last:
- fixed, published redemption fee (or zero)
- redemption queue with a bounded worst-case delay
- per-address and global daily caps
- a documented behaviour when the oracle is stale (halt redemption at the last good rate rather than execute at a bad one)

**FX oracle handling for the local-currency stablecoin**

- See `oracle-integration`. Minimum: reject stale rounds, reject non-positive answers, bound the per-update move, and fall back to the last good rate with an explicit halt rather than a silent stale read.

**Exposure audit**

- Periodically report: supply, holder distribution, and how much sits in deployer/protocol contracts vs external accounts. A supply concentrated in protocol-controlled addresses is a **distribution** fact, not automatically a solvency problem — state it as such, and report the collateral ratio separately.

**Attestation**

- Publish, on a fixed cadence: supply, collateral held, custodian, ratio, and the block/timestamp of measurement. Reserve attestation is a product feature; treat a missed cadence as an incident.

</details>

## How it works

1. You describe the system you want to build or fix.
2. Claude loads the matching guide.
3. It lays out the parts and how they talk.
4. It gives the safe build order.
5. It lists the failure cases and how to handle them.
6. It says what needs an audit or legal check.

## Use points

- Work on mint and burn paths
- Check backing
- Handle the price feed
- When to use it, from the skill: Use when working on mint and burn paths, collateral accounting, reserve attestation, peg defence, redemption flows, or supply and exposure audits.

## Help points

- Designs mint and burn.
- Tracks backing.
- Covers a dollar coin and a rupee coin using a price feed.
- Sets controls and limits.
- Shows the whole system before you commit to code.
- Warns about money-losing mistakes early.
- Gives engineers and founders one picture.
- Prepares you for an audit.

## Benefit points

- A stablecoin that stays backed and trusted.
- A coin whose backing can be shown.
- Rules that prevent over-minting.
- Trust from users and exchanges.
- Fewer redesigns.
- Safer user funds.
- Faster reviews.
- Clearer plans for investors and partners.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Blockchain projects, DeFi, token issuers, auditors

Typical users: Exchange, wallet and chain builders, architects, backend engineers, founders and compliance leads.

## Say to Claude

- “Review the mint path of the stablecoin.”
- “Design a USDC-backed stablecoin.”
- “How do I keep a rupee coin on its peg?”
- “Review my mint and burn controls.”

## What you get

- A design with parts, data and flows.
- A build order.
- A list of risks and controls.
- Code or schema sketches where useful.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- USD stablecoin — USDC- or USDT-backed 1:1. Supply may only increase against verified collateral received.
- Not a security audit and not legal advice.
- Laws differ by country and change; check the current rules.

## Works well with

- <img src="../../../../docs/icons/oracle-integration.svg" width="20" alt=""> [**Oracle Integration**](../../../bvt-crypto-architecture/skills/oracle-integration) (`oracle-integration`): Integrates and hardens price and foreign exchange oracles for crypto protocols.
- <img src="../../../../docs/icons/bvt-solidity-standard.svg" width="20" alt=""> [**Solidity Standard**](../../../bvt-chain-ops/skills/bvt-solidity-standard) (`bvt-solidity-standard`): Authors and reviews Solidity for a token ecosystem using OpenZeppelin patterns.
- <img src="../../../../docs/icons/wrapped-token-factory.svg" width="20" alt=""> [**Wrapped Token Factory**](../../../bvt-crypto-architecture/skills/wrapped-token-factory) (`wrapped-token-factory`): Deploys and registers wrapped ERC-20 tokens through a wrapped-token factory contract.

## Tips and common mistakes

- Publish backing so anyone can check it.
- Build the ledger first; everything else depends on it.
- Decide failure handling before the happy path.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is a stablecoin regulated?** In many places yes; check local law.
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

In the Claude apps (web, desktop, phone): download [`stablecoin-mechanics.zip`](../../../../dist/stablecoin-mechanics.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
