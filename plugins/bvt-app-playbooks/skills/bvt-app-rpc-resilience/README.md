<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-app-rpc-resilience.svg" width="96" align="right" alt="RPC Resilience symbol">

# RPC Resilience

`bvt-app-rpc-resilience` · part of [BVT App Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Builds resilient chain connectivity for crypto apps against layer one and layer two nodes, covering endpoint failover, retry and backoff, request batching, timeouts, reorg awareness and network switching.

## What it is

Keeps chain connections reliable: backup endpoints, retry and wait, batching, timeouts and chain reorganisation awareness.

In the skill's own words: Builds resilient chain connectivity for crypto apps against layer one and layer two nodes, covering endpoint failover, retry and backoff, request batching, timeouts, reorg awareness and network switching. Use when writing or debugging RPC client code, handling node errors or timeouts, or adding a new chain endpoint to an app.

It is one of 29 skills in the [BVT App Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

An app talks to a blockchain through an RPC endpoint. When that endpoint is slow, down or behind, balances look wrong and transactions seem lost.

## What it does

- **Multiple endpoints, always:** A single RPC host is a single point of failure for the whole app. Configure an ordered list per chain (for example your L2 endpoints plus the L1 endpoints) and fail over on error, timeout, or a health check.
- **Retry policy:** Retry idempotent reads (ethcall, ethgetBalance, ethgetLogs) with exponential backoff + jitter, capped at ~3 attempts.
- **Timeouts:** Explicit per call class: reads ~5s, ethgetLogs ranges ~15s, broadcast ~20s. A hung request with no timeout freezes a UI thread's dependent state forever. Every request is abortable and is aborted on unmount/background.
- **Batching and rate limits:** Batch reads with Promise.all, but respect the node's batch limit; chunk large multicalls.
- **Chain correctness:** Assert the chain id on every connection and on reconnect. A silent network switch that serves data from the wrong chain is a fund-loss path.
- **Error mapping:** Map raw provider errors to a stable AppError union before they reach the UI. Never render could not coalesce error or a raw JSON-RPC string to a user — dump the full error object to the debug log, show a mapped message.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Multiple endpoints, always**

- A single RPC host is a single point of failure for the whole app. Configure an ordered list per chain (for example your L2 endpoints plus the L1 endpoints) and fail over on error, timeout, or a health check.
- Health: periodic `eth_blockNumber`; an endpoint more than N blocks behind the best-known height is **unhealthy even though it responds**. Silent lag is the dangerous failure — it returns stale balances with a 200.
- Sticky routing per session for consistency, but re-evaluate on failure.
- Track and surface which endpoint is in use in a debug screen.

**Retry policy**

- Retry **idempotent reads** (`eth_call`, `eth_getBalance`, `eth_getLogs`) with exponential backoff + jitter, capped at ~3 attempts.
- **Never blind-retry `eth_sendRawTransaction`.** A timeout does not mean it wasn't broadcast. Re-query by transaction hash first; only rebroadcast the *same signed transaction* — never re-sign with a new nonce on a timeout, or you double-spend the nonce.
- Distinguish transport failure (retry) from a revert (do not retry — it will revert again).

**Timeouts**

- Explicit per call class: reads ~5s, `eth_getLogs` ranges ~15s, broadcast ~20s. A hung request with no timeout freezes a UI thread's dependent state forever. Every request is abortable and is aborted on unmount/background.

**Batching and rate limits**

- Batch reads with `Promise.all`, but respect the node's batch limit; chunk large multicalls.
- For hundreds of tokens, **never issue one balance call per token.** Use a multicall aggregator, or fetch only the user's non-zero set from an indexer and lazy-load the rest on search.
- Client-side rate limiting so a screen mount can't stampede the node.

**Chain correctness**

- **Assert the chain id on every connection** and on reconnect. A silent network switch that serves data from the wrong chain is a fund-loss path.
- Include `chainId` in every cache key.
- Track block hash alongside height so a reorg is detectable (see `bvt-offline-sync`).
- Show an explicit "wrong network" state rather than rendering empty balances, which users read as "my funds are gone".

**Error mapping**

- Map raw provider errors to a stable `AppError` union before they reach the UI. Never render `could not coalesce error` or a raw JSON-RPC string to a user — dump the full error object to the debug log, show a mapped message.

</details>

## How it works

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Use points

- App shows "network error"
- Add a backup node
- Batch balance calls
- When to use it, from the skill: Use when writing or debugging RPC client code, handling node errors or timeouts, or adding a new chain endpoint to an app.

## Help points

- Adds backup endpoints with failover.
- Retries with waiting between tries.
- Batches calls and sets timeouts.
- Handles chain reorganisations.
- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- The app keeps working when a node fails.
- An app that keeps working when one provider fails.
- Correct balances.
- Fewer support tickets.
- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

App studios, fintech, crypto wallets and exchanges, SaaS

Typical users: Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Say to Claude

- “Make the wallet survive an RPC outage.”
- “Add failover RPC endpoints to my wallet.”
- “My balance flickers. Why?”
- “Handle chain reorgs in my transaction list.”

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## What you need

- Tools it may use: Node.

## Rules and limits

- Never blind-retry ethsendRawTransaction. A timeout does not mean it wasn't broadcast. Re-query by transaction hash first;
- Distinguish transport failure (retry) from a revert (do not retry — it will revert again).
- For hundreds of tokens, never issue one balance call per token. Use a multicall aggregator, or fetch only the user's non-zero set from an indexer and lazy-load the rest on search.
- Map raw provider errors to a stable AppError union before they reach the UI. Never render could not coalesce error or a raw JSON-RPC string to a user — dump the full error object to the debug log, show a...
- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/blockchain-indexing.svg" width="20" alt=""> [**Blockchain Indexing**](../../../bvt-crypto-architecture/skills/blockchain-indexing) (`blockchain-indexing`): Indexes on-chain data for applications.
- <img src="../../../../docs/icons/bvt-app-state-management.svg" width="20" alt=""> [**App State Management**](../../../bvt-app-playbooks/skills/bvt-app-state-management) (`bvt-app-state-management`): Structures client state for crypto apps — server and chain state via a query cache, ephemeral UI state locally, and persisted user state in encrypted…
- <img src="../../../../docs/icons/ethers-v6-conventions.svg" width="20" alt=""> [**ethers.js v6 Conventions**](../../../bvt-smart-contracts/skills/ethers-v6-conventions) (`ethers-v6-conventions`): Writes correct ethers.js v6 code and diagnoses EVM transaction failures.

## Tips and common mistakes

- Never treat one confirmation as final.
- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **What is a reorg?** The chain replaces recent blocks; a transaction can move or vanish for a moment.
- **Only for crypto apps?** No. Many playbooks fit any app; the examples come from wallets and exchanges.
- **Which frameworks?** Mainly React Native with Expo, Tauri for desktop, React for web, and Chrome extensions.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../../../LICENSE). Any outside tool it uses keeps its own licence.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-app-playbooks@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`bvt-app-rpc-resilience.zip`](../../../../dist/bvt-app-rpc-resilience.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
