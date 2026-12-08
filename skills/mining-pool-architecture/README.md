<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/mining-pool-architecture.svg" width="96" align="right" alt="Mining Pool Architecture symbol">

# Mining Pool Architecture

`mining-pool-architecture` · part of [BVT Crypto Architecture](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Designs and operates a cryptocurrency mining pool.

## What it is

Designs and runs a mining pool: Stratum protocol, jobs, share checks, variable difficulty and reward schemes (PPLNS, PPS).

In the skill's own words: Designs and operates a cryptocurrency mining pool. Use when implementing the Stratum protocol, job distribution and share validation, variable difficulty, reward schemes such as PPLNS, PPS and proportional, payout batching and thresholds, orphan and stale share handling, or a pool admin dashboard. Covers multi-algorithm pools where each algorithm carries its own difficulty.

It is one of 19 skills in the [BVT Crypto Architecture](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Miners join a pool to earn steadily. The pool must hand out work, check it and pay fairly, or miners leave.

## What it does

- **Stratum:** V1 methods: mining.subscribe · mining.authorize · mining.notify (job) · mining.submit (share) · mining.setdifficulty · mining.setextranonce.
- **Job flow:** Poll the node (getblocktemplate) or take a block-notify push.
- **Share validation — reject reasons to track separately:** duplicate · stale (old job) · low difficulty · invalid job id · unauthorised worker · bad extranonce.
- **Vardiff:** Target a fixed share submission rate per worker (commonly ~1 share / 5–20s). Adjust gradually with a retarget window; clamp min/max. Too low floods the pool; too high makes small miners' income lumpy and unverifiable.
- **Multi-algorithm:** Each algorithm has its own difficulty, its own job stream, and usually its own port. Track hashrate, share rate and luck per algorithm. Do not average difficulty across algorithms in reporting — it is meaningless.
- **Reward schemes:** Start with PPLNS unless you can fund a PPS buffer and model ruin risk.
- **Payouts:** Batch on a threshold and/or a schedule; never one transaction per share.
- **Admin dashboard:** Pool hashrate (per algo), active workers, share/reject rates by reason, block finds with luck %, orphan rate, pending vs paid balances, node health and height vs peers.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Stratum**

- V1 methods: `mining.subscribe` · `mining.authorize` · `mining.notify` (job) · `mining.submit` (share) · `mining.set_difficulty` · `mining.set_extranonce`. Line-delimited JSON-RPC over TCP. Stratum V2 adds encryption and job negotiation — worth targeting for new pools, but V1 compatibility is still required in practice.

**Job flow**

- Poll the node (`getblocktemplate`) or take a block-notify push.
- Build the coinbase with the pool payout output plus extranonce placeholders.
- Broadcast `mining.notify` with `clean_jobs=true` on a new block — **stale jobs cost miners money and reputation**; latency here is the pool's core quality metric.
- Validate submitted shares: reconstruct the header, hash with the correct algorithm, compare against the miner's assigned difficulty.
- If a share also meets **network** difficulty, submit the block immediately.

**Share validation — reject reasons to track separately**

- duplicate · stale (old job) · low difficulty · invalid job id · unauthorised worker · bad extranonce. A rising rate in any one of these is a distinct fault; a single "rejected" counter hides all of them.

**Vardiff**

- Target a fixed share submission rate per worker (commonly ~1 share / 5–20s). Adjust gradually with a retarget window; clamp min/max. Too low floods the pool; too high makes small miners' income lumpy and unverifiable.

**Multi-algorithm**

- Each algorithm has its own difficulty, its own job stream, and usually its own port. Track hashrate, share rate and luck **per algorithm**. Do not average difficulty across algorithms in reporting — it is meaningless.

**Reward schemes**

- **PROP:** none · high · per-round proportional
- **PPLNS:** low · medium · last N shares; **discourages pool hopping**
- **PPS:** high · none · pool absorbs variance; needs a funded buffer
- **FPPS:** high · none · PPS plus fee share
- Start with PPLNS unless you can fund a PPS buffer and model ruin risk.

**Payouts**

- Batch on a threshold and/or a schedule; never one transaction per share.
- Mature coinbase outputs before paying (100 blocks on Bitcoin-derived chains).
- **Orphaned blocks must reverse the round** — pay from matured balances only.
- Keep an immutable payout ledger; miners will audit it and should be able to.

**Admin dashboard**

- Pool hashrate (per algo), active workers, share/reject rates by reason, block finds with luck %, orphan rate, pending vs paid balances, node health and height vs peers.

</details>

## How it works

1. You describe the system you want to build or fix.
2. Claude loads the matching guide.
3. It lays out the parts and how they talk.
4. It gives the safe build order.
5. It lists the failure cases and how to handle them.
6. It says what needs an audit or legal check.

## Use points

- Build a pool
- Choose a payout scheme
- Fix rejected shares
- When to use it, from the skill: Use when implementing the Stratum protocol, job distribution and share validation, variable difficulty, reward schemes such as PPLNS, PPS and proportional, payout batching and thresholds, orphan and stale share handling, or a pool admin dashboard.

## Help points

- Explains the Stratum protocol.
- Designs job distribution and share checks.
- Sets variable difficulty.
- Compares reward schemes such as PPLNS and PPS.
- Shows the whole system before you commit to code.
- Warns about money-losing mistakes early.
- Gives engineers and founders one picture.
- Prepares you for an audit.

## Benefit points

- A fair pool miners want to join.
- A pool miners can trust.
- Fair payouts.
- Stable operation.
- Fewer redesigns.
- Safer user funds.
- Faster reviews.
- Clearer plans for investors and partners.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Blockchain operators, mining pools, infrastructure teams

Typical users: Exchange, wallet and chain builders, architects, backend engineers, founders and compliance leads.

## Say to Claude

- “Compare PPLNS and PPS for my pool.”
- “Design a mining pool for my chain.”
- “PPLNS or PPS?”
- “Set up variable difficulty.”

## What you get

- A design with parts, data and flows.
- A build order.
- A list of risks and controls.
- Code or schema sketches where useful.

## What you need

- Tools it may use: Node.

## Rules and limits

- Each algorithm has its own difficulty, its own job stream, and usually its own port. Track hashrate, share rate and luck per algorithm.
- Batch on a threshold and/or a schedule; never one transaction per share.
- Orphaned blocks must reverse the round — pay from matured balances only.
- Not a security audit and not legal advice.
- Laws differ by country and change; check the current rules.

## Works well with

- <img src="../../../../docs/icons/bvt-l1-pow-ops.svg" width="20" alt=""> [**L1 (PoW, multi-algo) Operations**](../../../bvt-chain-ops/skills/bvt-l1-pow-ops) (`bvt-l1-pow-ops`): Operates a proof-of-work L1 forked from Bitcoin or DigiByte, including multi-algorithm consensus.
- <img src="../../../../docs/icons/block-explorer-architecture.svg" width="20" alt=""> [**Block Explorer Architecture**](../../../bvt-crypto-architecture/skills/block-explorer-architecture) (`block-explorer-architecture`): Builds a block explorer for a proof-of-work UTXO chain and an EVM chain.
- <img src="../../../../docs/icons/bvt-edge-ops.svg" width="20" alt=""> [**Edge / Tunnel Operations**](../../../bvt-chain-ops/skills/bvt-edge-ops) (`bvt-edge-ops`): Exposes and troubleshoots public endpoints (RPC, APIs, websites) through cloudflared tunnels and nginx.

## Tips and common mistakes

- Publish the payout rules clearly.
- Build the ledger first; everything else depends on it.
- Decide failure handling before the happy path.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **What is a share?** Proof that a miner did work, used to split the reward.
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

In the Claude apps (web, desktop, phone): download [`mining-pool-architecture.zip`](../../../../dist/mining-pool-architecture.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
