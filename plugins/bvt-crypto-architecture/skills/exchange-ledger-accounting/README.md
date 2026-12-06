<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/exchange-ledger-accounting.svg" width="96" align="right" alt="Exchange Ledger Accounting symbol">

# Exchange Ledger Accounting

`exchange-ledger-accounting` · part of [BVT Crypto Architecture](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Designs and audits an exchange internal balance ledger using double-entry accounting.

## What it is

An exchange's internal balance ledger with double-entry accounting: balances, holds, trades, fees, deposits and withdrawals.

In the skill's own words: Designs and audits an exchange internal balance ledger using double-entry accounting. Use when modelling balances, holds and available funds, recording trades, fees, deposits and withdrawals, handling rounding and precision, or building reconciliation between the internal ledger and on-chain balances. The ledger is the source of truth and must always balance.

It is one of 19 skills in the [BVT Crypto Architecture](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

If balances are just numbers that code adds to and subtracts from, a crash or race can create or destroy money without trace.

## What it does

- **Model:** Double-entry. Every entry has a matching counter-entry. The sum of all entries per asset is zero, forever.
- **Trade settlement (one transaction):** debit taker's sold asset · credit taker's bought asset · debit maker's sold asset · credit maker's bought asset · credit feeincome from each side. Release the corresponding holds in the same transaction.
- **Invariants to test continuously:** SUM(amount) == 0 per asset across all accounts
- **Suspense account:** Any amount you cannot yet attribute (unexpected deposit, dust, failed sweep) goes to suspense — never absorbed silently and never dropped. A growing suspense balance is a bug indicator.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Model**

- **Double-entry. Every entry has a matching counter-entry. The sum of all entries per asset is zero, forever.**
- `available = total - held`. **Never store `available`** — derive it, or it will drift.

**Rules**

- **Entries are append-only.** No updates, no deletes. A correction is a new reversing transaction.
- **Every user movement has a system counterparty.** A deposit is not "balance += x"; it is debit `hot_wallet`, credit `user`.
- **One database transaction per logical transaction.** Partial writes are the failure that destroys an exchange.
- **Idempotency key on every mutating operation.** A retried deposit credit must be a no-op.
- **Integers only**, fixed scale per asset. Rounding direction is chosen once, documented, and always favours the platform's solvency (round fees up, round user credits down) — with the residual posted to a rounding account, not discarded.

**Trade settlement (one transaction)**

- debit taker's sold asset · credit taker's bought asset · debit maker's sold asset · credit maker's bought asset · credit `fee_income` from each side. Release the corresponding holds in the same transaction.

**Invariants to test continuously**

- `SUM(amount) == 0` per asset across all accounts
- no negative `available` on any user account
- `SUM(held)` equals the sum of open-order requirements
- `SUM(user total)` per asset ≤ on-chain custodied balance for that asset
- rebuilding `balances` from `entries` reproduces the stored values exactly
- Run these as a scheduled job and as a property test in CI. **A failed invariant is a P1 incident: halt withdrawals first, investigate second.**

**Suspense account**

- Any amount you cannot yet attribute (unexpected deposit, dust, failed sweep) goes to `suspense` — never absorbed silently and never dropped. A growing suspense balance is a bug indicator.

</details>

## How it works

1. You describe the system you want to build or fix.
2. Claude loads the matching guide.
3. It lays out the parts and how they talk.
4. It gives the safe build order.
5. It lists the failure cases and how to handle them.
6. It says what needs an audit or legal check.

## Use points

- Model balances
- Record a trade
- Audit the ledger
- When to use it, from the skill: Use when modelling balances, holds and available funds, recording trades, fees, deposits and withdrawals, handling rounding and precision, or building reconciliation between the internal ledger and on-chain balances.

## Help points

- Uses double-entry accounting.
- Models balances, holds, trades and fees.
- Records deposits and withdrawals.
- Makes every change traceable.
- Shows the whole system before you commit to code.
- Warns about money-losing mistakes early.
- Gives engineers and founders one picture.
- Prepares you for an audit.

## Benefit points

- Every coin is accounted for; no missing funds.
- Balances that always add up.
- A full audit trail.
- Errors found by simple sums.
- Fewer redesigns.
- Safer user funds.
- Faster reviews.
- Clearer plans for investors and partners.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Crypto exchanges, brokers, payment companies, fintech, trading firms

Typical users: Exchange, wallet and chain builders, architects, backend engineers, founders and compliance leads.

## Say to Claude

- “Design the ledger entries for a trade with fees.”
- “Design a double-entry ledger for my exchange.”
- “How do I record a trade with fees?”
- “Model a hold on an open order.”

## What you get

- A design with parts, data and flows.
- A build order.
- A list of risks and controls.
- Code or schema sketches where useful.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- available = total - held. Never store available — derive it, or it will drift.
- Entries are append-only. No updates, no deletes. A correction is a new reversing transaction.
- Integers only, fixed scale per asset. Rounding direction is chosen once, documented, and always favours the platform's solvency (round fees up, round user credits down) — with the residual posted to a rounding...
- Any amount you cannot yet attribute (unexpected deposit, dust, failed sweep) goes to suspense — never absorbed silently and never dropped. A growing suspense balance is a bug indicator.
- Not a security audit and not legal advice.
- Laws differ by country and change; check the current rules.

## Works well with

- <img src="../../../../docs/icons/matching-engine-design.svg" width="20" alt=""> [**Matching Engine Design**](../../../bvt-crypto-architecture/skills/matching-engine-design) (`matching-engine-design`): Designs and reviews an order matching engine.
- <img src="../../../../docs/icons/deposit-sweeping-and-reconciliation.svg" width="20" alt=""> [**Deposits, Sweeping &amp; Reconciliation**](../../../bvt-crypto-architecture/skills/deposit-sweeping-and-reconciliation) (`deposit-sweeping-and-reconciliation`): Implements deposit detection, crediting and sweeping for an exchange.
- <img src="../../../../docs/icons/bvtex-exchange-architecture.svg" width="20" alt=""> [**Crypto Exchange Architecture**](../../../bvt-crypto-architecture/skills/bvtex-exchange-architecture) (`bvtex-exchange-architecture`): Designs a centralized crypto exchange.

## Tips and common mistakes

- Never update a balance without a ledger entry.
- Build the ledger first; everything else depends on it.
- Decide failure handling before the happy path.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **What is double entry?** Every movement is recorded twice, out of one account and into another, so totals must match.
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

In the Claude apps (web, desktop, phone): download [`exchange-ledger-accounting.zip`](../../../../dist/exchange-ledger-accounting.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
