<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-contracts-bvm20.svg" width="96" align="right" alt="BVT contracts check (EVM and BVM20) symbol">

# BVT contracts check (EVM and BVM20)

`bvt-contracts-bvm20` · part of [BVT Security](../../) 1.3.1 · MIT licence · by the BitVault Founding Team

> Test and scan your own EVM / BVM20 token and DeFi contracts on a local copy: Foundry invariant fuzzing (ready template), forge lint, Slither, Echidna, Medusa and Halmos, with what each finds and their AGPL limits.

## What it is

Tests and scans your own EVM and BVM20 token and DeFi contracts on a local copy: Foundry invariant fuzzing (ready template), forge lint, Slither, Echidna, Medusa and Halmos.

In the skill's own words: Test and scan your own EVM / BVM20 token and DeFi contracts on a local copy: Foundry invariant fuzzing (ready template), forge lint, Slither, Echidna, Medusa and Halmos, with what each finds and their AGPL limits. Use before deploying or upgrading a token, swap, staking or lottery contract.

It is one of 9 skills in the [BVT Security](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

A token or DeFi contract cannot be changed easily after launch, and a logic mistake can drain funds. Reading the code is not enough; it must be tested with many random inputs.

## What it does

- **Invariant tests for a token (template):** Copy templates/test/BVM20.invariant.t.sol into the project's test/ folder, change the import and setUp() to deploy the real token exactly as production does, then.
- **Before deploying:** Run everything on the exact compiler version and settings used for deployment.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

- A runnable pipeline for the user's own Solidity contracts, from fastest to deepest. It complements the `smart-contract-audit-checklist` playbook (what to look for) and `bvt-sast` (quick patterns). Work only on a local copy or a local fork; never use a real deployer or treasury key.
- **1. Build and unit tests:** Foundry 1.10.1 (`forge`) · MIT / Apache-2.0 · compile errors, broken behaviour
- **2. Invariant fuzzing:** Foundry, template in `templates/` · MIT · supply changes, balances that do not add up, allowance bugs, missing reverts, over thousands of random call sequences
- **3. Lint:** `forge lint`, solhint 6.2.5 · MIT / Apache-2.0; solhint MIT · style and common-risk patterns (unchecked transfers, unsafe casts, `tx.origin`, low-level calls, naming)
- **4a. Detectors and Python fuzzing:** Wake 5.0.0 (Ackee Blockchain) · ISC · reentrancy, unchecked returns, unsafe delegatecall and more; fuzz tests written in Python
- **4. Static analysis:** Slither 0.11.6 · AGPL-3.0 · 100+ detectors: reentrancy, unprotected functions, shadowing, unchecked calls, wrong ERC-20 interfaces
- **5. Property fuzzing:** Echidna 2.4.0, Medusa 1.5.1 · AGPL-3.0 · properties you write (`echidna_*` functions) broken by deep sequences
- **6. Symbolic checks:** Halmos 0.3.3 · AGPL-3.0 · proves a Foundry `check_*` test for all inputs, or gives a counterexample
- …and 4 more points in this part of `SKILL.md`.

**Set up (on the user's computer, Linux, macOS or WSL)**

- Echidna and Medusa come as release binaries from github.com/crytic/echidna (v2.4.0) and github.com/crytic/medusa (v1.5.1).

**Invariant tests for a token (template)**

- Copy `templates/test/BVM20.invariant.t.sol` into the project's `test/` folder, change the import and `setUp()` to deploy the real token exactly as production does, then:
- With this in `foundry.toml`:
- The template checks that transfers never change the total supply, that all balances add up to the supply, that nobody holds more than exists, that approve sets the exact allowance and transferFrom reduces it, and that over-balance transfers revert. `templates/src/ExampleBVM20.sol` is only a stand-in so the template compiles (checked with solc 0.8.28, forge-std 1.17.0 and OpenZeppelin Contracts 5.4.0).
- Add invariants for the token's own rules: max supply and who may mint, fees adding up (fee-on-transfer tokens break `balancesAddUpToSupply`, so track fees), pause and blacklist behaviour, vesting and lock unlock times, and that upgrades keep storage (see `contract-upgrade-safety`).

**Scan and fuzz**

- For each finding: confirm it in the code, write a failing Foundry test that shows it, fix, and keep the test.

**Before deploying**

- Run everything on the exact compiler version and settings used for deployment.
- Admin powers (mint, pause, upgrade, fee changes) behind a multisig plus timelock, as in `bitvault-governance-flow`.
- A token that already holds user funds needs an independent human audit as well; these tools find bugs, they do not prove there are none.

**Rules**

- Own contracts only, on local copies or forks. Never send transactions to mainnet from a test, never put a funded key in a test, `.env` or CI.
- Explain each finding in simple words: who could take what, and the fix.

</details>

## Files that come with it

Reference guides and scripts in the skill's folder. Claude reads or runs them only when the task needs them.

- Other folders: `templates/`

## How it works

1. You point Claude at your own project or site.
2. Claude picks the right check for the job.
3. It runs the scanner on your machine or gives you the command.
4. It reads the results and removes false alarms.
5. It explains each finding: who could do what, and the fix.
6. You fix, and it runs the check again.

## Use points

- Fuzz a token's rules before deploying
- Scan a swap, staking or lottery contract
- Check an upgrade
- Learn what each tool finds
- When to use it, from the skill: Use before deploying or upgrading a token, swap, staking or lottery contract.

## Help points

- Gives a ready fuzz-test template that checks rules which must always hold.
- Runs lint and static scanners on a local copy.
- Explains each scanner warning in simple words.
- Separates real risks from style notes.
- Finds problems before attackers or reviewers do.
- Shows where a secret is without showing the secret.
- Tells real problems apart from noise.
- Gives one routine for every release.

## Benefit points

- Finds money-losing bugs before the contract is live and cannot be changed.
- Bugs found before real money is at risk.
- A cheaper, faster paid audit.
- Tests you can keep in CI.
- More trust from listing partners.
- Lower risk of leaks and break-ins.
- Free tools, no subscription.
- Your code stays on your machine.
- Good preparation for a paid audit.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Crypto, DeFi, token projects, auditors

Typical users: Developers, founders, security owners, DevOps engineers, auditors and crypto teams.

## Say to Claude

- “Fuzz my token contract before I deploy it.”
- “Test my BVM20 token contract.”
- “Write invariant tests for my staking contract.”
- “Run Slither on this and explain the findings.”
- “Is my token safe to launch?”

## What you get

- A findings list ranked by risk.
- The smallest fix for each finding.
- Commands and config you can reuse in CI.
- A report for the full audit.

## What you need

- Tools it may use: Python, WSL.

## Rules and limits

- Local copies only; never against live funds. Some tools are AGPL: read the licence notes.
- A runnable pipeline for the user's own Solidity contracts, from fastest to deepest. It complements the smart-contract-audit-checklist playbook (what to look for) and bvt-sast (quick patterns).
- AGPL: running Slither, Echidna, Medusa and Halmos on your own contracts creates no obligation. Do not copy their code into an app or this repo, and do not offer them to others as a hosted scanning service.
- The template checks that transfers never change the total supply, that all balances add up to the supply, that nobody holds more than exists, that approve sets the exact allowance and transferFrom reduces it...
- A token that already holds user funds needs an independent human audit as well; these tools find bugs, they do not prove there are none.
- Only code, apps and servers you own or are allowed to test.
- Scanners miss things; a clean scan is not proof of safety.

## Works well with

- <img src="../../../../docs/icons/smart-contract-audit-checklist.svg" width="20" alt=""> [**Pre-Audit Checklist**](../../../bvt-smart-contracts/skills/smart-contract-audit-checklist) (`smart-contract-audit-checklist`): Runs a pre-audit security review of Solidity contracts and produces a severity-classified report.
- <img src="../../../../docs/icons/openzeppelin.svg" width="20" alt=""> [**OpenZeppelin Contracts**](../../../bvt-skill-loaders/skills/openzeppelin) (`openzeppelin`): OpenZeppelin's official skills for secure smart contracts: set up Solidity projects with OpenZeppelin Contracts, write secure contracts, and plan…
- <img src="../../../../docs/icons/trailofbits-security.svg" width="20" alt=""> [**Trail of Bits Security**](../../../bvt-skill-loaders/skills/trailofbits-security) (`trailofbits-security`): Trail of Bits security skills: smart contract and token integration review, audit prep, code maturity, secure workflows, Semgrep/CodeQL, fuzzing…

## Tips and common mistakes

- Write down what must always be true (total supply, balances) before testing.
- Run the secrets scan on the whole git history, not only the latest files.
- Rotate any key that was ever committed, even if you delete it later.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Does it deploy anything?** No. It works on a local copy.
- **Is this an audit?** No. It prepares you for one.
- **Does it send my code anywhere?** No. The tools run locally.
- **Will it scan any website?** Only after you prove the site is yours.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../../../LICENSE). Any outside tool it uses keeps its own licence.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-security@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`bvt-contracts-bvm20.zip`](../../../../dist/bvt-contracts-bvm20.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
