<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-solidity-standard.svg" width="96" align="right" alt="Solidity Standard symbol">

# Solidity Standard

`bvt-solidity-standard` · part of [BVT Chain Ops](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Authors and reviews Solidity for a token ecosystem using OpenZeppelin patterns.

## What it is

Writes and reviews Solidity using OpenZeppelin patterns: wrapped tokens, token factory and stablecoins.

In the skill's own words: Authors and reviews Solidity for a token ecosystem using OpenZeppelin patterns. Use when writing or modifying contracts such as wrapped ERC-20s, a token factory, stablecoins, oracle consumers or registries, or when enforcing access control, reentrancy guards, checks-effects-interactions, SafeERC20 usage, and a two-of-three multisig plus 48-hour timelock governance convention.

It is one of 9 skills in the [BVT Chain Ops](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Contracts written in different styles are hard to review and hide bugs. A team needs one standard.

## What it does

- **Defaults:** Solidity: pin an exact version, never a caret range, in production contracts.
- **Governance convention:** Ownership of production contracts belongs to the AdminTimelock (48h delay, 14d grace), whose proposer and guardian is the 2-of-3 multisig. See bvt-governance-flow for the execution path.
- **Review checklist:** [ ] No unbounded loop over user-controlled length
- **Naming and constants:** Token identity is fixed and documented: one name, ticker and role per token. Bridge or wrapper contracts are plumbing, not extra tokens. Retired or merged tokens are never referenced in new code or docs.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Defaults**

- Solidity: pin an exact version, never a caret range, in production contracts.
- Use **OpenZeppelin** implementations rather than hand-rolled ones. Prefer generating via the OpenZeppelin Contracts MCP over writing from memory.
- `AccessControl` with named roles for anything multi-actor; `Ownable2Step` only for single-owner contracts.
- `SafeERC20` for every external token call. Never trust a bare `transfer` return.
- `ReentrancyGuard` on any function that makes an external call before finalising state.
- **Checks → Effects → Interactions**, always, even where a guard exists.
- Custom errors over revert strings.
- Emit an event for every state change that off-chain systems track.

**Governance convention**

- Ownership of production contracts belongs to the **AdminTimelock** (48h delay, 14d grace), whose proposer and guardian is the **2-of-3 multisig**. See `bvt-governance-flow` for the execution path.
- Deliberate exceptions must be documented in the contract's NatSpec with the reason — e.g. a registry whose owner is still the deployer because it must be populated before handover. Call `setOwner(timelock)` only **after** population.

**Review checklist**

- [ ] No unbounded loop over user-controlled length
- [ ] No `delegatecall` to a non-constant target
- [ ] Every external call's return value handled
- [ ] Oracle reads have staleness + round-completeness checks
- [ ] Division before multiplication eliminated; rounding direction chosen deliberately and documented
- [ ] Access control on every state-mutating external function
- [ ] Pausability where funds move
- [ ] Upgrade path checked: storage layout unchanged or append-only, initializers protected, no selector clashes
- …and 1 more points in this part of `SKILL.md`.

**Naming and constants**

- Token identity is fixed and documented: one name, ticker and role per token. Bridge or wrapper contracts are plumbing, **not** extra tokens. Retired or merged tokens are never referenced in new code or docs.

</details>

## How it works

1. You describe the job or the problem.
2. Claude loads the matching guide.
3. It gives the steps in order with the checks between them.
4. It writes the commands or config.
5. It says what to verify before and after.
6. It records what to write in the log.

## Use points

- Write or change a contract
- Review a contract
- When to use it, from the skill: Use when writing or modifying contracts such as wrapped ERC-20s, a token factory, stablecoins, oracle consumers or registries, or when enforcing access control, reentrancy guards, checks-effects-interactions, SafeERC20 usage, and a two-of-three multisig plus 48-hour timelock governance convention.
- As part of a bigger job: Upgrade: Solidity standard, governance flow, then deployment.

## Help points

- Uses OpenZeppelin patterns.
- Covers wrapped tokens, the token factory and stablecoins.
- Sets naming, layout and comment rules.
- Sets testing expectations.
- Keeps calm order during an outage.
- Stops one person making an unchecked change.
- Makes rare jobs repeatable.
- Trains new operators.

## Benefit points

- Consistent, safer contracts.
- Contracts that read alike.
- Faster reviews.
- Fewer home-made security mistakes.
- Less downtime.
- Fewer human errors.
- Safer governance.
- A written history of changes.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Blockchain projects, DeFi, token issuers, auditors

Typical users: Chain operators, DevOps engineers, validators, protocol developers and founders.

## Say to Claude

- “Write a wrapped ERC-20 to our standard.”
- “Write this token to our Solidity standard.”
- “Review my contract against the standard.”
- “Which OpenZeppelin base should I use?”

## What you get

- A step-by-step plan.
- Commands and config files.
- Before-and-after checks.
- An incident or change note.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Solidity: pin an exact version, never a caret range, in production contracts.
- AccessControl with named roles for anything multi-actor; Ownable2Step only for single-owner contracts.
- SafeERC20 for every external token call. Never trust a bare transfer return.
- Deliberate exceptions must be documented in the contract's NatSpec with the reason — e.g. a registry whose owner is still the deployer because it must be populated before handover.
- Guidance for operators; test on a copy before touching a live chain.
- Not a security audit.

## Works well with

- <img src="../../../../docs/icons/openzeppelin.svg" width="20" alt=""> [**OpenZeppelin Contracts**](../../../bvt-skill-loaders/skills/openzeppelin) (`openzeppelin`): OpenZeppelin's official skills for secure smart contracts: set up Solidity projects with OpenZeppelin Contracts, write secure contracts, and plan…
- <img src="../../../../docs/icons/smart-contract-audit-checklist.svg" width="20" alt=""> [**Pre-Audit Checklist**](../../../bvt-smart-contracts/skills/smart-contract-audit-checklist) (`smart-contract-audit-checklist`): Runs a pre-audit security review of Solidity contracts and produces a severity-classified report.
- <img src="../../../../docs/icons/contract-upgrade-safety.svg" width="20" alt=""> [**Contract Upgrade Safety**](../../../bvt-smart-contracts/skills/contract-upgrade-safety) (`contract-upgrade-safety`): Validates that a Solidity contract upgrade preserves storage layout.

## Tips and common mistakes

- Use audited library code before writing your own.
- Practise the incident runbooks before you need them.
- Never change live state without a backup and a second person.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Why OpenZeppelin?** Its contracts are widely used and reviewed.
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

In the Claude apps (web, desktop, phone): download [`bvt-solidity-standard.zip`](../../../../dist/bvt-solidity-standard.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
