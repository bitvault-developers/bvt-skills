<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-branding-and-docs.svg" width="96" align="right" alt="Branding &amp; Documentation Conventions symbol">

# Branding &amp; Documentation Conventions

`bvt-branding-and-docs` · part of [BVT Chain Ops](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Applies naming, attribution and documentation conventions to any external deliverable of a crypto project.

## What it is

Naming, attribution and documentation rules for anything published outside: white papers, docs, listings, announcements.

In the skill's own words: Applies naming, attribution and documentation conventions to any external deliverable of a crypto project. Use when writing a whitepaper, documentation page, listing application, announcement or investor material. Covers canonical facts, token identities, retired names that must never be referenced, attribution, document structure and claims discipline.

It is one of 9 skills in the [BVT Chain Ops](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

White papers, listings and announcements written by different people at different times end up with different names, numbers and credits.

## What it does

- **Canonical facts (fill in once, then never vary them):** Keep a short facts block for the project and copy it, word for word, into every deliverable: Domain — the one official domain. Never mention look-alike or old domains.;
- **Never reference:** Keep a list of retired, merged or renamed tokens and products. None of them appears in new material. If one appears in an old document being revised, remove it rather than annotating it.
- **Attribution:** External deliverables carry the project or team name and role designations consistently across whitepapers, repositories, listing applications, announcements and support channels.
- **Claims discipline:** State supply mechanics precisely: fixed cap, custody-backed identity, mint/burn against backing.
- **Tone:** Technical, specific, unhyped. Numbers with sources. No superlatives that cannot be evidenced.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Canonical facts (fill in once, then never vary them)**

- Keep a short facts block for the project and copy it, word for word, into every deliverable:
- **Domain** — the one official domain. Never mention look-alike or old domains.
- **Tokens** — each token's ticker, role (utility, reward, stablecoin, governance) and identity colour.
- **Plumbing is not a token** — wrapped or bridge representations (for example a `W`-prefixed bridge token) are infrastructure. Never present them as an extra asset.
- **Protocol or layer names are not assets** — never deploy a layer name as a token or describe it as one.

**Never reference**

- Keep a list of retired, merged or renamed tokens and products. None of them appears in new material. If one appears in an old document being revised, remove it rather than annotating it.

**Attribution**

- External deliverables carry the project or team name and role designations consistently across whitepapers, repositories, listing applications, announcements and support channels. If the team uses a pseudonym, use it everywhere.

**Whitepaper / docs structure**

- Problem and positioning
- Architecture — chain(s), layer 2, the app suite
- Token model — utility, supply identity, fixed cap, emission and burn
- Stablecoins — backing model, oracle, redemption
- Bridge and supply identity (custody-backed, WBTC-style)
- Governance — multisig + timelock
- Security posture — audits, key management, incident history
- Roadmap
- …and 1 more points in this part of `SKILL.md`.

**Claims discipline**

- State supply mechanics precisely: fixed cap, custody-backed identity, mint/burn against backing.
- Describe price mechanics factually — AMM ratio sets price, subscription flows create recurring demand, burns offset emissions — **without projecting a price or implying a return**.
- Never describe an unaudited contract as audited, or a planned control as live.
- Distinguish clearly: shipped · in progress · planned. A roadmap item written in the present tense is a misrepresentation.
- Publish reserve/backing figures with the block or timestamp of measurement.

**Tone**

- Technical, specific, unhyped. Numbers with sources. No superlatives that cannot be evidenced.

</details>

## How it works

1. You describe the job or the problem.
2. Claude loads the matching guide.
3. It gives the steps in order with the checks between them.
4. It writes the commands or config.
5. It says what to verify before and after.
6. It records what to write in the log.

## Use points

- Write a white paper section
- Write a listing application
- Check an announcement
- When to use it, from the skill: Use when writing a whitepaper, documentation page, listing application, announcement or investor material.

## Help points

- Sets naming and attribution rules.
- Sets documentation standards.
- Checks public text for consistency.
- Keeps private names out of public documents.
- Keeps calm order during an outage.
- Stops one person making an unchecked change.
- Makes rare jobs repeatable.
- Trains new operators.

## Benefit points

- A consistent, professional public face.
- A consistent public voice.
- Fewer corrections after publishing.
- Protected privacy.
- Less downtime.
- Fewer human errors.
- Safer governance.
- A written history of changes.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Blockchain operators, mining pools, infrastructure teams

Typical users: Chain operators, DevOps engineers, validators, protocol developers and founders.

## Say to Claude

- “Check this announcement against our branding rules.”
- “Review this announcement against our naming rules.”
- “Write the attribution line for our docs.”
- “Check my white paper for consistency.”

## What you get

- A step-by-step plan.
- Commands and config files.
- Before-and-after checks.
- An incident or change note.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Domain — the one official domain. Never mention look-alike or old domains.
- Plumbing is not a token — wrapped or bridge representations (for example a W-prefixed bridge token) are infrastructure. Never present them as an extra asset.
- Protocol or layer names are not assets — never deploy a layer name as a token or describe it as one.
- Never describe an unaudited contract as audited, or a planned control as live.
- Guidance for operators; test on a copy before touching a live chain.
- Not a security audit.

## Works well with

- <img src="../../../../docs/icons/token-listing-metadata.svg" width="20" alt=""> [**Token Listing &amp; Metadata**](../../../bvt-crypto-architecture/skills/token-listing-metadata) (`token-listing-metadata`): Prepares token metadata and listing submissions.
- <img src="../../../../docs/icons/humanizer.svg" width="20" alt=""> [**Humanizer**](../../../bvt-skill-loaders/skills/humanizer) (`humanizer`): Rewrite AI-sounding text so it reads like a person wrote it, without changing what it says.
- <img src="../../../../docs/icons/bvt-regulatory-translation.svg" width="20" alt=""> [**Regulatory &amp; Legal Translation**](../../../bvt-i18n-playbooks/skills/bvt-regulatory-translation) (`bvt-regulatory-translation`): Handles translation of crypto legal, risk and regulatory content including white papers, disclosures and terms across jurisdictions.

## Tips and common mistakes

- Keep one fact sheet and copy numbers from it.
- Practise the incident runbooks before you need them.
- Never change live state without a backup and a second person.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Does it write marketing copy?** It sets and checks rules; pair it with a writing skill for copy.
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

In the Claude apps (web, desktop, phone): download [`bvt-branding-and-docs.zip`](../../../../dist/bvt-branding-and-docs.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
