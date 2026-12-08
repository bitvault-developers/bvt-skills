<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/chain-relaunch-migration.svg" width="96" align="right" alt="Chain Relaunch / State Migration symbol">

# Chain Relaunch / State Migration

`chain-relaunch-migration` · part of [BVT Chain Ops](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Migrates an EVM chain's full state into a new genesis for a relaunch or security remediation.

## What it is

Moves an EVM chain's full state into a new genesis for a relaunch or security fix.

In the skill's own words: Migrates an EVM chain's full state into a new genesis for a relaunch or security remediation. Use when exporting storage from a live or dead chain, translating export keys into genesis alloc positions, measuring recovery completeness, restoring dynamic-array contents, or stripping authority from a compromised key. Verify every change on a booted test node before cutover.

It is one of 9 skills in the [BVT Chain Ops](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Sometimes a chain must restart with a new genesis, for a security fix or redesign. Every balance and contract must arrive intact.

## What it does

- **Pipeline:** Export all storage from the source chain.
- **Authority-stripping checklist:** After any key compromise, every one of these must be repointed at the timelock/multisig, and each one verified individually on the test node: token minter on every mintable token; factory minter / deployer roles
- **Governance bricking — the trap:** If timelock.queue() is onlyProposer and the proposer is the multisig, then a multisig whose owners read zero makes every timelock-owned contract permanently ungovernable — setProposer is itself onlyProposer.
- **Completeness:** Report coverage as SET membership across both keying conventions. Residual unrecoverable slots are usually string-keyed mappings whose key strings were never recorded — these are not derivable and should be listed...
- **After cutover:** Back the genesis up off-machine. A 27MB single-copy genesis on the host it runs on is not a backup.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

- Companion to `evm-storage-surgery` (slot math) and `besu-clique-ops` (cutover).

**Pipeline**

- **Export** all storage from the source chain.
- **Classify** every key: logical (`hex64(n)`) vs hashed. See `evm-storage-surgery` — this is where migrations fail.
- **Translate** to raw logical positions for the alloc.
- **Strip authority** (below) before writing, not after.
- **Fold in live balances** since the last snapshot.
- **Boot a test node**, verify by `eth_call`.
- **Cut over** with a fresh data path.

**Authority-stripping checklist**

- After any key compromise, every one of these must be repointed at the timelock/multisig, and each one verified individually on the test node:
- token `minter` on every mintable token
- factory `minter` / deployer roles
- every oracle updater
- security-module `isAdmin` sets
- KYC/registry `admin`
- **every fee destination and emission destination**
- proposer/guardian on the timelock
- …and 1 more points in this part of `SKILL.md`.

**Governance bricking — the trap**

- If `timelock.queue()` is `onlyProposer` and the proposer **is** the multisig, then a multisig whose owners read zero makes every timelock-owned contract permanently ungovernable — `setProposer` is itself `onlyProposer`. There is no on-chain recovery. This is only fixable by genesis rewrite, which is why array restoration is not optional.

**Completeness**

- Report coverage as SET membership across both keying conventions. Residual unrecoverable slots are usually **string-keyed mappings** whose key strings were never recorded — these are not derivable and should be listed explicitly as known gaps rather than papered over.

**After cutover**

- Back the genesis up **off-machine**. A 27MB single-copy genesis on the host it runs on is not a backup.
- Record sha256 and keep a gzipped copy.
- Commit recovery tooling with a README documenting the defect class; exclude the genesis itself (regenerable).

</details>

## How it works

1. You describe the job or the problem.
2. Claude loads the matching guide.
3. It gives the steps in order with the checks between them.
4. It writes the commands or config.
5. It says what to verify before and after.
6. It records what to write in the log.

## Use points

- Export state
- Build a new genesis
- Verify balances after relaunch
- When to use it, from the skill: Use when exporting storage from a live or dead chain, translating export keys into genesis alloc positions, measuring recovery completeness, restoring dynamic-array contents, or stripping authority from a compromised key.

## Help points

- Exports the full chain state.
- Builds the new genesis.
- Verifies balances and storage after the move.
- Plans the switch-over.
- Keeps calm order during an outage.
- Stops one person making an unchecked change.
- Makes rare jobs repeatable.
- Trains new operators.

## Benefit points

- A fresh start without anyone losing funds.
- No lost balances.
- A relaunch that can be verified.
- A rehearsed plan.
- Less downtime.
- Fewer human errors.
- Safer governance.
- A written history of changes.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Blockchain operators, mining pools, infrastructure teams

Typical users: Chain operators, DevOps engineers, validators, protocol developers and founders.

## Say to Claude

- “Plan a chain relaunch that keeps all balances.”
- “Plan a relaunch of my EVM chain.”
- “Export state into a new genesis.”
- “Verify balances after migration.”

## What you get

- A step-by-step plan.
- Commands and config files.
- Before-and-after checks.
- An incident or change note.

## What you need

- Tools it may use: Node.

## Rules and limits

- Never restore an original owner set verbatim if the compromised key was in it.
- If timelock.queue() is onlyProposer and the proposer is the multisig, then a multisig whose owners read zero makes every timelock-owned contract permanently ungovernable — setProposer is itself onlyProposer.
- Report coverage as SET membership across both keying conventions. Residual unrecoverable slots are usually string-keyed mappings whose key strings were never recorded — these are not derivable and should be...
- Guidance for operators; test on a copy before touching a live chain.
- Not a security audit.

## Works well with

- <img src="../../../../docs/icons/evm-storage-surgery.svg" width="20" alt=""> [**EVM Storage Surgery**](../../../bvt-smart-contracts/skills/evm-storage-surgery) (`evm-storage-surgery`): Computes and verifies EVM contract storage slots for genesis-alloc surgery and direct state edits.
- <img src="../../../../docs/icons/besu-clique-ops.svg" width="20" alt=""> [**Besu / Clique PoA Operations**](../../../bvt-chain-ops/skills/besu-clique-ops) (`besu-clique-ops`): Operates Hyperledger Besu nodes running Clique proof-of-authority consensus.
- <img src="../../../../docs/icons/bvt-governance-flow.svg" width="20" alt=""> [**Governance Flow**](../../../bvt-chain-ops/skills/bvt-governance-flow) (`bvt-governance-flow`): Executes changes through a two-of-three multisig and a 48-hour timelock.

## Tips and common mistakes

- Rehearse the full migration on a copy first.
- Practise the incident runbooks before you need them.
- Never change live state without a backup and a second person.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Will users need to do anything?** The guide covers what to tell users and exchanges.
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

In the Claude apps (web, desktop, phone): download [`chain-relaunch-migration.zip`](../../../../dist/chain-relaunch-migration.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
