<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/besu-clique-ops.svg" width="96" align="right" alt="Besu / Clique PoA Operations symbol">

# Besu / Clique PoA Operations

`besu-clique-ops` · part of [BVT Chain Ops](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Operates Hyperledger Besu nodes running Clique proof-of-authority consensus.

## What it is

Operates Hyperledger Besu nodes with Clique proof-of-authority: genesis file, signer sets and voting signers in or out.

In the skill's own words: Operates Hyperledger Besu nodes running Clique proof-of-authority consensus. Use when editing genesis.json including extraData signer sets, chainId and config, managing signers via cliquepropose, setting min-gas-price, resetting the data path, writing or repairing systemd units for Besu, or diagnosing a chain that has stopped sealing. Encodes the EIP-225 two-signer deadlock, the fresh-data-path requirement for any alloc change, and folding live balances into a new genesis before cutover.

It is one of 9 skills in the [BVT Chain Ops](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

A proof-of-authority chain depends on a small set of signer nodes. A wrong genesis file or a careless signer vote can stop the chain.

## What it does

- **Genesis:** extraData = 32-byte vanity ++ concatenated 20-byte signer addresses ++ 65-byte seal (zeros in genesis).
- **The two hard rules:** A genesis alloc edit needs a FRESH data path.
- **The EIP-225 deadlock:** With 2 Clique signers, a block sealed by signer A requires signer B to seal an intervening block. If one signer's key is lost, the chain halts permanently — no timeout, no recovery.
- **min-gas-price:** On a private chain, set --min-gas-price=0. Otherwise: when blocks empty out, baseFeePerGas decays toward 7 wei, wallets compute a maxFeePerGas below Besu's default --min-gas-price (1000 wei), and transactions are...
- **systemd:** /etc/systemd/system/ is root-owned: write to /tmp, then sudo cp.
- **Test before cutover:** Run any new ExecStart standalone on spare ports first: temp data dir, --p2p-enabled=false, RPC on 18999. Production is untouched.
- **Checklist for a cutover:** Fold live balances into the alloc.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

- Typical target: a private EVM chain on Clique PoA (for example 5 s blocks and one or two signers).

**Genesis**

- `extraData` = 32-byte vanity ++ concatenated 20-byte signer addresses ++ 65-byte seal (zeros in genesis). `config.clique`: `blockperiodseconds`, `epochlength`.

**The two hard rules**

- **1. A genesis alloc edit needs a FRESH data path.** Besu will not re-read the alloc into an existing database; it refuses to start on a genesis hash mismatch. Any alloc change therefore means a chain reset to block 0.
- **2. Any live transaction since the last cutover is LOST unless folded into the genesis first.** Fold balances in by writing live values into the alloc and deducting from the sender so total supply is unchanged. Do this *before* the reset, never after.

**The EIP-225 deadlock**

- With 2 Clique signers, a block sealed by signer A requires signer B to seal an intervening block. If one signer's key is lost, the chain **halts permanently** — no timeout, no recovery. Fix: relaunch with exactly 1 signer, or restore the missing key. Symptom: chain stuck at a fixed height, node healthy, no errors.

**min-gas-price**

- On a private chain, set `--min-gas-price=0`. Otherwise: when blocks empty out, `baseFeePerGas` decays toward 7 wei, wallets compute a `maxFeePerGas` below Besu's default `--min-gas-price` (1000 wei), and transactions are rejected **before mining** — so the node logs nothing and the contract simulates fine.

**systemd**

- `/etc/systemd/system/` is root-owned: write to `/tmp`, then `sudo cp`.
- **Preserve EXACT file structure.** Reconstructing a unit from memory once merged a directive into a backslash-continued `ExecStart` and crashed with "Unmatched argument".
- Use targeted `sed` against a known-working backup and **verify the diff shows only the intended lines**.
- `systemctl restart`, never `kill` — `Restart=on-failure` wins port races.
- Back up before every change: `besu.service.backup-pre-`.

**Test before cutover**

- Run any new `ExecStart` standalone on spare ports first: temp data dir, `--p2p-enabled=false`, RPC on 18999. Production is untouched.

**Checklist for a cutover**

- Fold live balances into the alloc.
- Back up the unit file and the current genesis.
- Boot on spare ports; verify by `eth_call`.
- `systemctl stop`, swap data path, `systemctl start`.
- Confirm sealing (`eth_blockNumber` advancing) and the public endpoint.

</details>

## How it works

1. You describe the job or the problem.
2. Claude loads the matching guide.
3. It gives the steps in order with the checks between them.
4. It writes the commands or config.
5. It says what to verify before and after.
6. It records what to write in the log.

## Use points

- Edit genesis
- Add or remove a signer
- Fix a stalled chain
- When to use it, from the skill: Use when editing genesis.

## Help points

- Writes and checks the genesis file.
- Manages the signer set.
- Votes signers in or out safely.
- Covers node settings and recovery.
- Keeps calm order during an outage.
- Stops one person making an unchecked change.
- Makes rare jobs repeatable.
- Trains new operators.

## Benefit points

- A healthy second-layer chain.
- A chain that keeps producing blocks.
- Safe signer changes.
- Faster recovery.
- Less downtime.
- Fewer human errors.
- Safer governance.
- A written history of changes.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Blockchain operators, mining pools, infrastructure teams

Typical users: Chain operators, DevOps engineers, validators, protocol developers and founders.

## Say to Claude

- “Add a new signer to the Clique chain.”
- “Set up a Besu Clique network.”
- “Add a new signer to my chain.”
- “My chain stopped producing blocks. Why?”

## What you get

- A step-by-step plan.
- Commands and config files.
- Before-and-after checks.
- An incident or change note.

## What you need

- Tools it may use: Node.

## Rules and limits

- Fold balances in by writing live values into the alloc and deducting from the sender so total supply is unchanged. Do this before the reset, never after.
- Use targeted sed against a known-working backup and verify the diff shows only the intended lines.
- systemctl restart, never kill — Restart=on-failure wins port races.
- Guidance for operators; test on a copy before touching a live chain.
- Not a security audit.

## Works well with

- <img src="../../../../docs/icons/bvt-incident-runbooks.svg" width="20" alt=""> [**Incident Runbooks**](../../../bvt-chain-ops/skills/bvt-incident-runbooks) (`bvt-incident-runbooks`): Responds to production incidents on a blockchain project.
- <img src="../../../../docs/icons/chain-relaunch-migration.svg" width="20" alt=""> [**Chain Relaunch / State Migration**](../../../bvt-chain-ops/skills/chain-relaunch-migration) (`chain-relaunch-migration`): Migrates an EVM chain's full state into a new genesis for a relaunch or security remediation.
- <img src="../../../../docs/icons/bvt-edge-ops.svg" width="20" alt=""> [**Edge / Tunnel Operations**](../../../bvt-chain-ops/skills/bvt-edge-ops) (`bvt-edge-ops`): Exposes and troubleshoots public endpoints (RPC, APIs, websites) through cloudflared tunnels and nginx.

## Tips and common mistakes

- Keep more signers online than the minimum needed.
- Practise the incident runbooks before you need them.
- Never change live state without a backup and a second person.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **What is Clique?** A proof-of-authority method where approved signers take turns making blocks.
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

In the Claude apps (web, desktop, phone): download [`besu-clique-ops.zip`](../../../../dist/besu-clique-ops.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
