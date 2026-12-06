<!-- bvt-docs:top:start -->
<p align="center"><img src=".claude-plugin/icon.png" width="112" alt="BVT Smart Contracts symbol"></p>

# BVT Smart Contracts

<p align="center"><code>bvt-smart-contracts</code> · version 1.0.0 · 7 skills · MIT licence · by the BitVault Founding Team</p>
<!-- bvt-docs:top:end -->

Seven skills for writing, upgrading and auditing EVM smart contracts, and for connecting wallets to dapps.

| Skill | What it does |
|---|---|
| <img src="../../docs/icons/contract-upgrade-safety.svg" width="28" alt=""> [`contract-upgrade-safety`](skills/contract-upgrade-safety) | Validates that a Solidity contract upgrade preserves storage layout. |
| <img src="../../docs/icons/ethers-v6-conventions.svg" width="28" alt=""> [`ethers-v6-conventions`](skills/ethers-v6-conventions) | Writes correct ethers.js v6 code and diagnoses EVM transaction failures. |
| <img src="../../docs/icons/evm-storage-surgery.svg" width="28" alt=""> [`evm-storage-surgery`](skills/evm-storage-surgery) | Computes and verifies EVM contract storage slots for genesis-alloc surgery and direct state edits. |
| <img src="../../docs/icons/metamask-troubleshooting.svg" width="28" alt=""> [`metamask-troubleshooting`](skills/metamask-troubleshooting) | Diagnoses MetaMask failures when interacting with a custom EVM network. |
| <img src="../../docs/icons/mv3-extension-constraints.svg" width="28" alt=""> [`mv3-extension-constraints`](skills/mv3-extension-constraints) | Builds Chrome and Edge Manifest V3 extensions, with emphasis on crypto wallet constraints. |
| <img src="../../docs/icons/smart-contract-audit-checklist.svg" width="28" alt=""> [`smart-contract-audit-checklist`](skills/smart-contract-audit-checklist) | Runs a pre-audit security review of Solidity contracts and produces a severity-classified report. |
| <img src="../../docs/icons/wallet-dapp-connectivity.svg" width="28" alt=""> [`wallet-dapp-connectivity`](skills/wallet-dapp-connectivity) | Implements wallet to dapp connectivity standards. |

Written for public use: replace the example chains, tokens and app names with your own. Made by the BitVault team.

## Install

```text
/plugin install bvt-smart-contracts --marketplace bitvault-developers/bvt-skills
```

Or, in your terminal:

```bash
claude plugin install bvt-smart-contracts --marketplace bitvault-developers/bvt-skills
```

For the Claude app, download single skills as zips from the [latest release](https://github.com/bitvault-developers/bvt-skills/releases/latest) or the [`dist`](../../dist) folder and upload them where you add skills in Claude's settings.

## Important

Engineering guidance, not a security audit. Have contracts that hold real value audited by professionals before mainnet.

<!-- bvt-docs:more:start -->
## Why it exists

They exist because small technical slips have big results here: an upgrade that shifts storage can destroy balances, a wrong gas setting makes every transaction fail, and an extension's background worker can stop in the middle of signing.

Each guide gives the rule, how to check it and how to fix it.

## Skill pages

Each skill in the table at the top has its own page with its full description: the problem it solves, what it does, use points, help points, benefit points, example requests, tips, and questions and answers. Tap a skill's name to open it.

## Key benefits

- Upgrades that keep storage intact.
- Correct ethers v6 code.
- Faster diagnosis of failed transactions.
- A ranked pre-audit report.
- MetaMask problems solved step by step.
- Extensions that survive Manifest V3 limits.
- Wallets that connect to dapps by the standards.
- Fewer costly on-chain mistakes.

## Typical workflows

1. Before an upgrade: upgrade safety, then storage check, then audit checklist.
2. A user cannot connect: MetaMask troubleshooting, then wallet-dapp connectivity.
3. Building a wallet extension: MV3 constraints, then connectivity.

## How it works, step by step

1. You share the contract, code or error.
2. Claude loads the matching guide.
3. It runs the checks the guide lists.
4. It explains what is wrong and why.
5. It writes the fix.
6. It lists what to test on a test network.

## Help points

- Catches upgrade and storage mistakes before they go on-chain.
- Explains confusing wallet errors.
- Prepares a contract for a paid audit.
- Keeps code on current standards.

## Benefit points

- Fewer failed transactions.
- Safer upgrades.
- Shorter audits.
- Happier users.

These say what the plugin helps with. They are not measured results or promises.

## What you get

- A diagnosis in simple words.
- Fixed code.
- A checklist or ranked report.
- Test steps.

## Who it is for

Solidity developers, wallet and extension developers, dapp front-end developers and auditors.

## Tips and common mistakes

- Share the exact error text and the transaction hash.
- Check storage layout before every upgrade, even small ones.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is this an audit?** No. It is a pre-audit review that makes a real audit faster.
- **Which chains?** Any EVM chain.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../LICENSE). Any outside tool a skill uses keeps its own licence.

---

Part of [BVT Skills](../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../docs/SKILLS.md).
<!-- bvt-docs:more:end -->
