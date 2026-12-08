<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/metamask-troubleshooting.svg" width="96" align="right" alt="MetaMask Troubleshooting (custom networks) symbol">

# MetaMask Troubleshooting (custom networks)

`metamask-troubleshooting` · part of [BVT Smart Contracts](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Diagnoses MetaMask failures when interacting with a custom EVM network.

## What it is

Diagnoses MetaMask failures on a custom EVM network.

In the skill's own words: Diagnoses MetaMask failures when interacting with a custom EVM network. Use when a transaction fails in the wallet but simulates fine server side, when errors appear that the node never logged, or after repeated edits to a network configuration. Encodes the network controller crash caused by a dangling network client id and the correct recovery path.

It is one of 7 skills in the [BVT Smart Contracts](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

On a custom network MetaMask shows vague errors: wrong chain ID, stuck transaction, zero balance. Users give up.

## What it does

- **Step 1 — establish where the failure is:** await provider.call({ from, to, data });
- **Step 2 — dump the real error:** shortMessage and "could not coalesce error" tell you nothing. Dump e.code, e.info.error, e.error, e.data with full depth.
- **Known failure: dangling networkClientId:** Signature: code -32603 wrapping
- **Known failure: fee below the node floor:** Type-2 fees derived from a collapsed baseFeePerGas can land below the node's --min-gas-price, so the node rejects before mining and logs nothing. Set --min-gas-price=0 on a private chain, or pin fee fields client-side.
- **Hygiene:** Change a network's config as rarely as possible.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**— establish where the failure is**

- Both succeed → the contract is fine. The failure is in the wallet, the fee, the nonce, or transport. **The node logging nothing is a strong signal the transaction was never built.**

**— dump the real error**

- `shortMessage` and "could not coalesce error" tell you nothing. Dump `e.code`, `e.info.error`, `e.error`, `e.data` with full depth.

**Known failure: dangling networkClientId**

- **Signature:** `code -32603` wrapping `TypeError: Cannot destructure property 'chainId' of 'this.networkController.getNetworkConfigurationByNetworkClientId(...)' as it is undefined`, thrown at `getAddTransactionRequest`.
- **Cause:** the extension crashes **before building the transaction**. Repeated network editing (delete, re-add, change RPC URL) leaves the `networkController` holding a client id that no longer resolves.
- **Recovery, in order:**
- Toggle the extension off/on at `chrome://extensions` to reinitialise the controller.
- Full Chrome restart.
- **Delete and re-add the network once** — network selector → Manage networks → ⋮ next to the network → **Delete** → then **Add a custom network** fresh with ONE RPC URL. Then stop editing it.
- Note that the Edit screen greys out chain ID, so "editing" never clears the stale id — deletion is the only path.

**Known failure: fee below the node floor**

- Type-2 fees derived from a collapsed `baseFeePerGas` can land below the node's `--min-gas-price`, so the node rejects before mining and logs nothing. Set `--min-gas-price=0` on a private chain, or pin fee fields client-side. (This is a real failure mode, but confirm it with the error dump rather than assuming it — it has been misdiagnosed as the cause when the real fault was the controller crash above.)

**Hygiene**

- Change a network's config as rarely as possible.
- Chain ID is immutable on an existing network; RPC URL is not.
- Hex data field is hidden by default: Settings → Advanced → "Show hex data".

</details>

## How it works

1. You share the contract, code or error.
2. Claude loads the matching guide.
3. It runs the checks the guide lists.
4. It explains what is wrong and why.
5. It writes the fix.
6. It lists what to test on a test network.

## Use points

- A transaction fails in the wallet but works on the server
- Strange errors after a chain change
- When to use it, from the skill: Use when a transaction fails in the wallet but simulates fine server side, when errors appear that the node never logged, or after repeated edits to a network configuration.
- As part of a bigger job: A user cannot connect: MetaMask troubleshooting, then wallet-dapp connectivity.

## Help points

- Checks network settings.
- Diagnoses stuck and failed transactions.
- Fixes nonce and gas problems.
- Explains each error.
- Catches upgrade and storage mistakes before they go on-chain.
- Explains confusing wallet errors.
- Prepares a contract for a paid audit.
- Keeps code on current standards.

## Benefit points

- Quick answers to the most confusing wallet errors.
- Users connected quickly.
- Fewer support tickets.
- Clear help articles.
- Fewer failed transactions.
- Safer upgrades.
- Shorter audits.
- Happier users.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Wallet makers, dapp developers, blockchain support teams

Typical users: Solidity developers, wallet and extension developers, dapp front-end developers and auditors.

## Say to Claude

- “MetaMask shows an error on my custom chain. Why?”
- “MetaMask will not connect to my network.”
- “My transaction is stuck pending.”
- “Why does MetaMask show a zero balance?”

## What you get

- A diagnosis in simple words.
- Fixed code.
- A checklist or ranked report.
- Test steps.

## What you need

- Tools it may use: Node.

## Rules and limits

- Both succeed → the contract is fine. The failure is in the wallet, the fee, the nonce, or transport. The node logging nothing is a strong signal the transaction was never built.
- Note that the Edit screen greys out chain ID, so "editing" never clears the stale id — deletion is the only path.
- Not a replacement for a professional audit.
- Always test on a test network first.

## Works well with

- <img src="../../../../docs/icons/wallet-dapp-connectivity.svg" width="20" alt=""> [**Wallet ↔ dApp Connectivity**](../../../bvt-smart-contracts/skills/wallet-dapp-connectivity) (`wallet-dapp-connectivity`): Implements wallet to dapp connectivity standards.
- <img src="../../../../docs/icons/ethers-v6-conventions.svg" width="20" alt=""> [**ethers.js v6 Conventions**](../../../bvt-smart-contracts/skills/ethers-v6-conventions) (`ethers-v6-conventions`): Writes correct ethers.js v6 code and diagnoses EVM transaction failures.
- <img src="../../../../docs/icons/bvt-edge-ops.svg" width="20" alt=""> [**Edge / Tunnel Operations**](../../../bvt-chain-ops/skills/bvt-edge-ops) (`bvt-edge-ops`): Exposes and troubleshoots public endpoints (RPC, APIs, websites) through cloudflared tunnels and nginx.

## Tips and common mistakes

- Ask for the exact error text and chain ID.
- Share the exact error text and the transaction hash.
- Check storage layout before every upgrade, even small ones.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is it only MetaMask?** Most steps apply to similar wallets.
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

In the Claude apps (web, desktop, phone): download [`metamask-troubleshooting.zip`](../../../../dist/metamask-troubleshooting.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
