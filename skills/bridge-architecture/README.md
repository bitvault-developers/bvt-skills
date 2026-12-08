<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bridge-architecture.svg" width="96" align="right" alt="Bridge Architecture (custody-backed) symbol">

# Bridge Architecture (custody-backed)

`bridge-architecture` · part of [BVT Crypto Architecture](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Designs and audits a custody-backed bridge between a layer one chain and a layer two chain.

## What it is

Designs and audits a custody-backed bridge between a layer-one and a layer-two chain: mint and burn, validators and proofs.

In the skill's own words: Designs and audits a custody-backed bridge between a layer one chain and a layer two chain. Use when working on wrapped token mint and burn against custodied backing, validator sets and thresholds, proof verification, replay protection, pause controls and rate limits, or reconciling wrapped supply against backing.

It is one of 19 skills in the [BVT Crypto Architecture](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

A bridge moves value between chains. Bridges have suffered some of the largest losses in crypto because one flaw lets coins be created without backing.

## What it does

- **Model:** Wrapped supply on L2 is a claim on custodied L1 assets — the WBTC pattern. The invariant is absolute.
- **Flow:** Deposit: lock on L1 → N confirmations → validators attest → threshold reached → mint on L2.
- **Replay protection — the classic exploit class:** Every message carries a unique nonce, the source chain id, the destination chain id, and the bridge contract address. Processed nonces are recorded and re-execution reverts.
- **Validators:** Threshold signatures over the exact message hash, including all fields above.
- **Controls:** Pause, per-asset and global, callable by a guardian without the full delay.
- **Reconciliation:** Continuously compare wrapped supply against custodied backing per asset. Any divergence halts the bridge first and is investigated second. Publish the ratio.
- **Review checklist:** [ ] mint impossible without a verified L1 lock

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Model**

- Wrapped supply on L2 is a **claim on custodied L1 assets** — the WBTC pattern. The invariant is absolute:
- A fixed supply cap on the L2 side (e.g. 1B, no re-minting) means the bridge mints and burns **against** that cap rather than creating new units.

**Flow**

- **Deposit:** lock on L1 → N confirmations → validators attest → threshold reached → mint on L2. **Withdraw:** burn on L2 → N confirmations → validators attest → release on L1.
- Never mint before the L1 lock is final. Confirmation depth is the primary defence against a reorg minting unbacked supply.

**Replay protection — the classic exploit class**

- Every message carries a **unique nonce**, the **source chain id**, the **destination chain id**, and the **bridge contract address**. Processed nonces are recorded and re-execution reverts. A proof valid on one chain or one deployment must be invalid everywhere else.

**Validators**

- Threshold signatures over the exact message hash, including all fields above.
- Validator set changes go through the timelock; a set change is a governance event, not an operational one.
- Signature verification must reject duplicates from the same signer (the classic "N of N with one key repeated" bug).
- **A validator set restored from a genesis migration that dropped array contents will be empty while still reporting a count** — verify membership by reading elements, not length.

**Controls**

- Pause, per-asset and global, callable by a guardian without the full delay.
- Per-asset and per-window rate limits on mint and release.
- Large transfers escalate to manual review.
- A monitor that halts the bridge automatically on any supply/backing divergence.

**Reconciliation**

- Continuously compare wrapped supply against custodied backing per asset. **Any divergence halts the bridge first and is investigated second.** Publish the ratio.

**Review checklist**

- [ ] mint impossible without a verified L1 lock
- [ ] nonce + chain ids + contract address in the signed payload
- [ ] duplicate signer rejected
- [ ] confirmation depth ≥ documented reorg risk
- [ ] pause reachable without the timelock delay
- [ ] supply/backing monitor live and alerting

</details>

## How it works

1. You describe the system you want to build or fix.
2. Claude loads the matching guide.
3. It lays out the parts and how they talk.
4. It gives the safe build order.
5. It lists the failure cases and how to handle them.
6. It says what needs an audit or legal check.

## Use points

- Design a bridge
- Review mint and burn logic
- When to use it, from the skill: Use when working on wrapped token mint and burn against custodied backing, validator sets and thresholds, proof verification, replay protection, pause controls and rate limits, or reconciling wrapped supply against backing.

## Help points

- Designs lock, mint and burn flows.
- Sets validator and proof rules.
- Keeps supply on both sides in balance.
- Lists the attack paths to review.
- Shows the whole system before you commit to code.
- Warns about money-losing mistakes early.
- Gives engineers and founders one picture.
- Prepares you for an audit.

## Benefit points

- Bridges are the most attacked part of crypto; this reduces that risk.
- A bridge whose backing can be checked.
- Known risks handled early.
- A clear review list for auditors.
- Fewer redesigns.
- Safer user funds.
- Faster reviews.
- Clearer plans for investors and partners.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Blockchain operators, mining pools, infrastructure teams

Typical users: Exchange, wallet and chain builders, architects, backend engineers, founders and compliance leads.

## Say to Claude

- “Review my bridge's mint and burn design.”
- “Design a bridge between my L1 and L2.”
- “Audit my mint and burn logic.”
- “How do I prove backing on the bridge?”

## What you get

- A design with parts, data and flows.
- A build order.
- A list of risks and controls.
- Code or schema sketches where useful.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Never mint before the L1 lock is final. Confirmation depth is the primary defence against a reorg minting unbacked supply.
- Not a security audit and not legal advice.
- Laws differ by country and change; check the current rules.

## Works well with

- <img src="../../../../docs/icons/wrapped-token-factory.svg" width="20" alt=""> [**Wrapped Token Factory**](../../../bvt-crypto-architecture/skills/wrapped-token-factory) (`wrapped-token-factory`): Deploys and registers wrapped ERC-20 tokens through a wrapped-token factory contract.
- <img src="../../../../docs/icons/custody-and-key-management.svg" width="20" alt=""> [**Custody &amp; Key Management**](../../../bvt-crypto-architecture/skills/custody-and-key-management) (`custody-and-key-management`): Designs custody for exchange and treasury funds.
- <img src="../../../../docs/icons/smart-contract-audit-checklist.svg" width="20" alt=""> [**Pre-Audit Checklist**](../../../bvt-smart-contracts/skills/smart-contract-audit-checklist) (`smart-contract-audit-checklist`): Runs a pre-audit security review of Solidity contracts and produces a severity-classified report.

## Tips and common mistakes

- Monitor that minted supply never exceeds locked funds.
- Build the ledger first; everything else depends on it.
- Decide failure handling before the happy path.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Does it need an audit?** Yes. A bridge should always be professionally audited.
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

In the Claude apps (web, desktop, phone): download [`bridge-architecture.zip`](../../../../dist/bridge-architecture.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
