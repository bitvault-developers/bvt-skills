<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvtex-exchange-architecture.svg" width="96" align="right" alt="Crypto Exchange Architecture symbol">

# Crypto Exchange Architecture

`bvtex-exchange-architecture` · part of [BVT Crypto Architecture](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Designs a centralized crypto exchange.

## What it is

Designs a centralised crypto exchange: spot trading, services, order life cycle, accounts, fee tiers and listing workflow.

In the skill's own words: Designs a centralized crypto exchange. Use when planning or building spot trading, service boundaries, order lifecycle, account and sub-account models, fee tiers, listing workflow, or the overall data flow between matching engine, ledger, custody and market data. Start here before designing any single component.

It is one of 19 skills in the [BVT Crypto Architecture](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

A centralised exchange is many services that must agree about money at all times. Built in the wrong order, it cannot be made safe later.

## What it does

- **Component map:** client ──▶ API gateway ──▶ risk/limit check ──▶ matching engine (single writer)
- **Non-negotiable properties:** The ledger is the source of truth, not the chain and not the engine's memory.
- **Order lifecycle:** new → risk check → hold placed on ledger → accepted → resting | partially filled | filled | cancelled | expired
- **Accounts:** user → sub-accounts (spot, and later margin/futures)
- **Fees:** Maker/taker basis points by 30-day volume tier. Charge in the received asset by default. Store fee entries as separate ledger lines — never net them into the trade line, or reporting becomes impossible.
- **Build order:** Ledger + accounts (with invariant tests)
- **Compliance is structural:** KYC state, tax withholding (for example India's 1% TDS on crypto transfers) and Travel Rule data must be in the schema from the first migration. Check the rules of every country you serve with a qualified lawyer.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Non-negotiable properties**

- **The ledger is the source of truth**, not the chain and not the engine's memory.
- **The engine is a single writer and deterministic** — same input sequence, same output, replayable from the journal.
- **Every order is checked against available balance before it reaches the engine.** The engine must never need to reject for funds.
- **On-chain movement is a consequence of a confirmed ledger entry**, never its cause.

**Order lifecycle**

- `new → risk check → hold placed on ledger → accepted → resting | partially filled | filled | cancelled | expired` Each transition emits an event. Fills settle atomically: debit taker asset, credit maker asset, both sides, plus fee entries, in one ledger transaction.

**Accounts**

- user → sub-accounts (spot, and later margin/futures)
- balance = `total`, `available`, `held`; `available = total - held` always
- internal system accounts: fee income, insurance, treasury, and a **suspense** account so an unexplained difference is recorded rather than absorbed

**Fees**

- Maker/taker basis points by 30-day volume tier. Charge in the received asset by default. Store fee entries as separate ledger lines — never net them into the trade line, or reporting becomes impossible.

**Build order**

- Ledger + accounts (with invariant tests)
- Deposit watcher (credit only, no trading)
- Withdrawal with manual approval
- Matching engine + order API
- Market data feeds
- Fee tiers, sub-accounts, advanced order types
- Ship 1–3 and run them with real funds in a small circle before 4 exists. An exchange that cannot custody correctly does not need a matching engine yet.

**Compliance is structural**

- KYC state, tax withholding (for example India's 1% TDS on crypto transfers) and Travel Rule data must be in the schema from the first migration. Check the rules of every country you serve with a qualified lawyer. Retrofitting them into a live ledger is far worse than designing for them.

</details>

## How it works

1. You describe the system you want to build or fix.
2. Claude loads the matching guide.
3. It lays out the parts and how they talk.
4. It gives the safe build order.
5. It lists the failure cases and how to handle them.
6. It says what needs an audit or legal check.

## Use points

- Plan an exchange
- Decide service boundaries
- Design fee tiers
- When to use it, from the skill: Use when planning or building spot trading, service boundaries, order lifecycle, account and sub-account models, fee tiers, listing workflow, or the overall data flow between matching engine, ledger, custody and market data.

## Help points

- Lays out the services and their jobs.
- Follows an order from placement to settlement.
- Covers accounts, fee tiers and listings.
- Gives the safe build order.
- Shows the whole system before you commit to code.
- Warns about money-losing mistakes early.
- Gives engineers and founders one picture.
- Prepares you for an audit.

## Benefit points

- A sound blueprint before expensive building starts.
- One picture of the whole exchange.
- A build order that avoids rework.
- A base for licence and audit talks.
- Fewer redesigns.
- Safer user funds.
- Faster reviews.
- Clearer plans for investors and partners.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Crypto exchanges, brokers, payment companies, fintech, trading firms

Typical users: Exchange, wallet and chain builders, architects, backend engineers, founders and compliance leads.

## Say to Claude

- “Design the service layout for a spot exchange.”
- “Design the architecture of a spot exchange.”
- “What is the life cycle of an order?”
- “What should I build first?”

## What you get

- A design with parts, data and flows.
- A build order.
- A list of risks and controls.
- Code or schema sketches where useful.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Every order is checked against available balance before it reaches the engine. The engine must never need to reject for funds.
- On-chain movement is a consequence of a confirmed ledger entry, never its cause.
- Deposit watcher (credit only, no trading)
- Not a security audit and not legal advice.
- Laws differ by country and change; check the current rules.

## Works well with

- <img src="../../../../docs/icons/exchange-ledger-accounting.svg" width="20" alt=""> [**Exchange Ledger Accounting**](../../../bvt-crypto-architecture/skills/exchange-ledger-accounting) (`exchange-ledger-accounting`): Designs and audits an exchange internal balance ledger using double-entry accounting.
- <img src="../../../../docs/icons/matching-engine-design.svg" width="20" alt=""> [**Matching Engine Design**](../../../bvt-crypto-architecture/skills/matching-engine-design) (`matching-engine-design`): Designs and reviews an order matching engine.
- <img src="../../../../docs/icons/custody-and-key-management.svg" width="20" alt=""> [**Custody &amp; Key Management**](../../../bvt-crypto-architecture/skills/custody-and-key-management) (`custody-and-key-management`): Designs custody for exchange and treasury funds.

## Tips and common mistakes

- Start with the ledger, then matching.
- Build the ledger first; everything else depends on it.
- Decide failure handling before the happy path.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Can I run an exchange without a licence?** Rules differ by country; check local law.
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

In the Claude apps (web, desktop, phone): download [`bvtex-exchange-architecture.zip`](../../../../dist/bvtex-exchange-architecture.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
