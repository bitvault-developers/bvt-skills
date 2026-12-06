<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-regulatory-translation.svg" width="96" align="right" alt="Regulatory &amp; Legal Translation symbol">

# Regulatory &amp; Legal Translation

`bvt-regulatory-translation` · part of [BVT i18n Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Handles translation of crypto legal, risk and regulatory content including white papers, disclosures and terms across jurisdictions.

## What it is

Handles translating legal, risk and regulatory text (white papers, disclosures, terms) across countries, and when machine translation is not allowed.

In the skill's own words: Handles translation of crypto legal, risk and regulatory content including white papers, disclosures and terms across jurisdictions. Use when translating a white paper, risk disclosure, terms of service or marketing communication for a regulated market, or when deciding whether content may be machine translated. This is engineering and process guidance, not legal advice.

It is one of 15 skills in the [BVT i18n Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

A white paper, risk warning or terms of service has legal weight. A loose translation can change what you promised, and some regulators require specific languages.

## What it does

- **The obligation is language-specific:** Under the EU's MiCA regime, a crypto-asset white paper must be published in an official language of the home Member State (or of the host Member State), must be fair, clear and not misleading, and — since the...
- **Version divergence is the real risk:** If the German translation of a risk disclosure uses softer language than the English original, or a technical term is rendered differently across the French and Spanish versions, that is a material inconsistency with...
- **Machine translation policy:** Public/free NMT endpoints are not acceptable for regulated content — they create a governance gap you cannot defend in an audit, and some free tiers retain content in a shared translation memory.
- **What counts as regulated content here:** White paper · risk disclosures · terms of service · privacy policy · KYC/AML notices · fee schedules · the in-app security namespace · any marketing communication making a claim about returns, safety or custody.
- **India:** FIU-IND-registered entities must maintain documented AML/KYC procedures and user-facing notices. Where a market expects local-language disclosure, the translated version is the one the user relies on — treat it as...
- **Practical rule:** If a sentence describes what happens to someone's money, who is liable, or what cannot be reversed, it does not go through the automated pipeline.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

- **Not legal advice.** Every rule below is a process control; the content itself must be reviewed by qualified counsel in each jurisdiction.

**The obligation is language-specific**

- Under the EU's MiCA regime, a crypto-asset white paper must be published in **an official language of the home Member State** (or of the host Member State), must be fair, clear and not misleading, and — since the implementing regulation — must be machine-readable **XHTML with Inline XBRL tagging** against the ESMA taxonomy. PDF-only submission no longer satisfies the requirement.
- The obligation attaches to a **public offer or admission to trading**, not to marketing activity alone. Marketing communications are separately regulated and the issuer remains liable for what a regional partner publishes in translation.

**Version divergence is the real risk**

- If the German translation of a risk disclosure uses softer language than the English original, or a technical term is rendered differently across the French and Spanish versions, that is **a material inconsistency with liability attached — not a drafting error.**
- **Lock the source document** before translation begins. No parallel edits.
- **Centralized term base** shared across every language pair and every surface (app, listing, docs, white paper).
- **Qualified legal linguists** per language pair — not the general UI translation vendor.
- **Version-lock**: every translation records the exact source version hash it derives from. A source change invalidates every downstream translation until re-reviewed.
- **Change log** per language, reviewable by counsel.
- Apply the same **XBRL tagging** across versions so regulators see structurally identical documents.

**Machine translation policy**

- **Public/free NMT endpoints are not acceptable for regulated content** — they create a governance gap you cannot defend in an audit, and some free tiers retain content in a shared translation memory. Regulated documents go through a controlled workflow with named human reviewers and a retained audit trail.
- AI-assisted drafting is fine as a first pass **inside** that controlled workflow, with human legal review before publication. The distinction is provenance and auditability, not the technology.

**What counts as regulated content here**

- White paper · risk disclosures · terms of service · privacy policy · KYC/AML notices · fee schedules · the in-app `security` namespace · any marketing communication making a claim about returns, safety or custody.

**India**

- FIU-IND-registered entities must maintain documented AML/KYC procedures and user-facing notices. Where a market expects local-language disclosure, the translated version is the one the user relies on — treat it as authoritative for that user, not as a courtesy copy.

**Practical rule**

- If a sentence describes what happens to someone's money, who is liable, or what cannot be reversed, it does not go through the automated pipeline. It goes through the legal workflow, in every language, with a named reviewer and a recorded source version.

</details>

## How it works

1. You ask about a language task or share the code.
2. Claude loads the matching playbook.
3. It applies the playbook's rules to your case.
4. It writes or fixes the code, strings or config.
5. It lists the checks to run.
6. It says where a human reviewer is needed.

## Use points

- Translate a risk warning
- Plan white-paper translations
- Decide human or machine translation
- When to use it, from the skill: Use when translating a white paper, risk disclosure, terms of service or marketing communication for a regulated market, or when deciding whether content may be machine translated.

## Help points

- Sorts content by legal risk.
- Says when machine translation is not acceptable.
- Sets a process with qualified translators and sign-off.
- Keeps versions of each language in step.
- Gives the right answer for a task most teams get wrong the first time.
- Explains why a rule exists, with examples.
- Keeps mobile, desktop, web and extension consistent.
- Protects users from misleading translated text.

## Benefit points

- Lower legal risk when entering regulated markets.
- Lower legal risk.
- Consistent disclosures.
- A record of who approved what.
- Fewer language bugs after release.
- Less rework when adding a language.
- Safer money and security screens.
- Faster entry into new markets.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Apps and websites with users in several countries, fintech, e-commerce, games, government services

Typical users: App developers, localisation managers, translators, designers, product and compliance teams.

## Say to Claude

- “Can I machine-translate our terms of service for Europe?”
- “Can I machine-translate my risk disclosure?”
- “Plan the translation of my white paper for the EU.”
- “Which documents need a certified translator?”

## What you get

- Correct code, strings or config for the task.
- A checklist of tests.
- A list of risks and what needs human review.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Process guidance only, not legal advice.
- Guidance, not legal advice. Legal and regulatory text needs a qualified reviewer.
- Rules for stores and laws change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-ai-translation-qa.svg" width="20" alt=""> [**AI Translation &amp; QA**](../../../bvt-i18n-playbooks/skills/bvt-ai-translation-qa) (`bvt-ai-translation-qa`): Uses large language models to translate app strings and reviews the output for quality, glossary adherence and safety before shipping.
- <img src="../../../../docs/icons/india-vasp-compliance.svg" width="20" alt=""> [**India VASP Compliance → Engineering Requirements**](../../../bvt-crypto-architecture/skills/india-vasp-compliance) (`india-vasp-compliance`): Translates India virtual digital asset regulatory obligations into engineering requirements.
- <img src="../../../../docs/icons/bvt-branding-and-docs.svg" width="20" alt=""> [**Branding &amp; Documentation Conventions**](../../../bvt-chain-ops/skills/bvt-branding-and-docs) (`bvt-branding-and-docs`): Applies naming, attribution and documentation conventions to any external deliverable of a crypto project.

## Tips and common mistakes

- Keep the source-language version as the legal master unless a lawyer says otherwise.
- Fix source strings first; bad source text makes bad translations in every language.
- Test with a fake long language before real translation.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is this legal advice?** No. It is process guidance; use a lawyer for the rules in each country.
- **Do I need all fifteen?** No. Claude loads only the one your task needs.
- **Is it only for crypto apps?** No. The examples are from crypto, but the rules are general.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../../../LICENSE). Any outside tool it uses keeps its own licence.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-i18n-playbooks@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`bvt-regulatory-translation.zip`](../../../../dist/bvt-regulatory-translation.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
