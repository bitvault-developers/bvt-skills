<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/custody-and-key-management.svg" width="96" align="right" alt="Custody &amp; Key Management symbol">

# Custody &amp; Key Management

`custody-and-key-management` · part of [BVT Crypto Architecture](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Designs custody for exchange and treasury funds.

## What it is

Custody design for exchange and treasury funds: hot, warm and cold tiers, multisig, MPC, hardware modules and withdrawal approvals.

In the skill's own words: Designs custody for exchange and treasury funds. Use when splitting hot, warm and cold tiers, choosing between multisig, multi-party computation and hardware security modules, defining withdrawal approval thresholds, setting allowlists and velocity limits, planning key ceremonies, rotation and disaster recovery, or reviewing how signing keys are stored on a server.

It is one of 19 skills in the [BVT Crypto Architecture](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

An exchange holds other people's money. If one key or one person can move everything, one mistake or theft ends the business.

## What it does

- **Tiering:** Cold must be genuinely offline — not "a server we don't use much".
- **The honest threat model:** A host that holds the sole signing key controls everything that key controls. If the same machine can rewrite state, it already controls the chain outright.
- **Withdrawal controls (layer all of these):** destination allowlist with a 24h cool-down on additions
- **Key ceremony:** Documented, witnessed, recorded. Generate on an air-gapped device. Split backups (Shamir or geographic multisig), stored in separate physical locations. Test recovery on a schedule — an untested backup is not a backup.
- **Never:** a private key in plaintext in a repository, a config file, or a chat message

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Tiering**

- **hot:** 2–5% · automated signing · instant withdrawals
- **warm:** 5–10% · multisig or MPC, human approval · refills, larger withdrawals
- **cold:** 90%+ · air-gapped, geographically separated · reserves
- Cold must be **genuinely offline** — not "a server we don't use much".

**The honest threat model**

- **A host that holds the sole signing key controls everything that key controls.** If the same machine can rewrite state, it already controls the chain outright. Therefore:
- Multisig protects against **theft of one key by an external attacker**.
- Multisig does **not** protect against compromise of a host that holds a threshold of keys.
- Moving a second key onto the same server that holds the first collapses the property to single-key security. That may be an acceptable operational trade — but state it as such, never as defence in depth.
- A key that doubles as the chain's block-signing key is mixing roles; separate them.

**Withdrawal controls (layer all of these)**

- destination allowlist with a **24h cool-down** on additions
- per-user and platform-wide velocity limits
- amount thresholds escalating to manual approval, then to multi-approver
- anomaly checks: new destination, dormant account waking, withdrawal shortly after a password or 2FA change
- **simulate before broadcast** (see the Tenderly note in the skills catalogue)
- a hard kill switch that halts all outbound movement

**Key ceremony**

- Documented, witnessed, recorded. Generate on an air-gapped device. Split backups (Shamir or geographic multisig), stored in separate physical locations. **Test recovery on a schedule** — an untested backup is not a backup.

**Never**

- a private key in plaintext in a repository, a config file, or a chat message
- a key file readable by more than its owner (`chmod 600` minimum)
- password authentication where key authentication is possible
- reusing an operational key as a governance key
- If a key is exposed: **revoke its on-chain authority first**, rotate second, purge history third. Order matters — history purging while the key still holds authority achieves nothing.

</details>

## How it works

1. You describe the system you want to build or fix.
2. Claude loads the matching guide.
3. It lays out the parts and how they talk.
4. It gives the safe build order.
5. It lists the failure cases and how to handle them.
6. It says what needs an audit or legal check.

## Use points

- Plan cold storage
- Set withdrawal approval rules
- Choose multisig or MPC
- When to use it, from the skill: Use when splitting hot, warm and cold tiers, choosing between multisig, multi-party computation and hardware security modules, defining withdrawal approval thresholds, setting allowlists and velocity limits, planning key ceremonies, rotation and disaster recovery, or reviewing how signing keys are stored on a server.

## Help points

- Splits funds into hot, warm and cold tiers.
- Compares multisig, MPC and hardware modules.
- Designs withdrawal approvals.
- Plans key ceremonies and backups.
- Shows the whole system before you commit to code.
- Warns about money-losing mistakes early.
- Gives engineers and founders one picture.
- Prepares you for an audit.

## Benefit points

- Limits the damage if one key or one person is compromised.
- Limited loss if one part fails.
- No single point of control.
- Confidence for users and partners.
- Fewer redesigns.
- Safer user funds.
- Faster reviews.
- Clearer plans for investors and partners.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Crypto exchanges, brokers, payment companies, fintech, trading firms

Typical users: Exchange, wallet and chain builders, architects, backend engineers, founders and compliance leads.

## Say to Claude

- “Design hot, warm and cold wallet tiers.”
- “Design custody for my exchange.”
- “Multisig or MPC for my treasury?”
- “Set withdrawal approval rules.”

## What you get

- A design with parts, data and flows.
- A build order.
- A list of risks and controls.
- Code or schema sketches where useful.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Cold must be genuinely offline — not "a server we don't use much".
- Moving a second key onto the same server that holds the first collapses the property to single-key security. That may be an acceptable operational trade — but state it as such, never as defence in depth.
- Not a security audit and not legal advice.
- Laws differ by country and change; check the current rules.

## Works well with

- <img src="../../../../docs/icons/deposit-sweeping-and-reconciliation.svg" width="20" alt=""> [**Deposits, Sweeping &amp; Reconciliation**](../../../bvt-crypto-architecture/skills/deposit-sweeping-and-reconciliation) (`deposit-sweeping-and-reconciliation`): Implements deposit detection, crediting and sweeping for an exchange.
- <img src="../../../../docs/icons/bvt-governance-flow.svg" width="20" alt=""> [**Governance Flow**](../../../bvt-chain-ops/skills/bvt-governance-flow) (`bvt-governance-flow`): Executes changes through a two-of-three multisig and a 48-hour timelock.
- <img src="../../../../docs/icons/exchange-ledger-accounting.svg" width="20" alt=""> [**Exchange Ledger Accounting**](../../../bvt-crypto-architecture/skills/exchange-ledger-accounting) (`exchange-ledger-accounting`): Designs and audits an exchange internal balance ledger using double-entry accounting.

## Tips and common mistakes

- Keep only what daily withdrawals need in the hot tier.
- Build the ledger first; everything else depends on it.
- Decide failure handling before the happy path.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **What is MPC?** A way for several parties to sign together without any one holding the whole key.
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

In the Claude apps (web, desktop, phone): download [`custody-and-key-management.zip`](../../../../dist/custody-and-key-management.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
