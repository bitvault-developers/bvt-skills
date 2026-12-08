<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/india-vasp-compliance.svg" width="96" align="right" alt="India VASP Compliance → Engineering Requirements symbol">

# India VASP Compliance → Engineering Requirements

`india-vasp-compliance` · part of [BVT Crypto Architecture](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Translates India virtual digital asset regulatory obligations into engineering requirements.

## What it is

Turns India's virtual digital asset rules into engineering tasks: KYC and anti-money-laundering checks, Travel Rule, tax withholding and reporting.

In the skill's own words: Translates India virtual digital asset regulatory obligations into engineering requirements. Use when implementing know-your-customer and anti-money-laundering checks, the Travel Rule, tax withholding, sanctions screening or transaction reporting for a crypto exchange or wallet serving Indian users. This is engineering guidance and not legal advice; output must be reviewed by qualified counsel and a chartered accountant.

It is one of 19 skills in the [BVT Crypto Architecture](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

India has rules for crypto businesses on identity checks, reporting and tax. Engineers need them as tasks, not legal text.

## What it does

- **Status:** A VDA service provider is a reporting entity under the PMLA (Ministry of Finance notification, 7 March 2023; FIU-IND AML/CFT guidelines from 10 March 2023, updated 8 January 2026).
- **Schema requirements (design these in from migration one):** users: kycstatus, kyclevel, verifiedat, pepflag, riskscore,
- **Travel Rule — zero threshold in India:** Unlike the FATF-suggested ~USD/EUR 1,000 de-minimis, India applies no threshold. Full originator and beneficiary information must be collected, verified and transmitted for every VDA transfer, before or at the time of...
- **Tax withholding:** 1% TDS at the transaction point (§194S, Finance Act 2022, effective 1 July 2022). Deduct, deposit, and surface in the user's Form 26AS / AIS. Applies to crypto-to-crypto barter, not only crypto-to-fiat.
- **Sanctions screening:** Screen at onboarding, on KYC refresh, on every list update, and before every transfer against: UNSC consolidated lists — ISIL/Al-Qaida (1267/1989/2253) and Taliban (1988), verified daily; UAPA §51A domestic designations
- **Governance and reporting:** Appoint a Designated Director and a separate Principal Officer (two people, not one).
- **Forward-looking:** OECD CARF crypto reporting (~2027) is not yet in force but will require counterparty and account reporting; design the schema so it can be produced.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

- **Not legal advice.** Every rule below must be confirmed with counsel/CA before production. India's tax law recodification means **section numbers must be re-verified at build time**.

**Status**

- A VDA service provider is a **reporting entity under the PMLA** (Ministry of Finance notification, 7 March 2023; FIU-IND AML/CFT guidelines from 10 March 2023, updated 8 January 2026). The obligation is **activity-based, not presence-based** — serving Indian users triggers it regardless of where you are incorporated.

**Schema requirements (design these in from migration one)**

- Retrofitting these into a live ledger is far worse than carrying them from the start.

**Travel Rule — zero threshold in India**

- Unlike the FATF-suggested ~USD/EUR 1,000 de-minimis, **India applies no threshold**. Full originator and beneficiary information must be collected, verified and transmitted **for every VDA transfer**, before or at the time of transfer.
- Block the transfer if required fields are missing — do not queue and hope.
- Transfers to **unhosted wallets** are treated as higher risk: additional verification of control, and enhanced record-keeping.
- Counterparty VASP must be identified and its status recorded.

**Tax withholding**

- **1% TDS at the transaction point** (§194S, Finance Act 2022, effective 1 July 2022). Deduct, deposit, and surface in the user's Form 26AS / AIS. **Applies to crypto-to-crypto barter**, not only crypto-to-fiat.
- Thresholds: **₹50,000 per financial year for "specified persons"** (small individuals/HUFs) and **₹10,000 for everyone else** — sources conflict on which applies to whom, so **confirm the mapping with a CA before coding it**.
- **30% flat tax + 4% cess** on gains (§115BBH, from 1 April 2022). No loss set-off, no carry-forward, only cost of acquisition deductible. Users report via **Schedule VDA** in ITR-2/ITR-3.
- Provide downloadable per-user tax statements; this is a support-load reducer as much as a compliance one.

**Sanctions screening**

- Screen **at onboarding, on KYC refresh, on every list update, and before every transfer** against:
- UNSC consolidated lists — ISIL/Al-Qaida (1267/1989/2253) and Taliban (1988), **verified daily**
- UAPA §51A domestic designations
- WMD Act §12A proliferation-financing list
- On a match: **freeze immediately**, do not tip off the customer, and report to **FIU-IND and the Ministry of Home Affairs**. Log the screening event with the list version — you must be able to prove when you screened and against what.

**Governance and reporting**

- Appoint a **Designated Director** and a **separate Principal Officer** (two people, not one).
- File **STRs within 7 working days** of forming suspicion; also CTRs and counterfeit/cross-border reports as applicable.
- **Retain records ≥5 years.**
- Maintain written, board-approved AML/CFT policy, risk assessment, and training records — the documents are themselves an obligation.

**Forward-looking**

- OECD **CARF** crypto reporting (~2027) is not yet in force but will require counterparty and account reporting; design the schema so it can be produced.

</details>

## How it works

1. You describe the system you want to build or fix.
2. Claude loads the matching guide.
3. It lays out the parts and how they talk.
4. It gives the safe build order.
5. It lists the failure cases and how to handle them.
6. It says what needs an audit or legal check.

## Use points

- Plan compliance features
- Add tax withholding
- Prepare records for reporting
- When to use it, from the skill: Use when implementing know-your-customer and anti-money-laundering checks, the Travel Rule, tax withholding, sanctions screening or transaction reporting for a crypto exchange or wallet serving Indian users.

## Help points

- Turns the rules into engineering tasks.
- Covers KYC and anti-money-laundering checks.
- Covers the Travel Rule.
- Covers tax withholding and reporting.
- Shows the whole system before you commit to code.
- Warns about money-losing mistakes early.
- Gives engineers and founders one picture.
- Prepares you for an audit.

## Benefit points

- Engineering that matches the rules, so fewer legal surprises.
- Compliance built into the product.
- Fewer surprises from regulators.
- A task list engineers can follow.
- Fewer redesigns.
- Safer user funds.
- Faster reviews.
- Clearer plans for investors and partners.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Crypto exchanges, brokers, payment companies, fintech, trading firms

Typical users: Exchange, wallet and chain builders, architects, backend engineers, founders and compliance leads.

## Say to Claude

- “What must my exchange build for India compliance?”
- “What must my exchange build for India's rules?”
- “How do I implement tax withholding on trades?”
- “What data must I keep for reporting?”

## What you get

- A design with parts, data and flows.
- A build order.
- A list of risks and controls.
- Code or schema sketches where useful.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Engineering guidance, not legal advice. Confirm with a qualified adviser.
- Block the transfer if required fields are missing — do not queue and hope.
- 1% TDS at the transaction point (§194S, Finance Act 2022, effective 1 July 2022). Deduct, deposit, and surface in the user's Form 26AS / AIS. Applies to crypto-to-crypto barter, not only crypto-to-fiat.
- 30% flat tax + 4% cess on gains (§115BBH, from 1 April 2022). No loss set-off, no carry-forward, only cost of acquisition deductible. Users report via Schedule VDA in ITR-2/ITR-3.
- On a match: freeze immediately, do not tip off the customer, and report to FIU-IND and the Ministry of Home Affairs.
- Not a security audit and not legal advice.
- Laws differ by country and change; check the current rules.

## Works well with

- <img src="../../../../docs/icons/fiat-ramp-and-card.svg" width="20" alt=""> [**Fiat Ramp &amp; Card Programme**](../../../bvt-crypto-architecture/skills/fiat-ramp-and-card) (`fiat-ramp-and-card`): Integrates fiat on-ramp and off-ramp providers and crypto card issuing.
- <img src="../../../../docs/icons/bvt-regulatory-translation.svg" width="20" alt=""> [**Regulatory &amp; Legal Translation**](../../../bvt-i18n-playbooks/skills/bvt-regulatory-translation) (`bvt-regulatory-translation`): Handles translation of crypto legal, risk and regulatory content including white papers, disclosures and terms across jurisdictions.
- <img src="../../../../docs/icons/exchange-ledger-accounting.svg" width="20" alt=""> [**Exchange Ledger Accounting**](../../../bvt-crypto-architecture/skills/exchange-ledger-accounting) (`exchange-ledger-accounting`): Designs and audits an exchange internal balance ledger using double-entry accounting.

## Tips and common mistakes

- Confirm current rules with a qualified adviser before launch.
- Build the ledger first; everything else depends on it.
- Decide failure handling before the happy path.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is this legal advice?** No. It is engineering guidance; laws change.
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

In the Claude apps (web, desktop, phone): download [`india-vasp-compliance.zip`](../../../../dist/india-vasp-compliance.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
