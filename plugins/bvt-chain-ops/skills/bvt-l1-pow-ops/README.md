<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-l1-pow-ops.svg" width="96" align="right" alt="L1 (PoW, multi-algo) Operations symbol">

# L1 (PoW, multi-algo) Operations

`bvt-l1-pow-ops` · part of [BVT Chain Ops](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Operates a proof-of-work L1 forked from Bitcoin or DigiByte, including multi-algorithm consensus.

## What it is

Operates a proof-of-work chain derived from DigiByte and Bitcoin with several mining algorithms: chain settings, difficulty and rewards.

In the skill's own words: Operates a proof-of-work L1 forked from Bitcoin or DigiByte, including multi-algorithm consensus. Use when configuring chainparams, per-algorithm difficulty retargeting, block reward and halving schedules, seed nodes and DNS seeders, wallet RPC, UTXO handling, or building and deploying the node daemon. Covers fork maintenance when rebasing on upstream Bitcoin Core.

It is one of 9 skills in the [BVT Chain Ops](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

A proof-of-work chain with several mining algorithms has many settings. A wrong difficulty or reward value can stall blocks or break the supply plan.

## What it does

- **Chainparams checklist:** When forking or changing params, every one of these must be deliberate and consistent across mainnet/testnet/regtest: magic bytes / message start, default P2P and RPC ports;
- **Multi-algorithm consensus:** Each algorithm carries its own difficulty and its own retarget. Common design: per-algo target spacing = overall spacing × number of algos, so total block rate stays constant regardless of how hashrate distributes.
- **Rebasing on upstream:** Keep the fork's changes isolated to chainparams.cpp, the pow/difficulty files, and the algo dispatch. Anything smeared across the codebase makes upstream merges unmaintainable. Maintain a documented diff list.
- **Ops:** Never run two daemons against one datadir.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Chainparams checklist**

- When forking or changing params, every one of these must be deliberate and consistent across mainnet/testnet/regtest:
- magic bytes / message start, default P2P and RPC ports
- genesis block (timestamp, nonce, bits, merkle root) — regenerate, never copy
- address prefixes (`PUBKEY_ADDRESS`, `SCRIPT_ADDRESS`, `SECRET_KEY`), bech32 HRP
- BIP32 ext key prefixes, BIP44 coin type
- `nSubsidyHalvingInterval`, block target spacing, difficulty retarget window
- checkpoints, `chainTxData`, assumed-valid block
- seed nodes and DNS seeders

**Multi-algorithm consensus**

- Each algorithm carries its **own difficulty** and its own retarget. Common design: per-algo target spacing = overall spacing × number of algos, so total block rate stays constant regardless of how hashrate distributes.
- **Algo hopping** — miners jumping to whichever algo is momentarily easiest. Mitigate with fast per-algo retargeting (DigiShield/MultiShield-style).
- **Reward parity** — if one algo is far cheaper per hash, it captures disproportionate reward unless difficulty adjusts sharply.
- **Version-bit encoding** — the algorithm is signalled in the block version; a mistake here forks the chain.

**Rebasing on upstream**

- Keep the fork's changes isolated to `chainparams.cpp`, the pow/difficulty files, and the algo dispatch. Anything smeared across the codebase makes upstream merges unmaintainable. Maintain a documented diff list.

**Ops**

- Never run two daemons against one datadir.
- `-reindex` after any consensus-affecting change.
- Back up `wallet.dat` before every upgrade.
- Monitor: block height vs peers, per-algo hashrate share, mempool size, reorg depth.

</details>

## How it works

1. You describe the job or the problem.
2. Claude loads the matching guide.
3. It gives the steps in order with the checks between them.
4. It writes the commands or config.
5. It says what to verify before and after.
6. It records what to write in the log.

## Use points

- Change chain parameters
- Study difficulty
- Plan a reward change
- When to use it, from the skill: Use when configuring chainparams, per-algorithm difficulty retargeting, block reward and halving schedules, seed nodes and DNS seeders, wallet RPC, UTXO handling, or building and deploying the node daemon.

## Help points

- Explains chain settings.
- Covers difficulty adjustment.
- Covers block rewards and supply.
- Covers node operation.
- Keeps calm order during an outage.
- Stops one person making an unchecked change.
- Makes rare jobs repeatable.
- Trains new operators.

## Benefit points

- A stable, well-understood base chain.
- Steady block times.
- Supply that follows the plan.
- Fewer operator errors.
- Less downtime.
- Fewer human errors.
- Safer governance.
- A written history of changes.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Blockchain operators, mining pools, infrastructure teams

Typical users: Chain operators, DevOps engineers, validators, protocol developers and founders.

## Say to Claude

- “Explain the difficulty retarget for each algorithm.”
- “Explain the difficulty settings of my chain.”
- “Check my block reward schedule.”
- “Why are blocks slow on one algorithm?”

## What you get

- A step-by-step plan.
- Commands and config files.
- Before-and-after checks.
- An incident or change note.

## What you need

- Optional keys, read from environment variables, never pasted in chat: SECRET_KEY.

## Rules and limits

- genesis block (timestamp, nonce, bits, merkle root) — regenerate, never copy
- Never run two daemons against one datadir.
- Guidance for operators; test on a copy before touching a live chain.
- Not a security audit.

## Works well with

- <img src="../../../../docs/icons/mining-pool-architecture.svg" width="20" alt=""> [**Mining Pool Architecture**](../../../bvt-crypto-architecture/skills/mining-pool-architecture) (`mining-pool-architecture`): Designs and operates a cryptocurrency mining pool.
- <img src="../../../../docs/icons/block-explorer-architecture.svg" width="20" alt=""> [**Block Explorer Architecture**](../../../bvt-crypto-architecture/skills/block-explorer-architecture) (`block-explorer-architecture`): Builds a block explorer for a proof-of-work UTXO chain and an EVM chain.
- <img src="../../../../docs/icons/bvt-incident-runbooks.svg" width="20" alt=""> [**Incident Runbooks**](../../../bvt-chain-ops/skills/bvt-incident-runbooks) (`bvt-incident-runbooks`): Responds to production incidents on a blockchain project.

## Tips and common mistakes

- Test any setting change on a test network first.
- Practise the incident runbooks before you need them.
- Never change live state without a backup and a second person.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Which chains does it fit?** Chains derived from DigiByte or Bitcoin code.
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

In the Claude apps (web, desktop, phone): download [`bvt-l1-pow-ops.zip`](../../../../dist/bvt-l1-pow-ops.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
