<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/block-explorer-architecture.svg" width="96" align="right" alt="Block Explorer Architecture symbol">

# Block Explorer Architecture

`block-explorer-architecture` · part of [BVT Crypto Architecture](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Builds a block explorer for a proof-of-work UTXO chain and an EVM chain.

## What it is

Builds a block explorer for a proof-of-work chain and an EVM chain: ingestion, pages and contract verification.

In the skill's own words: Builds a block explorer for a proof-of-work UTXO chain and an EVM chain. Use when designing the ingestion pipeline, block, transaction, address and token pages, contract verification and source display, search, rich lists, or handling chain reorganisations in indexed data.

It is one of 19 skills in the [BVT Crypto Architecture](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

A chain without a public explorer is hard to trust: nobody can check a transaction or a balance.

## What it does

- **Ingestion:** Tip follower + backfill worker, both writing through the same idempotent upsert path.
- **Schema (minimum):** blocks · transactions · logs · addresses · tokentransfers · contracts · balancessnapshot.
- **Pages:** Block — height, hash, timestamp, miner/validator, tx count, gas used, size, parent link
- **Search:** One box resolving: block height · block hash · tx hash · address · ENS-style name · token symbol. Route by shape (length, prefix) before querying.
- **Contract verification:** Accept source + compiler version + optimisation settings + constructor args; compile and compare full bytecode, not a metadata-stripped prefix.
- **For a UTXO chain:** Model inputs and outputs explicitly; address balance is derived from unspent outputs. Show the coinbase and its maturity. Multi-algorithm chains should display which algorithm sealed each block and per-algo difficulty.
- **Operational:** Track indexer lag (tip height − indexed height) and alert on it. An explorer silently 3,000 blocks behind is worse than one that is visibly down.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Ingestion**

- Tip follower + backfill worker, both writing through the same idempotent upsert path.
- Store **block hash and parent hash**, not just height.
- Detect a reorg by parent-hash mismatch; roll back affected rows to the fork point, then re-ingest. Mark rows with the block hash so rollback is a delete-by-hash, not a heuristic.
- Checkpoint the backfill so an interrupted run resumes.
- Idempotent by `(block_hash, tx_hash, log_index)`.

**Schema (minimum)**

- `blocks` · `transactions` · `logs` · `addresses` · `token_transfers` · `contracts` · `balances_snapshot`. Index on: block number, tx hash, address (from/to), token address + holder, log topic0.

**Pages**

- **Block** — height, hash, timestamp, miner/validator, tx count, gas used, size, parent link
- **Transaction** — status, from/to, value, fee, gas, nonce, input decoded against the ABI, event logs decoded, internal transfers
- **Address** — balance, token balances, tx list paginated, contract tab if code exists
- **Token** — supply, holders, transfers, decimals, metadata
- **Contract** — verified source, ABI, read/write tabs
- Rich list, top tokens, search

**Search**

- One box resolving: block height · block hash · tx hash · address · ENS-style name · token symbol. Route by shape (length, prefix) before querying.

**Contract verification**

- Accept source + compiler version + optimisation settings + constructor args; compile and compare **full bytecode**, not a metadata-stripped prefix. Store the source, the ABI and the compiler settings together so the read/write tabs work.

**For a UTXO chain**

- Model inputs and outputs explicitly; address balance is derived from unspent outputs. Show the coinbase and its maturity. Multi-algorithm chains should display which algorithm sealed each block and per-algo difficulty.

**Operational**

- Track indexer lag (tip height − indexed height) and alert on it. An explorer silently 3,000 blocks behind is worse than one that is visibly down.

</details>

## How it works

1. You describe the system you want to build or fix.
2. Claude loads the matching guide.
3. It lays out the parts and how they talk.
4. It gives the safe build order.
5. It lists the failure cases and how to handle them.
6. It says what needs an audit or legal check.

## Use points

- Plan an explorer
- Add a token page
- Add contract verification
- When to use it, from the skill: Use when designing the ingestion pipeline, block, transaction, address and token pages, contract verification and source display, search, rich lists, or handling chain reorganisations in indexed data.

## Help points

- Plans how blocks are read into a database.
- Designs block, transaction, address and token pages.
- Covers contract verification.
- Handles both a proof-of-work chain and an EVM chain.
- Shows the whole system before you commit to code.
- Warns about money-losing mistakes early.
- Gives engineers and founders one picture.
- Prepares you for an audit.

## Benefit points

- Users can verify everything themselves.
- Transparency for users and exchanges.
- A requirement for many listings.
- Easier support.
- Fewer redesigns.
- Safer user funds.
- Faster reviews.
- Clearer plans for investors and partners.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Blockchain operators, mining pools, infrastructure teams

Typical users: Exchange, wallet and chain builders, architects, backend engineers, founders and compliance leads.

## Say to Claude

- “Design the data pipeline for a block explorer.”
- “Design a block explorer for my chain.”
- “How do I verify contracts in my explorer?”
- “My explorer is behind the chain. Why?”

## What you get

- A design with parts, data and flows.
- A build order.
- A list of risks and controls.
- Code or schema sketches where useful.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Not a security audit and not legal advice.
- Laws differ by country and change; check the current rules.

## Works well with

- <img src="../../../../docs/icons/blockchain-indexing.svg" width="20" alt=""> [**Blockchain Indexing**](../../../bvt-crypto-architecture/skills/blockchain-indexing) (`blockchain-indexing`): Indexes on-chain data for applications.
- <img src="../../../../docs/icons/token-listing-metadata.svg" width="20" alt=""> [**Token Listing &amp; Metadata**](../../../bvt-crypto-architecture/skills/token-listing-metadata) (`token-listing-metadata`): Prepares token metadata and listing submissions.
- <img src="../../../../docs/icons/bvt-l1-pow-ops.svg" width="20" alt=""> [**L1 (PoW, multi-algo) Operations**](../../../bvt-chain-ops/skills/bvt-l1-pow-ops) (`bvt-l1-pow-ops`): Operates a proof-of-work L1 forked from Bitcoin or DigiByte, including multi-algorithm consensus.

## Tips and common mistakes

- Plan for chain reorganisations from the start.
- Build the ledger first; everything else depends on it.
- Decide failure handling before the happy path.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Build or use an existing explorer?** The guide compares both paths.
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

In the Claude apps (web, desktop, phone): download [`block-explorer-architecture.zip`](../../../../dist/block-explorer-architecture.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
