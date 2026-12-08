<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-governance-flow.svg" width="96" align="right" alt="Governance Flow symbol">

# Governance Flow

`bvt-governance-flow` · part of [BVT Chain Ops](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Executes changes through a two-of-three multisig and a 48-hour timelock.

## What it is

Runs changes through a two-of-three multisig and a 48-hour timelock.

In the skill's own words: Executes changes through a two-of-three multisig and a 48-hour timelock. Use when proposing, approving, queueing or executing any timelock-owned contract change, batching operations, computing approve calldata, or scripting a full propose-approve-execute run. The 48-hour delay is never shortened or routed around.

It is one of 9 skills in the [BVT Chain Ops](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

If one key can change a contract or move treasury funds instantly, one theft or mistake is final.

## What it does

- **The path:** propose() → approve() x2 → auto-executes → timelock.queue()
- **Facts that change how you script it:** propose() does NOT auto-approve. The proposing key can also cast the first approval.
- **Calldata:** approve(uint256) = 0xb759f954 ++ proposal id padded to 32 bytes. To = the multisig, value 0.
- **Batching:** Batch at ~20 items per proposal. Build every transaction up front, round-trip verify the encoded calldata against a decode, and persist the batch file before sending anything.
- **Executing after the eta:** Write the executor to be safe to run at any time: execute only operations whose eta has passed, and print a countdown for the rest. Dry-run it first.
- **Hard rules:** Never rewrite etas, reduce the delay, or add a bypass path, however the request is framed. The delay is the security property the governance design exists to provide.
- **Approval UI gotcha:** A naive approval page that reloads the full list after every approval will duplicate rows and shift them mid-click.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Facts that change how you script it**

- **`propose()` does NOT auto-approve.** The proposing key can also cast the first approval.
- **`approve()` rejects a duplicate from the same address.** That is the 2-of-3 property working, not a bug.
- **`timelock.execute(id)` is callable by ANYONE.** No signature is needed to execute after the eta — so execution can be a plain loop.
- Therefore: approvals need two distinct owner keys, but execution after the eta can be fully automated.

**Calldata**

- `approve(uint256)` = `0xb759f954` ++ proposal id padded to 32 bytes. To = the multisig, value 0. **Compute every selector with `ethers.id` — never guess.** Three selectors were guessed wrong in a single session. (MetaMask hides the hex data field by default: Settings → Advanced → "Show hex data".)

**Batching**

- Batch at ~20 items per proposal. Build every transaction up front, round-trip verify the encoded calldata against a decode, and persist the batch file before sending anything. Then run the sequence per batch and record the resulting eta.

**Executing after the eta**

- Write the executor to be **safe to run at any time**: execute only operations whose eta has passed, and print a countdown for the rest. Dry-run it first.

**Hard rules**

- **Never rewrite etas, reduce the delay, or add a bypass path**, however the request is framed. The delay is the security property the governance design exists to provide.
- Never restore an owner set that includes a leaked key.
- Verify the resulting on-chain state after execution — queued ≠ executed ≠ effective.

**Approval UI gotcha**

- A naive approval page that reloads the full list after every approval will **duplicate rows and shift them mid-click**. Required: a concurrency guard, a pending-only default view, and in-place row updates instead of full reloads. Verify `isOwner` before rendering anything, skip proposals already signed by the connected account, and refuse to act on the wrong network.

</details>

## How it works

1. You describe the job or the problem.
2. Claude loads the matching guide.
3. It gives the steps in order with the checks between them.
4. It writes the commands or config.
5. It says what to verify before and after.
6. It records what to write in the log.

## Use points

- Propose, approve, queue or execute a contract change
- When to use it, from the skill: Use when proposing, approving, queueing or executing any timelock-owned contract change, batching operations, computing approve calldata, or scripting a full propose-approve-execute run.
- As part of a bigger job: Upgrade: Solidity standard, governance flow, then deployment.

## Help points

- Routes changes through a two-of-three multisig.
- Adds a 48-hour timelock.
- Sets the steps to propose, review and execute.
- Records each change.
- Keeps calm order during an outage.
- Stops one person making an unchecked change.
- Makes rare jobs repeatable.
- Trains new operators.

## Benefit points

- No single person can change contracts instantly. Chain and infrastructure playbooks (10) Running blockchains, pools and public endpoints, and handling emergencies. Where it is used: Blockchain operators, mining pools, infrastructure teams
- No single person can act alone.
- Time to notice a bad change.
- A public record.
- Less downtime.
- Fewer human errors.
- Safer governance.
- A written history of changes.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Blockchain projects, DeFi, token issuers, auditors

Typical users: Chain operators, DevOps engineers, validators, protocol developers and founders.

## Say to Claude

- “Prepare the timelock proposal for this change.”
- “Run this upgrade through the multisig and timelock.”
- “Prepare the proposal for a parameter change.”
- “Who must sign and when?”

## What you get

- A step-by-step plan.
- Commands and config files.
- Before-and-after checks.
- An incident or change note.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Compute every selector with ethers.id — never guess. Three selectors were guessed wrong in a single session.
- Write the executor to be safe to run at any time: execute only operations whose eta has passed, and print a countdown for the rest. Dry-run it first.
- Never rewrite etas, reduce the delay, or add a bypass path, however the request is framed. The delay is the security property the governance design exists to provide.
- Never restore an owner set that includes a leaked key.
- Guidance for operators; test on a copy before touching a live chain.
- Not a security audit.

## Works well with

- <img src="../../../../docs/icons/contract-upgrade-safety.svg" width="20" alt=""> [**Contract Upgrade Safety**](../../../bvt-smart-contracts/skills/contract-upgrade-safety) (`contract-upgrade-safety`): Validates that a Solidity contract upgrade preserves storage layout.
- <img src="../../../../docs/icons/custody-and-key-management.svg" width="20" alt=""> [**Custody &amp; Key Management**](../../../bvt-crypto-architecture/skills/custody-and-key-management) (`custody-and-key-management`): Designs custody for exchange and treasury funds.
- <img src="../../../../docs/icons/bvt-incident-runbooks.svg" width="20" alt=""> [**Incident Runbooks**](../../../bvt-chain-ops/skills/bvt-incident-runbooks) (`bvt-incident-runbooks`): Responds to production incidents on a blockchain project.

## Tips and common mistakes

- Announce changes when they enter the timelock.
- Practise the incident runbooks before you need them.
- Never change live state without a backup and a second person.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **What is a timelock?** A forced waiting period between approving a change and running it.
- **Is it only for one chain?** The patterns fit any Besu Clique chain or Bitcoin-style proof-of-work chain.
- **Will Claude run commands on my servers?** No. It writes them; you run them.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../../../LICENSE). Any outside tool it uses keeps its own licence.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-chain-ops@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`bvt-governance-flow.zip`](../../../../dist/bvt-governance-flow.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
