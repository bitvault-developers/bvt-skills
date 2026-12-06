<!-- bvt-docs:top:start -->
<p align="center"><img src=".claude-plugin/icon.png" width="112" alt="BVT Chain Ops symbol"></p>

# BVT Chain Ops

<p align="center"><code>bvt-chain-ops</code> · version 1.1.0 · 9 skills · MIT licence · by the BitVault Founding Team</p>
<!-- bvt-docs:top:end -->

Nine operations skills for running a blockchain project: contracts, governance, PoW and Besu Clique nodes, chain relaunches, the public edge, incidents, repo hygiene and docs.

| Skill | What it covers |
|---|---|
| <img src="../../docs/icons/besu-clique-ops.svg" width="28" alt=""> [`besu-clique-ops`](skills/besu-clique-ops) | Operates Hyperledger Besu nodes running Clique proof-of-authority consensus. |
| <img src="../../docs/icons/bvt-branding-and-docs.svg" width="28" alt=""> [`bvt-branding-and-docs`](skills/bvt-branding-and-docs) | Applies naming, attribution and documentation conventions to any external deliverable of a crypto project. |
| <img src="../../docs/icons/bvt-edge-ops.svg" width="28" alt=""> [`bvt-edge-ops`](skills/bvt-edge-ops) | Exposes and troubleshoots public endpoints (RPC, APIs, websites) through cloudflared tunnels and nginx. |
| <img src="../../docs/icons/bvt-governance-flow.svg" width="28" alt=""> [`bvt-governance-flow`](skills/bvt-governance-flow) | Executes changes through a two-of-three multisig and a 48-hour timelock. |
| <img src="../../docs/icons/bvt-incident-runbooks.svg" width="28" alt=""> [`bvt-incident-runbooks`](skills/bvt-incident-runbooks) | Responds to production incidents on a blockchain project. |
| <img src="../../docs/icons/bvt-l1-pow-ops.svg" width="28" alt=""> [`bvt-l1-pow-ops`](skills/bvt-l1-pow-ops) | Operates a proof-of-work L1 forked from Bitcoin or DigiByte, including multi-algorithm consensus. |
| <img src="../../docs/icons/bvt-solidity-standard.svg" width="28" alt=""> [`bvt-solidity-standard`](skills/bvt-solidity-standard) | Authors and reviews Solidity for a token ecosystem using OpenZeppelin patterns. |
| <img src="../../docs/icons/chain-relaunch-migration.svg" width="28" alt=""> [`chain-relaunch-migration`](skills/chain-relaunch-migration) | Migrates an EVM chain's full state into a new genesis for a relaunch or security remediation. |
| <img src="../../docs/icons/repo-ops-hygiene.svg" width="28" alt=""> [`repo-ops-hygiene`](skills/repo-ops-hygiene) | Keeps repositories free of secrets and safe to publish. |

Written for public use: replace the example tokens, chains and app names with your own. Made by the BitVault team.

## Install

```text
/plugin install bvt-chain-ops --marketplace bitvault-developers/bvt-skills
```

Or, in your terminal:

```bash
claude plugin install bvt-chain-ops --marketplace bitvault-developers/bvt-skills
```

For the Claude app, download single skills as zips from the [latest release](https://github.com/bitvault-developers/bvt-skills/releases/latest) or the [`dist`](../../dist) folder and upload them where you add skills in Claude's settings.

## Important

Engineering guidance, not a security audit and not legal advice. Have contracts and infrastructure that hold real value audited by professionals.

<!-- bvt-docs:more:start -->
## Why it exists

They exist because running a chain is mostly careful routine: adding a signer, changing a setting through a multisig, bringing an endpoint back, removing a leaked secret from history. A written routine prevents the mistake made under pressure.

They are written for small teams who run their own chain.

## Skill pages

Each skill in the table at the top has its own page with its full description: the problem it solves, what it does, use points, help points, benefit points, example requests, tips, and questions and answers. Tap a skill's name to open it.

## Key benefits

- Step-by-step routines for risky jobs.
- Faster recovery from incidents.
- Changes that pass through multisig and a waiting period.
- Endpoints that are easier to fix.
- Repositories free of secrets.
- A safe way to relaunch or migrate a chain.
- One Solidity standard for the team.
- Public documents that are consistent.

## Typical workflows

1. Incident: incident runbooks, then edge ops or node ops for the fix.
2. Upgrade: Solidity standard, governance flow, then deployment.
3. Before going public with code: repo hygiene and branding rules.

## How it works, step by step

1. You describe the job or the problem.
2. Claude loads the matching guide.
3. It gives the steps in order with the checks between them.
4. It writes the commands or config.
5. It says what to verify before and after.
6. It records what to write in the log.

## Help points

- Keeps calm order during an outage.
- Stops one person making an unchecked change.
- Makes rare jobs repeatable.
- Trains new operators.

## Benefit points

- Less downtime.
- Fewer human errors.
- Safer governance.
- A written history of changes.

These say what the plugin helps with. They are not measured results or promises.

## What you get

- A step-by-step plan.
- Commands and config files.
- Before-and-after checks.
- An incident or change note.

## Who it is for

Chain operators, DevOps engineers, validators, protocol developers and founders.

## Tips and common mistakes

- Practise the incident runbooks before you need them.
- Never change live state without a backup and a second person.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is it only for one chain?** The patterns fit any Besu Clique chain or Bitcoin-style proof-of-work chain.
- **Will Claude run commands on my servers?** No. It writes them; you run them.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../LICENSE). Any outside tool a skill uses keeps its own licence.

---

Part of [BVT Skills](../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../docs/SKILLS.md).
<!-- bvt-docs:more:end -->
