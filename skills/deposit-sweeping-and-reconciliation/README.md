<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/deposit-sweeping-and-reconciliation.svg" width="96" align="right" alt="Deposits, Sweeping &amp; Reconciliation symbol">

# Deposits, Sweeping &amp; Reconciliation

`deposit-sweeping-and-reconciliation` · part of [BVT Crypto Architecture](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Implements deposit detection, crediting and sweeping for an exchange.

## What it is

Deposit detection, crediting and moving funds to safe storage: per-user addresses, confirmation counts and chain reorganisations.

In the skill's own words: Implements deposit detection, crediting and sweeping for an exchange. Use when generating per-user deposit addresses, choosing confirmation depths, handling chain reorganisations, sweeping funds to a hot or cold wallet, covering gas for token sweeps, or running the worker that reconciles node balances against the internal ledger.

It is one of 19 skills in the [BVT Crypto Architecture](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Deposits must be seen, credited once and moved to safe storage. Crediting too early or twice gives away money.

## What it does

- **Address assignment:** Derive per-user addresses from an HD path (m/44'/60'/0'/0/i), store the index, never the key. Keep an address→user map with a unique constraint. Reuse is a privacy and attribution problem; assign fresh where practical.
- **Reorgs:** Track the block hash, not just the height. On reorg past a credited deposit: post a reversing transaction, never edit or delete the original.
- **Sweeping:** Trigger on a threshold, not on every deposit (fees).
- **Non-standard arrivals:** Handle explicitly: wrong asset to a deposit address, contract-initiated transfers, fee-on-transfer tokens (credit the amount actually received, read from the event, not the amount sent), rebasing tokens (avoid listing)...
- **Reconciliation worker:** Runs continuously. For each asset: compare on-chain balance across all controlled addresses against SUM(user total) + system accounts.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Address assignment**

- Derive per-user addresses from an HD path (`m/44'/60'/0'/0/i`), store the index, never the key. Keep an address→user map with a unique constraint. Reuse is a privacy and attribution problem; assign fresh where practical.

**Crediting**

- Watcher observes a transfer to a known deposit address.
- Record it as **pending** with the transaction hash (unique constraint = idempotency).
- Credit at **N confirmations**, chosen per asset and per amount; larger deposits wait longer.
- Credit through the ledger (debit hot/deposit account, credit user) — never by mutating a balance.

**Reorgs**

- Track the block hash, not just the height. On reorg past a credited deposit: post a **reversing transaction**, never edit or delete the original. If the user has already traded or withdrawn, the shortfall goes to `suspense` and becomes an incident. Confirmation depth is the control that makes this rare — set it conservatively.

**Sweeping**

- Trigger on a threshold, not on every deposit (fees).
- **Token sweeps need native gas at the deposit address.** Fund it, sweep, and account for the gas — a gas-funding transfer that isn't recorded shows up as an unexplained outflow.
- Sweep to warm/cold according to the tiering policy; keep the hot float within its band.
- Every sweep is a ledger transaction between system accounts.

**Non-standard arrivals**

- Handle explicitly: wrong asset to a deposit address, contract-initiated transfers, fee-on-transfer tokens (**credit the amount actually received, read from the event, not the amount sent**), rebasing tokens (avoid listing), dust below the credit threshold.

**Reconciliation worker**

- Runs continuously. For each asset: compare on-chain balance across all controlled addresses against `SUM(user total) + system accounts`.
- Difference of zero → healthy.
- Positive (chain &gt; ledger) → uncredited deposit; investigate, post to suspense.
- **Negative (ledger &gt; chain) → halt withdrawals immediately.** That is either an accounting bug or a loss, and both are P1.
- Report the result on a fixed cadence and alert on any non-zero difference outside a documented tolerance for in-flight transactions.

</details>

## How it works

1. You describe the system you want to build or fix.
2. Claude loads the matching guide.
3. It lays out the parts and how they talk.
4. It gives the safe build order.
5. It lists the failure cases and how to handle them.
6. It says what needs an audit or legal check.

## Use points

- Credit user deposits
- Sweep to cold storage
- Reconcile balances daily
- When to use it, from the skill: Use when generating per-user deposit addresses, choosing confirmation depths, handling chain reorganisations, sweeping funds to a hot or cold wallet, covering gas for token sweeps, or running the worker that reconciles node balances against the internal ledger.

## Help points

- Gives each user a deposit address.
- Sets confirmation counts per chain.
- Sweeps funds to safer storage.
- Reconciles chain balances with the ledger.
- Shows the whole system before you commit to code.
- Warns about money-losing mistakes early.
- Gives engineers and founders one picture.
- Prepares you for an audit.

## Benefit points

- Deposits are credited correctly and funds stay safe.
- No double credits.
- Funds not left in exposed addresses.
- Books that match the chain.
- Fewer redesigns.
- Safer user funds.
- Faster reviews.
- Clearer plans for investors and partners.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Crypto exchanges, brokers, payment companies, fintech, trading firms

Typical users: Exchange, wallet and chain builders, architects, backend engineers, founders and compliance leads.

## Say to Claude

- “How many confirmations before crediting a deposit?”
- “Design deposit detection for my exchange.”
- “How many confirmations should I wait?”
- “Reconcile on-chain balances with my ledger.”

## What you get

- A design with parts, data and flows.
- A build order.
- A list of risks and controls.
- Code or schema sketches where useful.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Derive per-user addresses from an HD path (m/44'/60'/0'/0/i), store the index, never the key. Keep an address→user map with a unique constraint. Reuse is a privacy and attribution problem;
- Credit through the ledger (debit hot/deposit account, credit user) — never by mutating a balance.
- Track the block hash, not just the height. On reorg past a credited deposit: post a reversing transaction, never edit or delete the original.
- Not a security audit and not legal advice.
- Laws differ by country and change; check the current rules.

## Works well with

- <img src="../../../../docs/icons/exchange-ledger-accounting.svg" width="20" alt=""> [**Exchange Ledger Accounting**](../../../bvt-crypto-architecture/skills/exchange-ledger-accounting) (`exchange-ledger-accounting`): Designs and audits an exchange internal balance ledger using double-entry accounting.
- <img src="../../../../docs/icons/custody-and-key-management.svg" width="20" alt=""> [**Custody &amp; Key Management**](../../../bvt-crypto-architecture/skills/custody-and-key-management) (`custody-and-key-management`): Designs custody for exchange and treasury funds.
- <img src="../../../../docs/icons/blockchain-indexing.svg" width="20" alt=""> [**Blockchain Indexing**](../../../bvt-crypto-architecture/skills/blockchain-indexing) (`blockchain-indexing`): Indexes on-chain data for applications.

## Tips and common mistakes

- Reconcile every day and alert on any difference.
- Build the ledger first; everything else depends on it.
- Decide failure handling before the happy path.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **What about a reorg after crediting?** The guide covers holding and reversing.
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

In the Claude apps (web, desktop, phone): download [`deposit-sweeping-and-reconciliation.zip`](../../../../dist/deposit-sweeping-and-reconciliation.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
