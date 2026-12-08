<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/wrapped-token-factory.svg" width="96" align="right" alt="Wrapped Token Factory symbol">

# Wrapped Token Factory

`wrapped-token-factory` · part of [BVT Crypto Architecture](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Deploys and registers wrapped ERC-20 tokens through a wrapped-token factory contract.

## What it is

Deploys and registers wrapped ERC-20 tokens through the factory, with registries and deployment lists.

In the skill's own words: Deploys and registers wrapped ERC-20 tokens through a wrapped-token factory contract. Use when batch-deploying tokens, populating the token registry or backing registry, or preparing deployment manifests. The factory prepends its own prefix, so pass nativeTicker rather than symbol; registry entries restored from a genesis point at stale addresses and must be repointed after deployment.

It is one of 19 skills in the [BVT Crypto Architecture](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Wrapped tokens stand for assets from other chains. Deployed by hand, each one differs and records get lost.

## What it does

- **The prefix trap:** Pass nativeTicker, NOT symbol. The factory prepends its own prefix itself (for example W). Passing an already-prefixed symbol yields a double prefix such as WW… — wrong on every token in the batch, and only visible...
- **Source of truth:** The deployment manifest (a deployed.json-style file) is authoritative for the token set. Verify addresses have code before trusting any "N of M done" figure — a manifest can claim progress for addresses that were never...
- **Deployment:** Build all propose() transactions up front; round-trip verify.
- **Registry repointing — do not skip:** A registry restored from a genesis will report the right count while every entry points at a stale address from the old chain. totalTokens() reading the expected number proves nothing.
- **Gas:** Batch deploys are cheap on a private chain with --min-gas-price=0; do not let a gas estimate scare you off a correct batch size. Do confirm the block gas limit accommodates the batch.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**The prefix trap**

- **Pass `nativeTicker`, NOT `symbol`.** The factory prepends its own prefix itself (for example `W`). Passing an already-prefixed symbol yields a double prefix such as `WW…` — wrong on every token in the batch, and only visible after deployment.

**Source of truth**

- The deployment manifest (a `deployed.json`-style file) is authoritative for the token set. **Verify addresses have code** before trusting any "N of M done" figure — a manifest can claim progress for addresses that were never deployed.
- Known metadata gaps: no `coingeckoId` and no `logoURI` in the manifest. `nativeTicker` stands in for the CoinGecko id; `logoURI` is empty and must be filled by the logo pipeline (see `token-listing-metadata`).

**Deployment**

- Build all `propose()` transactions up front; round-trip verify.
- Batch ~20 tokens per proposal.
- Run the governance flow per batch (see `bvt-governance-flow` in the bvt-chain-ops plugin).
- After the eta, `timelock.execute(id)` per operation → `factory.batchDeploy` runs.
- Record the deployed addresses.

**Registry repointing — do not skip**

- A registry restored from a genesis will report the right **count** while every entry points at a **stale address from the old chain**. `totalTokens()` reading the expected number proves nothing.
- After deployment:
- `batchRegister` the NEW addresses into the token registry (batches of ~30, through the same governance flow).
- Populate the backing registry — if its owner is still the deployer, no timelock delay applies, so do it directly.
- Call `setOwner(timelock)` on the backing registry **only after** population.
- Spot-check by resolving several tickers end-to-end and confirming code exists at each address.

**Gas**

- Batch deploys are cheap on a private chain with `--min-gas-price=0`; do not let a gas estimate scare you off a correct batch size. Do confirm the block gas limit accommodates the batch.

</details>

## How it works

1. You describe the system you want to build or fix.
2. Claude loads the matching guide.
3. It lays out the parts and how they talk.
4. It gives the safe build order.
5. It lists the failure cases and how to handle them.
6. It says what needs an audit or legal check.

## Use points

- Batch-deploy tokens
- Fill the token registry
- When to use it, from the skill: Use when batch-deploying tokens, populating the token registry or backing registry, or preparing deployment manifests.

## Help points

- Deploys wrapped ERC-20 tokens through one factory.
- Registers them.
- Keeps deployment lists.
- Keeps every token to one standard.
- Shows the whole system before you commit to code.
- Warns about money-losing mistakes early.
- Gives engineers and founders one picture.
- Prepares you for an audit.

## Benefit points

- Many tokens deployed the same safe way.
- Identical, reviewed tokens.
- A complete registry.
- Faster new assets.
- Fewer redesigns.
- Safer user funds.
- Faster reviews.
- Clearer plans for investors and partners.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Blockchain projects, DeFi, token issuers, auditors

Typical users: Exchange, wallet and chain builders, architects, backend engineers, founders and compliance leads.

## Say to Claude

- “Prepare a batch deployment of 20 wrapped tokens.”
- “Deploy a wrapped token through the factory.”
- “Register a new wrapped asset.”
- “List all wrapped tokens deployed.”

## What you get

- A design with parts, data and flows.
- A build order.
- A list of risks and controls.
- Code or schema sketches where useful.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Pass nativeTicker, NOT symbol. The factory prepends its own prefix itself (for example W). Passing an already-prefixed symbol yields a double prefix such as WW… — wrong on every token in the batch, and only...
- The deployment manifest (a deployed.json-style file) is authoritative for the token set. Verify addresses have code before trusting any "N of M done" figure — a manifest can claim progress for addresses that...
- Call setOwner(timelock) on the backing registry only after population.
- Batch deploys are cheap on a private chain with --min-gas-price=0; do not let a gas estimate scare you off a correct batch size. Do confirm the block gas limit accommodates the batch.
- Not a security audit and not legal advice.
- Laws differ by country and change; check the current rules.

## Works well with

- <img src="../../../../docs/icons/bridge-architecture.svg" width="20" alt=""> [**Bridge Architecture (custody-backed)**](../../../bvt-crypto-architecture/skills/bridge-architecture) (`bridge-architecture`): Designs and audits a custody-backed bridge between a layer one chain and a layer two chain.
- <img src="../../../../docs/icons/bvt-solidity-standard.svg" width="20" alt=""> [**Solidity Standard**](../../../bvt-chain-ops/skills/bvt-solidity-standard) (`bvt-solidity-standard`): Authors and reviews Solidity for a token ecosystem using OpenZeppelin patterns.
- <img src="../../../../docs/icons/token-listing-metadata.svg" width="20" alt=""> [**Token Listing &amp; Metadata**](../../../bvt-crypto-architecture/skills/token-listing-metadata) (`token-listing-metadata`): Prepares token metadata and listing submissions.

## Tips and common mistakes

- Record every deployment address immediately.
- Build the ledger first; everything else depends on it.
- Decide failure handling before the happy path.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **What backs a wrapped token?** The original asset held in custody or a bridge.
- **Can it design my exchange?** It gives the design and build order. You still need engineers, audits and licences.
- **Does it cover my country's law?** One guide covers India. For others, use a local adviser.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../../../LICENSE). Any outside tool it uses keeps its own licence.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-crypto-architecture@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`wrapped-token-factory.zip`](../../../../dist/wrapped-token-factory.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
