<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-incident-runbooks.svg" width="96" align="right" alt="Incident Runbooks symbol">

# Incident Runbooks

`bvt-incident-runbooks` · part of [BVT Chain Ops](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Responds to production incidents on a blockchain project.

## What it is

Step-by-step responses to production incidents: chain halt, RPC errors, tunnel drop, withdrawal failure or unexpected fund movement.

In the skill's own words: Responds to production incidents on a blockchain project. Use when the chain halts or stops sealing, the public RPC returns errors, a tunnel drops, a wallet or exchange withdrawal path fails, funds move unexpectedly, or a key is suspected compromised. Provides triage order, diagnostic commands, containment steps and a postmortem template.

It is one of 9 skills in the [BVT Chain Ops](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

During an outage people guess, repeat steps and make things worse. A written runbook gives the order of actions.

## What it does

- **Universal triage order:** Contain — halt what can still cause loss (withdrawals, bridge, minting) before diagnosing.
- **Chain not sealing:** Confirm: is ethblockNumber advancing? Peers? Node process alive?
- **Public RPC failing while node is healthy:** Count Registered tunnel connection in the cloudflared journal — expect 4. is-active is not a health check.
- **Transactions failing from a wallet:** Simulate server-side. Both succeed → fee, nonce, transport, or the wallet extension itself.
- **Suspected key compromise:** Revoke on-chain authority immediately — every role, every fee destination.
- **Ledger/backing divergence (exchange or bridge):** Halt withdrawals first. Then: is it in-flight timing, an uncredited deposit, or a real shortfall? Post unexplained amounts to suspense — never absorb, never delete. A negative divergence (ledger &gt; chain) is P1.
- **Postmortem template:** Timeline (UTC) · impact · detection (how, and how long it took) · root cause · defect class · contributing factors · what was ruled out and why · fix applied · verification · prevention items with owners · lessons that...

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Universal triage order**

- **Contain** — halt what can still cause loss (withdrawals, bridge, minting) before diagnosing.
- **Establish the layer** — contract, node, network, or client. The `provider.call` + `estimateGas` split answers this in one step: both succeed → not the contract.
- **Diagnose with the real error**, not a wrapper. Dump full error objects.
- **Fix, verify on a test path, then apply.**
- **Postmortem** — blameless, with the defect class named.

**Chain not sealing**

- Confirm: is `eth_blockNumber` advancing? Peers? Node process alive?
- **Clique deadlock** — with 2 signers, a lost key halts the chain permanently (EIP-225). Fix: relaunch with 1 signer.
- Check disk space and the data path first; a full disk presents as a mystery halt.
- Do **not** wipe the data path before folding live balances into the genesis.

**Public RPC failing while node is healthy**

- Count `Registered tunnel connection` in the cloudflared journal — expect 4. `is-active` is not a health check.
- Restart pattern: `stop`, wait 5s, `start`, allow 45s.
- If QUIC errors appear, set `protocol: http2`.
- Bypass test: does `http://localhost:` work? If yes, the fault is the edge, not the chain.

**Transactions failing from a wallet**

- Simulate server-side. Both succeed → fee, nonce, transport, or the wallet extension itself.
- Check the node's `--min-gas-price` against the wallet's computed `maxFeePerGas`.
- If MetaMask itself errors (for example a networkController crash), remove and re-add the network before debugging anything else.

**Suspected key compromise**

- **Revoke on-chain authority immediately** — every role, every fee destination.
- Rotate.
- Purge the key from git history (for example with `git filter-repo`) and from every backup, log and CI secret where it appeared.
- Audit what the key could have done while exposed; assume it did.
- Do not restore any owner set containing the compromised key.

**Ledger/backing divergence (exchange or bridge)**

- **Halt withdrawals first.** Then: is it in-flight timing, an uncredited deposit, or a real shortfall? Post unexplained amounts to `suspense` — never absorb, never delete. A negative divergence (ledger &gt; chain) is P1.

**Postmortem template**

- Timeline (UTC) · impact · detection (how, and how long it took) · root cause · **defect class** · contributing factors · what was ruled out and why · fix applied · verification · prevention items with owners · lessons that belong in a skill file.
- **Record wrong theories.** Two wrong theories were pursued in one incident before the real error object was dumped; recording that is what stops the next repetition.

</details>

## How it works

1. You describe the job or the problem.
2. Claude loads the matching guide.
3. It gives the steps in order with the checks between them.
4. It writes the commands or config.
5. It says what to verify before and after.
6. It records what to write in the log.

## Use points

- Something is down right now
- Write a post-incident note
- When to use it, from the skill: Use when the chain halts or stops sealing, the public RPC returns errors, a tunnel drops, a wallet or exchange withdrawal path fails, funds move unexpectedly, or a key is suspected compromised.
- As part of a bigger job: Incident: incident runbooks, then edge ops or node ops for the fix.

## Help points

- Covers a chain halt.
- Covers RPC errors and a dropped tunnel.
- Covers a failed withdrawal.
- Covers unexpected fund movement.
- Keeps calm order during an outage.
- Stops one person making an unchecked change.
- Makes rare jobs repeatable.
- Trains new operators.

## Benefit points

- Calm, correct action in an emergency.
- Shorter outages.
- Calm, ordered response.
- Lessons recorded.
- Less downtime.
- Fewer human errors.
- Safer governance.
- A written history of changes.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Blockchain operators, mining pools, infrastructure teams

Typical users: Chain operators, DevOps engineers, validators, protocol developers and founders.

## Say to Claude

- “The chain stopped producing blocks. What do I do?”
- “The chain has halted. What do I do?”
- “A withdrawal failed. Walk me through it.”
- “Funds moved unexpectedly. Start the runbook.”

## What you get

- A step-by-step plan.
- Commands and config files.
- Before-and-after checks.
- An incident or change note.

## What you need

- Tools it may use: Node.

## Rules and limits

- Do not restore any owner set containing the compromised key.
- Halt withdrawals first. Then: is it in-flight timing, an uncredited deposit, or a real shortfall? Post unexplained amounts to suspense — never absorb, never delete. A negative divergence (ledger &gt; chain) is P1.
- Guidance for operators; test on a copy before touching a live chain.
- Not a security audit.

## Works well with

- <img src="../../../../docs/icons/besu-clique-ops.svg" width="20" alt=""> [**Besu / Clique PoA Operations**](../../../bvt-chain-ops/skills/besu-clique-ops) (`besu-clique-ops`): Operates Hyperledger Besu nodes running Clique proof-of-authority consensus.
- <img src="../../../../docs/icons/bvt-edge-ops.svg" width="20" alt=""> [**Edge / Tunnel Operations**](../../../bvt-chain-ops/skills/bvt-edge-ops) (`bvt-edge-ops`): Exposes and troubleshoots public endpoints (RPC, APIs, websites) through cloudflared tunnels and nginx.
- <img src="../../../../docs/icons/bvt-governance-flow.svg" width="20" alt=""> [**Governance Flow**](../../../bvt-chain-ops/skills/bvt-governance-flow) (`bvt-governance-flow`): Executes changes through a two-of-three multisig and a 48-hour timelock.

## Tips and common mistakes

- Write down the time and every action as you go.
- Practise the incident runbooks before you need them.
- Never change live state without a backup and a second person.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Who should use it?** Whoever is on call; it is written to be followed under stress.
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

In the Claude apps (web, desktop, phone): download [`bvt-incident-runbooks.zip`](../../../../dist/bvt-incident-runbooks.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
