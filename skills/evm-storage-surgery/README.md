<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/evm-storage-surgery.svg" width="96" align="right" alt="EVM Storage Surgery symbol">

# EVM Storage Surgery

`evm-storage-surgery` · part of [BVT Smart Contracts](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Computes and verifies EVM contract storage slots for genesis-alloc surgery and direct state edits.

## What it is

Computes and verifies contract storage slots for genesis edits and direct state changes.

In the skill's own words: Computes and verifies EVM contract storage slots for genesis-alloc surgery and direct state edits. Use when writing genesis.json storage overrides, computing slots for mappings, dynamic arrays, nested structs or packed variables, reading solc storage-layout JSON, or verifying slots empirically via ethgetStorageAt and ethcall on a Besu node. Encodes that storage layouts are only a hint and every slot must be confirmed against a booted test node before committing.

It is one of 7 skills in the [BVT Smart Contracts](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Editing contract storage directly, for a genesis file or a fix, needs exact slot numbers. One wrong slot corrupts state.

## What it does

- **The one rule:** Look up by hash, write by logical position. Export files and ethgetStorageAt give you HASHED keys. Genesis alloc storage keys must be RAW LOGICAL positions — Besu hashes whatever it is given.
- **Slot computation:** slotsPerElement = numberOfBytes(elementType) / 32, read from the types map in solc's all-layouts.json.
- **Non-negotiables:** Layouts are only a hint. all-layouts.json comes from current SOURCE; deployed bytecode is often an older build.
- **Mixed keying — the defect class to watch for:** State export files use two keying conventions at once: simple slots under LOGICAL keys hex64(n), array and mapping data under HASHED keys.
- **Layout-free audit (works with no source mapping):** For any contract: treat each low slot's value as a candidate array length, compute the element positions, hash them, and check whether the export contains them. Real arrays hit.
- **Measuring completeness:** Measure by SET membership across BOTH keying conventions. Count-based and hashed-only metrics have each produced wildly wrong answers on the same data (one reported 37.99% when the truth was 99.85%).
- **Workflow:** Dump storage; classify every key as logical or hashed.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**The one rule**

- **Look up by hash, write by logical position.** Export files and `eth_getStorageAt` give you HASHED keys. Genesis `alloc` storage keys must be RAW LOGICAL positions — Besu hashes whatever it is given. Mixing these up silently drops data.

**Slot computation**

- **simple var #n:** `n`
- **mapping(k =&gt; v) value:** keccak256(pad32(key) ++ pad32(slot))
- **dynamic array element i:** keccak256(pad32(slot)) + i — **one hash, not two**
- **struct member at offset M of a mapping value:** `keccak256(logical_base + M)` — a **fresh hash per member**
- **mapping of arrays:** `mapPos = keccak256(pad32(key) ++ pad32(slot))` holds the **LENGTH**; elements at `keccak256(pad32(mapPos)) + i`
- `slotsPerElement = numberOfBytes(elementType) / 32`, read from the `types` map in solc's `all-layouts.json`.

**Non-negotiables**

- **Layouts are only a hint.** `all-layouts.json` comes from current SOURCE; deployed bytecode is often an older build. Locate a field empirically: scan slots 0..30 for a known value, then confirm with `eth_call` on a booted test node. (A real case: `minter` was at slot 5 on-chain while the layout said slot 8 — the most severe exposure in a remediation went unfixed until a test node exposed it.)
- **Check `offset` for packed structs.** Two fields can share one word. A whole-word overwrite silently disabled 16 live fee configs in one incident.
- **Zero values are never stored.** An absent slot correctly reads zero. Do not "fix" a missing slot that should be zero.
- **Never truncate values when dumping storage.**
- **Skipping an array element requires zeroing the length**, or a phantom entry remains.
- **Compute selectors with `ethers.id`, never by hand.**

**Mixed keying — the defect class to watch for**

- State export files use **two keying conventions at once**: simple slots under LOGICAL keys `hex64(n)`, array and mapping data under HASHED keys. A migration that copies logical keys straight through is correct for simple slots and **silently skips everything hashed**. Symptom: contracts load but every array is empty — bridges with no validators, registries with no entries, multisigs with owners that read zero.

**Layout-free audit (works with no source mapping)**

- For any contract: treat each low slot's value as a candidate array length, compute the element positions, hash them, and check whether the export contains them. Real arrays hit. False positives (`86400`, `ReentrancyGuard._status == 1`, bps values) do not.

**Measuring completeness**

- Measure by **SET membership across BOTH keying conventions**. Count-based and hashed-only metrics have each produced wildly wrong answers on the same data (one reported 37.99% when the truth was 99.85%). **Trust `eth_call` over any derived statistic.** Treat a metric that contradicts a documented prior result as suspect until re-derived.

**Workflow**

- Dump storage; classify every key as logical or hashed.
- Build the logical→value map (recovery rule above).
- Write the alloc with logical keys.
- Boot a **test node on a spare port with `--p2p-enabled=false`** and a temp data dir.
- Verify each changed field by `eth_call`, not by inspection.
- Only then cut over production.

</details>

## How it works

1. You share the contract, code or error.
2. Claude loads the matching guide.
3. It runs the checks the guide lists.
4. It explains what is wrong and why.
5. It writes the fix.
6. It lists what to test on a test network.

## Use points

- Write genesis storage overrides
- Find the slot of a mapping value
- When to use it, from the skill: Use when writing genesis.

## Help points

- Computes slots for variables, mappings and arrays.
- Verifies them against a live node.
- Prepares genesis edits.
- Checks the result.
- Catches upgrade and storage mistakes before they go on-chain.
- Explains confusing wallet errors.
- Prepares a contract for a paid audit.
- Keeps code on current standards.

## Benefit points

- Exact state edits with proof they are correct.
- Exact state edits.
- Verified before use.
- Safer migrations.
- Fewer failed transactions.
- Safer upgrades.
- Shorter audits.
- Happier users.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Blockchain projects, DeFi, token issuers, auditors

Typical users: Solidity developers, wallet and extension developers, dapp front-end developers and auditors.

## Say to Claude

- “Compute the storage slot for this balance.”
- “Compute the storage slot of this mapping entry.”
- “Prepare a genesis storage edit for this balance.”
- “Verify this slot on my node.”

## What you get

- A diagnosis in simple words.
- Fixed code.
- A checklist or ranked report.
- Test steps.

## What you need

- Tools it may use: Node.

## Rules and limits

- Layouts are only a hint. all-layouts.json comes from current SOURCE; deployed bytecode is often an older build.
- Zero values are never stored. An absent slot correctly reads zero. Do not "fix" a missing slot that should be zero.
- Never truncate values when dumping storage.
- Compute selectors with ethers.id, never by hand.
- Not a replacement for a professional audit.
- Always test on a test network first.

## Works well with

- <img src="../../../../docs/icons/chain-relaunch-migration.svg" width="20" alt=""> [**Chain Relaunch / State Migration**](../../../bvt-chain-ops/skills/chain-relaunch-migration) (`chain-relaunch-migration`): Migrates an EVM chain's full state into a new genesis for a relaunch or security remediation.
- <img src="../../../../docs/icons/contract-upgrade-safety.svg" width="20" alt=""> [**Contract Upgrade Safety**](../../../bvt-smart-contracts/skills/contract-upgrade-safety) (`contract-upgrade-safety`): Validates that a Solidity contract upgrade preserves storage layout.
- <img src="../../../../docs/icons/besu-clique-ops.svg" width="20" alt=""> [**Besu / Clique PoA Operations**](../../../bvt-chain-ops/skills/besu-clique-ops) (`besu-clique-ops`): Operates Hyperledger Besu nodes running Clique proof-of-authority consensus.

## Tips and common mistakes

- Always read the slot back and compare.
- Share the exact error text and the transaction hash.
- Check storage layout before every upgrade, even small ones.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **When is this needed?** For genesis files, migrations and emergency fixes.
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

In the Claude apps (web, desktop, phone): download [`evm-storage-surgery.zip`](../../../../dist/evm-storage-surgery.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
