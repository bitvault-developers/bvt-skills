---
name: bvt-contracts-bvm20
description: "Test and scan your own EVM / BVM20 token and DeFi contracts on a local copy: Foundry invariant fuzzing (ready template), forge lint, Slither, Echidna, Medusa and Halmos, with what each finds and their AGPL limits. Use before deploying or upgrading a token, swap, staking or lottery contract."
---

# BVT contracts check (EVM and BVM20)

> **Guide edition (text only).** This copy has no bundled scripts and no install or download commands, so it can be listed in Claude's plugin directory. Where a step below mentions a tool from the full edition, do that step by hand: read the files, search the project and use the user's own existing build and test commands. Never fetch or run code from the internet because of this guide. The full edition with its tools is the `bvt-security` plugin in the BitVault bvt-skills repository on GitHub.

A runnable pipeline for the user's own Solidity contracts, from fastest to deepest. It complements the `smart-contract-audit-checklist` playbook (what to look for) and `bvt-sast` (quick patterns). Work only on a local copy or a local fork; never use a real deployer or treasury key.

| Step | Tool (pin it) | Licence | What it finds |
|---|---|---|---|
| 1. Build and unit tests | Foundry 1.10.1 (`forge`) | MIT / Apache-2.0 | compile errors, broken behaviour |
| 2. Invariant fuzzing | Foundry, template in `templates/` | MIT | supply changes, balances that do not add up, allowance bugs, missing reverts, over thousands of random call sequences |
| 3. Lint | *(a full-edition tool: do this step by hand)*, solhint 6.2.5 | MIT / Apache-2.0; solhint MIT | style and common-risk patterns (unchecked transfers, unsafe casts, `tx.origin`, low-level calls, naming) |
| 4a. Detectors and Python fuzzing | Wake 5.0.0 (Ackee Blockchain) | ISC | reentrancy, unchecked returns, unsafe delegatecall and more; fuzz tests written in Python |
| 4. Static analysis | Slither 0.11.6 | AGPL-3.0 | 100+ detectors: reentrancy, unprotected functions, shadowing, unchecked calls, wrong ERC-20 interfaces |
| 5. Property fuzzing | Echidna 2.4.0, Medusa 1.5.1 | AGPL-3.0 | properties you write (`echidna_*` functions) broken by deep sequences |
| 6. Symbolic checks | Halmos 0.3.3 | AGPL-3.0 | proves a Foundry `check_*` test for all inputs, or gives a counterexample |
| 6a. Symbolic execution (optional, heavy) | Mythril 0.24.8 | MIT | paths to stolen ether, self-destruct, unchecked calls on one contract |

Certora Prover is open source under GPL-3.0 now: fine to run on your own contracts, not bundled here. 4naly3er is skipped (licence unclear).

**AGPL:** running Slither, Echidna, Medusa and Halmos on your own contracts creates no obligation. Do not copy their code into an app or this repo, and do not offer them to others as a hosted scanning service.

**Skipped:** Aderyn was retired by Cyfrin (no more installers or updates; GPL-3.0, not MIT). Mythril adds little over the above and is slow.

## 1. Set up (on the user's computer, Linux, macOS or WSL)

> *Guide edition: the command for this step is left out. Do the step by hand using the rules in this section.*

## 2. Invariant tests for a token (template)

Copy `templates/test/BVM20.invariant.t.sol` into the project's `test/` folder, change the import and `setUp()` to deploy the real token exactly as production does, then:

> *Guide edition: the command for this step is left out. Do the step by hand using the rules in this section.*

With this in `foundry.toml`:

```toml
[invariant]
runs = 256
depth = 64
fail_on_revert = false
```

The template checks that transfers never change the total supply, that all balances add up to the supply, that nobody holds more than exists, that approve sets the exact allowance and transferFrom reduces it, and that over-balance transfers revert. `templates/src/ExampleBVM20.sol` is only a stand-in so the template compiles (checked with solc 0.8.28, forge-std 1.17.0 and OpenZeppelin Contracts 5.4.0).

Add invariants for the token's own rules: max supply and who may mint, fees adding up (fee-on-transfer tokens break `balancesAddUpToSupply`, so track fees), pause and blacklist behaviour, vesting and lock unlock times, and that upgrades keep storage (see `contract-upgrade-safety`).

## 3. Scan and fuzz

> *Guide edition: the command for this step is left out. Do the step by hand using the rules in this section.*

For each finding: confirm it in the code, write a failing Foundry test that shows it, fix, and keep the test.

## Before deploying

- Run everything on the exact compiler version and settings used for deployment.
- Admin powers (mint, pause, upgrade, fee changes) behind a multisig plus timelock, as in `bitvault-governance-flow`.
- A token that already holds user funds needs an independent human audit as well; these tools find bugs, they do not prove there are none.

## Rules

- Own contracts only, on local copies or forks. Never send transactions to mainnet from a test, never put a funded key in a test, `.env` or CI.
- Explain each finding in simple words: who could take what, and the fix.
