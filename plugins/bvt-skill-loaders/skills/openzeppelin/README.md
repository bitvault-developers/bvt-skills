<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/openzeppelin.svg" width="96" align="right" alt="OpenZeppelin Contracts symbol">

# OpenZeppelin Contracts

`openzeppelin` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> OpenZeppelin's official skills for secure smart contracts: set up Solidity projects with OpenZeppelin Contracts, write secure contracts, and plan safe upgrades (also Cairo, Stylus, Stellar, Sui).

## What it is

OpenZeppelin's official skills for secure smart contracts: set up Solidity projects, write secure contracts and plan safe upgrades.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Writing token and access-control code from scratch repeats solved problems and adds risk.

## What it does

- OpenZeppelin's official skill collection (12 skills) for building and upgrading secure smart contracts with OpenZeppelin Contracts.
- Set up Solidity projects with OpenZeppelin Contracts
- Write secure contracts
- Plan safe upgrades (also Cairo, Stylus, Stellar, Sui)
- **How the loader works:** on first use it fetches OpenZeppelin/openzeppelin-skills at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[OpenZeppelin/openzeppelin-skills](https://github.com/OpenZeppelin/openzeppelin-skills):** 12 skill files at the pinned commit `584262a`

- **develop-secure-contracts:** Develop secure smart contracts using OpenZeppelin Contracts libraries. Use when users need to integrate OpenZeppelin library components — including token standards…
- **migrate-defender-to-cre:** Migrate OpenZeppelin Defender Actions, Autotasks, Monitors and scheduled or Relayer-backed workflows to Chainlink CRE. Use when assessing CRE migration feasibility…
- **review-sui-contracts:** Review Sui Move code that integrates OpenZeppelin Contracts for Sui against the library's own patterns and conventions. Use this when a developer wants their integration…
- **setup-cairo-contracts:** Set up a Cairo smart contract project with OpenZeppelin Contracts for Cairo on Starknet. Use when users need to: (1) create a new Scarb/Starknet project, (2) add…
- **setup-solidity-contracts:** Set up a Solidity smart contract project with OpenZeppelin Contracts. Use when users need to: (1) create a new Hardhat or Foundry project, (2) install OpenZeppelin…
- **setup-stellar-contracts:** Set up a Stellar/Soroban smart contract project with OpenZeppelin Contracts for Stellar. Use when users need to: (1) install Stellar CLI and Rust toolchain for Soroban…
- **setup-stylus-contracts:** Set up a Stylus smart contract project with OpenZeppelin Contracts for Stylus on Arbitrum. Use when users need to: (1) install Rust toolchain and WASM target for Stylus…
- **setup-sui-contracts:** Set up a Sui Move smart contract project with OpenZeppelin Contracts for Sui. Use when users need to: (1) install the Sui CLI and Move toolchain, (2) create a new Sui…
- **upgrade-cairo-contracts:** Upgrade Cairo smart contracts using OpenZeppelin's UpgradeableComponent on Starknet. Use when users need to: (1) make Cairo contracts upgradeable via…
- **upgrade-solidity-contracts:** Upgrade Solidity smart contracts using OpenZeppelin proxy patterns. Use when users need to: (1) make contracts upgradeable with UUPS, Transparent, or Beacon proxies, (2)…
- **upgrade-stellar-contracts:** Upgrade Stellar/Soroban smart contracts using OpenZeppelin's upgradeable module. Use when users need to: (1) make Soroban contracts upgradeable via native WASM…
- **upgrade-stylus-contracts:** Upgrade Stylus smart contracts using OpenZeppelin proxy patterns on Arbitrum. Use when users need to: (1) make Stylus Rust contracts upgradeable with UUPS or Beacon…

## How Claude uses it safely

**Use it**

- For an EVM chain, the Solidity skills are the relevant ones: setup-solidity-contracts, develop-secure-contracts, upgrade-solidity-contracts.
- Ask the user before a skill installs tools (including `curl ... | sh` installers), uses their accounts, deploys, or changes anything outside the working folder.

## How it works

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Use points

- Write an ERC-20
- Add access control
- Plan an upgradeable contract
- When to use it, from the skill: Use for Solidity or smart contract work.
- As part of a bigger job: Security: trailofbits-security for review, strix for testing your own app, openzeppelin for contracts.

## Help points

- Uses OpenZeppelin's own official skills.
- Sets up Solidity projects with OpenZeppelin Contracts.
- Writes secure contracts.
- Plans safe upgrades, and covers other languages too.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- Contracts built on audited building blocks. Security and reverse engineering (5) Finding weaknesses in what you own, and understanding shipped software. Where it is used: Security teams, software companies, crypto, auditors
- Widely reviewed building blocks.
- Fewer home-made bugs.
- Safer upgrades.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Blockchain, DeFi, tokens

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “Write a secure ERC-20 with OpenZeppelin.”
- “Create an ERC-20 with OpenZeppelin.”
- “Add role-based access control.”
- “Plan an upgradeable contract.”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).

## Rules and limits

- Fetch the pinned commit only; never switch to a newer upstream version unless the user asks. If the fetch fails, say so and stop instead of improvising a skill from memory.
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/bvt-solidity-standard.svg" width="20" alt=""> [**Solidity Standard**](../../../bvt-chain-ops/skills/bvt-solidity-standard) (`bvt-solidity-standard`): Authors and reviews Solidity for a token ecosystem using OpenZeppelin patterns.
- <img src="../../../../docs/icons/contract-upgrade-safety.svg" width="20" alt=""> [**Contract Upgrade Safety**](../../../bvt-smart-contracts/skills/contract-upgrade-safety) (`contract-upgrade-safety`): Validates that a Solidity contract upgrade preserves storage layout.
- <img src="../../../../docs/icons/smart-contract-audit-checklist.svg" width="20" alt=""> [**Pre-Audit Checklist**](../../../bvt-smart-contracts/skills/smart-contract-audit-checklist) (`smart-contract-audit-checklist`): Runs a pre-audit security review of Solidity contracts and produces a severity-classified report.

## Tips and common mistakes

- Extend library contracts instead of copying them.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is it official?** Yes, it loads OpenZeppelin's own skills.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [OpenZeppelin/openzeppelin-skills](https://github.com/OpenZeppelin/openzeppelin-skills), at the reviewed commit `584262af9e`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`openzeppelin.zip`](../../../../dist/openzeppelin.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
