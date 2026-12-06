<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/blockchain-indexing.svg" width="96" align="right" alt="Blockchain Indexing symbol">

# Blockchain Indexing

`blockchain-indexing` · part of [BVT Crypto Architecture](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Indexes on-chain data for applications.

## What it is

Indexes on-chain data for apps: backfilling events, batching calls, schema design and chain reorganisations.

In the skill's own words: Indexes on-chain data for applications. Use when backfilling event logs, batching RPC calls, choosing between a custom indexer and a hosted indexing service, designing the indexed schema, handling reorganisations with idempotent upserts, or tracking indexer lag.

It is one of 19 skills in the [BVT Crypto Architecture](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Apps need history, such as all transfers of one address, and a chain node cannot answer that quickly. An indexer copies chain data into a searchable database.

## What it does

- **Backfill:** Chunk by block range (start ~2,000 blocks, adapt down on provider errors). Checkpoint after every chunk so a crash resumes rather than restarts.
- **Idempotency:** Primary key (blockhash, txhash, logindex). Every write is an upsert. Then a replay of any range is harmless, which is what makes reorg recovery and backfill restarts safe.
- **Reorgs:** Store blockhash on every derived row. On a parent-hash mismatch at the tip: delete rows for the orphaned block hashes, reset the checkpoint to the fork point, re-ingest.
- **RPC efficiency:** Batch JSON-RPC requests; respect the node's batch size limit.
- **Custom indexer vs hosted (The Graph):** Custom when: you control the chain, need arbitrary schema, or need sub-second freshness.
- **Monitoring:** Expose: indexed height, tip height, lag, rows written per minute, error rate by type, last checkpoint age. Alert on lag and on a stalled checkpoint. These two catch nearly every indexer failure.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Backfill**

- Chunk by block range (start ~2,000 blocks, adapt down on provider errors). Checkpoint after every chunk so a crash resumes rather than restarts. Run backfill and tip-following as separate workers writing through the same upsert path.
- `eth_getLogs` limits vary by provider — handle "too many results" by halving the range and retrying, not by failing the job.

**Idempotency**

- Primary key `(block_hash, tx_hash, log_index)`. Every write is an upsert. Then a replay of any range is harmless, which is what makes reorg recovery and backfill restarts safe.

**Reorgs**

- Store `block_hash` on every derived row. On a parent-hash mismatch at the tip: delete rows for the orphaned block hashes, reset the checkpoint to the fork point, re-ingest. Wait N confirmations before treating derived aggregates as final.

**RPC efficiency**

- Batch JSON-RPC requests; respect the node's batch size limit.
- Filter server-side by topic and address — never fetch all logs and filter in the client.
- Cache immutable data (blocks below the reorg horizon, contract ABIs, token metadata) aggressively.
- On a self-hosted node, indexing load competes with user RPC traffic — run a dedicated node for the indexer if it matters.

**Custom indexer vs hosted (The Graph)**

- Custom when: you control the chain, need arbitrary schema, or need sub-second freshness. Hosted when: standard EVM patterns, you want to avoid running infrastructure, and a subgraph's latency is acceptable. A custom chain generally needs a custom indexer — a hosted service must support the chain at all.

**Monitoring**

- Expose: indexed height, tip height, **lag**, rows written per minute, error rate by type, last checkpoint age. Alert on lag and on a stalled checkpoint. These two catch nearly every indexer failure.

</details>

## How it works

1. You describe the system you want to build or fix.
2. Claude loads the matching guide.
3. It lays out the parts and how they talk.
4. It gives the safe build order.
5. It lists the failure cases and how to handle them.
6. It says what needs an audit or legal check.

## Use points

- Build a transaction history service
- Index token transfers
- When to use it, from the skill: Use when backfilling event logs, batching RPC calls, choosing between a custom indexer and a hosted indexing service, designing the indexed schema, handling reorganisations with idempotent upserts, or tracking indexer lag.

## Help points

- Backfills past events.
- Batches calls to the node.
- Designs the database schema.
- Handles chain reorganisations.
- Shows the whole system before you commit to code.
- Warns about money-losing mistakes early.
- Gives engineers and founders one picture.
- Prepares you for an audit.

## Benefit points

- Fast app screens instead of slow chain queries.
- Fast history screens.
- Less load on nodes.
- Data you can query.
- Fewer redesigns.
- Safer user funds.
- Faster reviews.
- Clearer plans for investors and partners.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Blockchain operators, mining pools, infrastructure teams

Typical users: Exchange, wallet and chain builders, architects, backend engineers, founders and compliance leads.

## Say to Claude

- “Index all transfers of this token.”
- “Index all Transfer events of my token.”
- “Design the schema for my indexer.”
- “Handle reorgs in my indexer.”

## What you get

- A design with parts, data and flows.
- A build order.
- A list of risks and controls.
- Code or schema sketches where useful.

## What you need

- Tools it may use: Node.

## Rules and limits

- Filter server-side by topic and address — never fetch all logs and filter in the client.
- Not a security audit and not legal advice.
- Laws differ by country and change; check the current rules.

## Works well with

- <img src="../../../../docs/icons/block-explorer-architecture.svg" width="20" alt=""> [**Block Explorer Architecture**](../../../bvt-crypto-architecture/skills/block-explorer-architecture) (`block-explorer-architecture`): Builds a block explorer for a proof-of-work UTXO chain and an EVM chain.
- <img src="../../../../docs/icons/bvt-app-rpc-resilience.svg" width="20" alt=""> [**RPC Resilience**](../../../bvt-app-playbooks/skills/bvt-app-rpc-resilience) (`bvt-app-rpc-resilience`): Builds resilient chain connectivity for crypto apps against layer one and layer two nodes, covering endpoint failover, retry and backoff, request…
- <img src="../../../../docs/icons/deposit-sweeping-and-reconciliation.svg" width="20" alt=""> [**Deposits, Sweeping &amp; Reconciliation**](../../../bvt-crypto-architecture/skills/deposit-sweeping-and-reconciliation) (`deposit-sweeping-and-reconciliation`): Implements deposit detection, crediting and sweeping for an exchange.

## Tips and common mistakes

- Store block hashes so a reorg can be detected.
- Build the ledger first; everything else depends on it.
- Decide failure handling before the happy path.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Can I use a hosted indexer?** Yes; the guide explains when to run your own.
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

In the Claude apps (web, desktop, phone): download [`blockchain-indexing.zip`](../../../../dist/blockchain-indexing.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
