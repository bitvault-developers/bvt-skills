<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/smart-contract-audit-checklist.svg" width="96" align="right" alt="Pre-Audit Checklist symbol">

# Pre-Audit Checklist

`smart-contract-audit-checklist` · part of [BVT Smart Contracts](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Runs a pre-audit security review of Solidity contracts and produces a severity-classified report.

## What it is

A pre-audit security review of Solidity contracts with a severity-ranked report.

In the skill's own words: Runs a pre-audit security review of Solidity contracts and produces a severity-classified report. Use when hardening contracts before deployment or before an external audit, covering SWC classes, reentrancy, access control, oracle manipulation, integer and rounding issues, proxy risks, and running Slither, Mythril, Echidna and Foundry invariant tests. This is not a substitute for a human audit.

It is one of 7 skills in the [BVT Smart Contracts](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Paid audits are costly and booked ahead. Sending unreviewed code wastes the auditors' time on simple issues.

## What it does

- **Order of operations:** slither . --checklist — triage every high/medium
- **Protocol-specific scope (typical crypto protocol):** Governance: can any path reach a timelock-owned function without the timelock? Is there any way to shorten or bypass the delay?
- **Always-check list:** Reentrancy (incl. cross-function and read-only) · access control on every mutating function · unchecked external call returns · oracle staleness · rounding direction and division-before-multiplication · unbounded loops...
- **Report format:** Per finding: severity (critical/high/medium/low/informational), location, description, impact, proof-of-concept or trigger condition, recommendation. Sort by severity. State explicitly what was not reviewed.
- **Standing limitation:** Automated analysis is incomplete and produces false negatives. Anything touching custody or stablecoin supply requires a human audit before mainnet. Say so in the report.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

- **Scope note:** for general methodology, defer to Trail of Bits' `secure-workflow-guide` and `token-integration-analyzer` if installed. This skill covers protocol-specific scope and tool invocation.

**Order of operations**

- `slither . --checklist` — triage every high/medium
- Special features review — upgradeability, ERC conformance, token integration
- Visual inspection — inheritance and call graphs (`slither . --print inheritance-graph,call-graph`)
- Property definition → fuzzing (Echidna / Foundry invariants)
- Manual review of the areas tools cannot reach

**Protocol-specific scope (typical crypto protocol)**

- **Governance:** can any path reach a timelock-owned function without the timelock? Is there any way to shorten or bypass the delay?
- **Bridge:** wrapped supply vs custodied backing — can they diverge? Replay protection on every proof.
- **Stablecoins:** who can mint, verified **on-chain** not from the repo layout. Redemption under a stale oracle.
- **Factory:** can a caller deploy a token that shadows an existing ticker?
- **Registries:** can an entry be repointed at an arbitrary address?

**Always-check list**

- Reentrancy (incl. cross-function and read-only) · access control on every mutating function · unchecked external call returns · oracle staleness · rounding direction and division-before-multiplication · unbounded loops · `delegatecall` targets · uninitialised proxies · storage collisions on upgrade · signature replay (chainId + nonce + deadline) · front-running / MEV on price-sensitive functions · pausability where…

**Report format**

- Per finding: **severity** (critical/high/medium/low/informational), location, description, impact, proof-of-concept or trigger condition, recommendation. Sort by severity. State explicitly what was **not** reviewed.

**Standing limitation**

- Automated analysis is incomplete and produces false negatives. Anything touching custody or stablecoin supply requires a human audit before mainnet. Say so in the report.

</details>

## How it works

1. You share the contract, code or error.
2. Claude loads the matching guide.
3. It runs the checks the guide lists.
4. It explains what is wrong and why.
5. It writes the fix.
6. It lists what to test on a test network.

## Use points

- Harden contracts before deployment or before an external audit
- When to use it, from the skill: Use when hardening contracts before deployment or before an external audit, covering SWC classes, reentrancy, access control, oracle manipulation, integer and rounding issues, proxy risks, and running Slither, Mythril, Echidna and Foundry invariant tests.

## Help points

- Reviews contracts against a checklist.
- Ranks findings by severity.
- Explains each issue.
- Writes a report.
- Catches upgrade and storage mistakes before they go on-chain.
- Explains confusing wallet errors.
- Prepares a contract for a paid audit.
- Keeps code on current standards.

## Benefit points

- Cheaper external audits because easy bugs are already fixed.
- A cleaner contract before audit.
- A shorter, cheaper audit.
- Fewer launch delays.
- Fewer failed transactions.
- Safer upgrades.
- Shorter audits.
- Happier users.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Blockchain projects, DeFi, token issuers, auditors

Typical users: Solidity developers, wallet and extension developers, dapp front-end developers and auditors.

## Say to Claude

- “Run the pre-audit checklist on this contract.”
- “Pre-audit this contract.”
- “Rank the risks in my staking contract.”
- “Write a pre-audit report.”

## What you get

- A diagnosis in simple words.
- Fixed code.
- A checklist or ranked report.
- Test steps.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Reentrancy (incl. cross-function and read-only) · access control on every mutating function · unchecked external call returns · oracle staleness · rounding direction and division-before-multiplication ·...
- Not a replacement for a professional audit.
- Always test on a test network first.

## Works well with

- <img src="../../../../docs/icons/bvt-contracts-bvm20.svg" width="20" alt=""> [**BVT contracts check (EVM and BVM20)**](../../../bvt-security/skills/bvt-contracts-bvm20) (`bvt-contracts-bvm20`): Test and scan your own EVM / BVM20 token and DeFi contracts on a local copy: Foundry invariant fuzzing (ready template), forge lint, Slither…
- <img src="../../../../docs/icons/trailofbits-security.svg" width="20" alt=""> [**Trail of Bits Security**](../../../bvt-skill-loaders/skills/trailofbits-security) (`trailofbits-security`): Trail of Bits security skills: smart contract and token integration review, audit prep, code maturity, secure workflows, Semgrep/CodeQL, fuzzing…
- <img src="../../../../docs/icons/openzeppelin.svg" width="20" alt=""> [**OpenZeppelin Contracts**](../../../bvt-skill-loaders/skills/openzeppelin) (`openzeppelin`): OpenZeppelin's official skills for secure smart contracts: set up Solidity projects with OpenZeppelin Contracts, write secure contracts, and plan…

## Tips and common mistakes

- Fix high findings and review again before the paid audit.
- Share the exact error text and the transaction hash.
- Check storage layout before every upgrade, even small ones.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Does it replace an audit?** No.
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

In the Claude apps (web, desktop, phone): download [`smart-contract-audit-checklist.zip`](../../../../dist/smart-contract-audit-checklist.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
