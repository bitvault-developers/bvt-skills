<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/ethers-v6-conventions.svg" width="96" align="right" alt="ethers.js v6 Conventions symbol">

# ethers.js v6 Conventions

`ethers-v6-conventions` · part of [BVT Smart Contracts](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Writes correct ethers.js v6 code and diagnoses EVM transaction failures.

## What it is

Correct ethers.js v6 code and transaction failure diagnosis: selectors, call versus gas estimate, EIP-1559 transactions.

In the skill's own words: Writes correct ethers.js v6 code and diagnoses EVM transaction failures. Use when computing function selectors, distinguishing provider.call from estimateGas for revert diagnosis, building EIP-1559 type-2 transactions, decoding custom-error reverts, or fixing version 5 to version 6 migration issues. Encodes that a coalesce error is a wrapper rather than a diagnosis and that the full error object must be dumped before theorising.

It is one of 7 skills in the [BVT Smart Contracts](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

ethers.js version 6 changed many things from version 5. Old examples fail, and transaction errors are hard to read.

## What it does

- **Selectors — never guess:** const sel = ethers.id("approve(uint256)").slice(0, 10);
- **The diagnosis split (use this first, every time):** await provider.call({ from, to, data }); // does the contract revert?
- **"could not coalesce error" means nothing:** It is ethers saying the RPC error could not be normalised. It is a wrapper, not a diagnosis. Before forming any theory, dump.
- **v5 → v6 changes that bite:** Result objects are array-like and frozen — spread before mutating.
- **Fees on a private chain:** Type-2 transactions compute maxFeePerGas from baseFeePerGas. On an idle chain the base fee decays toward 7 wei, which can fall below the node's --min-gas-price, and the node rejects before mining with no log.
- **Misc:** await tx.wait() returns null on a replaced transaction — check for it.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Selectors — never guess**

- Three selectors were guessed wrong in a single session and each cost hours. Compute, then verify by decoding a known-good transaction.

**The diagnosis split (use this first, every time)**

- Both **succeed** → the contract is fine. The problem is **fee, nonce, transport, or the wallet itself**. Stop reading Solidity.
- `call` **reverts** → decode the revert data; the problem is contract state or arguments.
- This split eliminates most of the guessing on a failed wallet transaction.

**"could not coalesce error" means nothing**

- It is ethers saying the RPC error could not be normalised. It is a **wrapper, not a diagnosis**. Before forming any theory, dump:
- A real case: the wrapper hid `code -32603` containing a `TypeError` thrown **inside the MetaMask extension** — the node had logged nothing because no transaction was ever built. See `metamask-troubleshooting`.

**v5 → v6 changes that bite**

- **BigNumber:** native `bigint` — no `.add()`, use `+`
- **ethers.utils.parseEther:** `ethers.parseEther` (namespace flattened)
- **ethers.providers.JsonRpcProvider:** `ethers.JsonRpcProvider`
- **contract.functions.foo():** `contract.foo()`
- **await contract.deployed():** `await contract.waitForDeployment()`
- **contract.address:** `await contract.getAddress()`
- **provider.getGasPrice():** `(await provider.getFeeData()).gasPrice`
- `Result` objects are array-like and frozen — spread before mutating.

**Fees on a private chain**

- Type-2 transactions compute `maxFeePerGas` from `baseFeePerGas`. On an idle chain the base fee decays toward 7 wei, which can fall **below the node's `--min-gas-price`**, and the node rejects before mining with no log. Either set `--min-gas-price=0` on the node or pin explicit fee fields client-side.

**Misc**

- `await tx.wait()` returns `null` on a replaced transaction — check for it.
- Decode custom errors with the contract interface: `iface.parseError(e.data)`.
- Batch reads with `Promise.all`, but respect the RPC's batch limit.

</details>

## How it works

1. You share the contract, code or error.
2. Claude loads the matching guide.
3. It runs the checks the guide lists.
4. It explains what is wrong and why.
5. It writes the fix.
6. It lists what to test on a test network.

## Use points

- Write a contract call
- Find why a transaction reverts
- Build a typed transaction
- When to use it, from the skill: Use when computing function selectors, distinguishing provider.

## Help points

- Writes correct v6 code.
- Diagnoses failed transactions.
- Explains call versus gas estimate.
- Covers EIP-1559 fees and selectors.
- Catches upgrade and storage mistakes before they go on-chain.
- Explains confusing wallet errors.
- Prepares a contract for a paid audit.
- Keeps code on current standards.

## Benefit points

- Working blockchain code and faster debugging. Exchange and money-system playbooks (11) Design guides for a crypto exchange and everything around moving money. Where it is used: Crypto exchanges, brokers, payment companies, fintech, trading firms
- Code that works on v6.
- Faster debugging.
- Correct fees.
- Fewer failed transactions.
- Safer upgrades.
- Shorter audits.
- Happier users.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Wallet makers, dapp developers, blockchain support teams

Typical users: Solidity developers, wallet and extension developers, dapp front-end developers and auditors.

## Say to Claude

- “Why does this transaction revert? Use ethers v6.”
- “Convert this ethers v5 code to v6.”
- “Why does my transaction revert?”
- “Set EIP-1559 fees correctly.”

## What you get

- A diagnosis in simple words.
- Fixed code.
- A checklist or ranked report.
- Test steps.

## What you need

- Tools it may use: Node.

## Rules and limits

- Not a replacement for a professional audit.
- Always test on a test network first.

## Works well with

- <img src="../../../../docs/icons/metamask-troubleshooting.svg" width="20" alt=""> [**MetaMask Troubleshooting (custom networks)**](../../../bvt-smart-contracts/skills/metamask-troubleshooting) (`metamask-troubleshooting`): Diagnoses MetaMask failures when interacting with a custom EVM network.
- <img src="../../../../docs/icons/bvt-app-rpc-resilience.svg" width="20" alt=""> [**RPC Resilience**](../../../bvt-app-playbooks/skills/bvt-app-rpc-resilience) (`bvt-app-rpc-resilience`): Builds resilient chain connectivity for crypto apps against layer one and layer two nodes, covering endpoint failover, retry and backoff, request…
- <img src="../../../../docs/icons/wallet-dapp-connectivity.svg" width="20" alt=""> [**Wallet ↔ dApp Connectivity**](../../../bvt-smart-contracts/skills/wallet-dapp-connectivity) (`wallet-dapp-connectivity`): Implements wallet to dapp connectivity standards.

## Tips and common mistakes

- Simulate with a call before sending.
- Share the exact error text and the transaction hash.
- Check storage layout before every upgrade, even small ones.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **What changed in v6?** Big numbers, providers and many names; the guide lists them.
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

In the Claude apps (web, desktop, phone): download [`ethers-v6-conventions.zip`](../../../../dist/ethers-v6-conventions.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
