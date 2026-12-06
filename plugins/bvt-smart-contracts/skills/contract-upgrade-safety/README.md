<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/contract-upgrade-safety.svg" width="96" align="right" alt="Contract Upgrade Safety symbol">

# Contract Upgrade Safety

`contract-upgrade-safety` · part of [BVT Smart Contracts](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Validates that a Solidity contract upgrade preserves storage layout.

## What it is

Checks that a contract upgrade keeps the storage layout intact.

In the skill's own words: Validates that a Solidity contract upgrade preserves storage layout. Use when modifying an already-deployed contract, adding state variables, reordering or removing fields, changing struct packing, or choosing between UUPS, transparent and non-upgradeable patterns. Deployed bytecode is often an older build than the current source, so layouts must be confirmed against the chain rather than the repository.

It is one of 7 skills in the [BVT Smart Contracts](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

An upgradeable contract keeps its data while its code changes. If the new code arranges variables differently, balances are read from the wrong place.

## What it does

- **The rule:** An upgrade may append state variables. It may not reorder, remove, retype, or repack existing ones.
- **Illegal without a migration:** inserting a variable before an existing one
- **Storage gaps:** Every upgradeable base contract gets uint256[50] private gap;. When adding a variable to that base, decrement the gap by the number of slots consumed in the same change.
- **Verify against the chain, not the repo:** all-layouts.json reflects current SOURCE. The deployed contract may be an older build.
- **Pattern choice:** Non-upgradeable — default for anything that can be redeployed and re-pointed.
- **Pre-upgrade checklist:** [ ] Layout diffed old vs new, appends only

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**The rule**

- An upgrade may **append** state variables. It may not reorder, remove, retype, or repack existing ones.

**Illegal without a migration**

- inserting a variable before an existing one
- deleting a variable (leaves the slot occupied; the next append collides)
- changing a type's size (`uint128` → `uint256` breaks packing of its neighbours)
- changing inheritance order (changes base-contract slot ordering)
- adding a variable to a base contract without a reserved gap

**Storage gaps**

- Every upgradeable base contract gets `uint256[50] private __gap;`. When adding a variable to that base, **decrement the gap by the number of slots consumed** in the same change.

**Verify against the chain, not the repo**

- `all-layouts.json` reflects current SOURCE. The deployed contract may be an older build.
- Fetch deployed bytecode; compare **FULL keccak hashes**, never metadata-stripped prefixes — a stripped prefix once falsely matched two different 2074-byte contracts.
- If the hash does not match any build, locate fields empirically (scan slots for known values) and confirm by `eth_call`.
- Prefer `contracts/` over any `_unused_contracts/` when resolving source.

**Pattern choice**

- **Non-upgradeable** — default for anything that can be redeployed and re-pointed.
- **UUPS** — cheaper; upgrade logic lives in the implementation, so a bad implementation can brick upgradeability. Always keep an authorised upgrade path tested.
- **Transparent** — heavier, upgrade logic in the proxy, harder to brick.
- **Diamond** — only with a strong reason; the complexity cost is real.

**Pre-upgrade checklist**

- [ ] Layout diffed old vs new, appends only
- [ ] Gaps decremented
- [ ] Initialiser cannot be re-run (`reinitializer` version bumped)
- [ ] Implementation constructor `_disableInitializers()`
- [ ] Upgrade goes through the timelock
- [ ] Upgrade rehearsed against a fork before mainnet

</details>

## How it works

1. You share the contract, code or error.
2. Claude loads the matching guide.
3. It runs the checks the guide lists.
4. It explains what is wrong and why.
5. It writes the fix.
6. It lists what to test on a test network.

## Use points

- Add a variable to a deployed contract
- Reorder fields
- Plan an upgrade
- When to use it, from the skill: Use when modifying an already-deployed contract, adding state variables, reordering or removing fields, changing struct packing, or choosing between UUPS, transparent and non-upgradeable patterns.

## Help points

- Compares storage layout before and after.
- Checks initialisers.
- Checks upgrade permissions.
- Lists tests to run.
- Catches upgrade and storage mistakes before they go on-chain.
- Explains confusing wallet errors.
- Prepares a contract for a paid audit.
- Keeps code on current standards.

## Benefit points

- Prevents upgrades that silently corrupt balances.
- Upgrades that keep user data.
- No bricked contracts.
- Confidence before signing.
- Fewer failed transactions.
- Safer upgrades.
- Shorter audits.
- Happier users.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Blockchain projects, DeFi, token issuers, auditors

Typical users: Solidity developers, wallet and extension developers, dapp front-end developers and auditors.

## Say to Claude

- “Is this upgrade storage-safe?”
- “Compare the layout of V1 and V2.”
- “Review my upgrade plan.”

## What you get

- A diagnosis in simple words.
- Fixed code.
- A checklist or ranked report.
- Test steps.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Fetch deployed bytecode; compare FULL keccak hashes, never metadata-stripped prefixes — a stripped prefix once falsely matched two different 2074-byte contracts.
- Diamond — only with a strong reason; the complexity cost is real.
- [ ] Layout diffed old vs new, appends only
- Not a replacement for a professional audit.
- Always test on a test network first.

## Works well with

- <img src="../../../../docs/icons/evm-storage-surgery.svg" width="20" alt=""> [**EVM Storage Surgery**](../../../bvt-smart-contracts/skills/evm-storage-surgery) (`evm-storage-surgery`): Computes and verifies EVM contract storage slots for genesis-alloc surgery and direct state edits.
- <img src="../../../../docs/icons/openzeppelin.svg" width="20" alt=""> [**OpenZeppelin Contracts**](../../../bvt-skill-loaders/skills/openzeppelin) (`openzeppelin`): OpenZeppelin's official skills for secure smart contracts: set up Solidity projects with OpenZeppelin Contracts, write secure contracts, and plan…
- <img src="../../../../docs/icons/bvt-governance-flow.svg" width="20" alt=""> [**Governance Flow**](../../../bvt-chain-ops/skills/bvt-governance-flow) (`bvt-governance-flow`): Executes changes through a two-of-three multisig and a 48-hour timelock.

## Tips and common mistakes

- Only add new variables at the end.
- Share the exact error text and the transaction hash.
- Check storage layout before every upgrade, even small ones.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **What is a proxy?** A contract that keeps the data and forwards calls to replaceable code.
- **Is this an audit?** No. It is a pre-audit review that makes a real audit faster.
- **Which chains?** Any EVM chain.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../../../LICENSE). Any outside tool it uses keeps its own licence.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-smart-contracts@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`contract-upgrade-safety.zip`](../../../../dist/contract-upgrade-safety.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
