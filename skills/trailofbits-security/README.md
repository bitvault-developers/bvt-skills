<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/trailofbits-security.svg" width="96" align="right" alt="Trail of Bits Security symbol">

# Trail of Bits Security

`trailofbits-security` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> Trail of Bits security skills: smart contract and token integration review, audit prep, code maturity, secure workflows, Semgrep/CodeQL, fuzzing, property testing, supply-chain risk, and bug triage.

## What it is

Trail of Bits security skills: smart-contract and token review, audit preparation, Semgrep and CodeQL, fuzzing, property testing and supply-chain risk.

In the skill's own words: Trail of Bits security skills: smart contract and token integration review, audit prep, code maturity, secure workflows, Semgrep/CodeQL, fuzzing, property testing, supply-chain risk, and bug triage. Use for security reviews and audits.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Deep security review needs methods that general coding help does not include.

## What it does

- Trail of Bits' collection (98 security skills), including its building-secure-contracts set for smart contracts.
- Smart contract and token integration review
- Audit prep
- Code maturity
- Secure workflows
- Semgrep/CodeQL
- Fuzzing
- Property testing
- Supply-chain risk
- Bug triage
- **How the loader works:** on first use it fetches trailofbits/skills at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[trailofbits/skills](https://github.com/trailofbits/skills):** 98 skill files at the pinned commit `e4dd0bb`

- **agentic-actions-auditor:** Audits GitHub Actions workflows for security vulnerabilities in AI agent integrations including Claude Code Action, Gemini CLI, OpenAI Codex, and…
- **audit-context-building:** Understand a codebase before looking for bugs in it - what each function assumes, what it guarantees, and what it depends on elsewhere. Use when…
- **algorand-vulnerability-scanner:** Scans Algorand smart contracts for 11 common vulnerabilities including rekeying attacks, unchecked transaction fees, missing field validations, and…
- **audit-prep-assistant:** Prepares codebases for security review using Trail of Bits' checklist. Helps set review goals, runs static analysis tools, increases test coverage…
- **cairo-vulnerability-scanner:** Scans Cairo/StarkNet smart contracts for 6 critical vulnerabilities including felt252 arithmetic overflow, L1-L2 messaging issues, address conversion…
- **code-maturity-assessor:** Systematic code maturity assessment using Trail of Bits' 9-category framework. Analyzes codebase for arithmetic safety, auditing practices, access…
- **cosmos-vulnerability-scanner:** Scans Cosmos SDK blockchain modules and CosmWasm contracts for consensus-critical vulnerabilities — chain halts, fund loss, state divergence. 25 core…
- **guidelines-advisor:** Smart contract development advisor based on Trail of Bits' best practices. Analyzes codebase to generate documentation/specifications, review…
- **secure-workflow-guide:** Guides through Trail of Bits' 5-step secure development workflow. Runs Slither scans, checks special features (upgradeability/ERC conformance/token…
- **solana-vulnerability-scanner:** Scans Solana programs for 6 critical vulnerabilities including arbitrary CPI, improper PDA validation, missing signer/ownership checks, and sysvar…
- **substrate-vulnerability-scanner:** Scans Substrate/Polkadot pallets for 7 critical vulnerabilities including arithmetic overflow, panic DoS, incorrect weights, and bad origin checks.…
- **token-integration-analyzer:** Token integration and implementation analyzer based on Trail of Bits' token integration checklist. Analyzes token implementations for ERC20/ERC721…
- **ton-vulnerability-scanner:** Scans TON (The Open Network) smart contracts for 3 critical vulnerabilities including integer-as-boolean misuse, fake Jetton contracts, and forward…
- **burpsuite-project-parser:** Searches and explores Burp Suite project files (.burp) from the command line. Use when searching response headers or bodies with regex patterns…

More names from the collection: c-review, chrome-mcp-troubleshooting, code-improver, pr-improver, skill-improver, review-pr, panel-review, constant-time-analysis, interpreting-culture-index, cvss-scoring, devcontainer-setup, differential-review, dimensional-analysis, dwarf-expert, entry-point-analyzer, firebase-apk-scanner, fp-check, gh-cli, github-triage, goal-prompt, let-fate-decide, modern-cpp, modern-python, mutation-testing, open-sourcing, implement-patch, patching-bugs, prove-patch, reproduce-bug, validate-bug, post-patch-validation, property-based-testing, adjudicate-regression, hunt-regressions, prepare-regression, regression-hunt, replay-regression, report-regressions, reproduce-regression, review-walkthrough, rust-review, second-opinion, semgrep-rule-creator, semgrep-rule-variant-creator, sharp-edges, spec-to-code-compliance, codeql, sarif-parsing, semgrep, supply-chain-risk-auditor, address-sanitizer, aflpp, atheris, cargo-fuzz, constant-time-testing, coverage-analysis, fuzzing-dictionary, fuzzing-obstacles, harness-writing, libafl, libfuzzer, ossfuzz, ruzzy, testing-handbook-generator, wycheproof, audit-augmentation, crypto-protocol-diagram, diagramming-code, genotoxic, graph-evolution, mermaid-to-proverif, slicing-code-context, trailmark, trailmark-finding-triage, trailmark-review-gate, trailmark-structural, trailmark-summary, trailmark-variant-neighborhood, vector-forge, variant-analysis, vulnerability-triage-brocards, writing-lean-proofs, yara-rule-authoring, zeroize-audit.

## How Claude uses it safely

**Use it**

- For smart contracts start with the building-secure-contracts skills (token-integration-analyzer, secure-workflow-guide, guidelines-advisor, audit-prep-assistant, code-maturity-assessor).
- Ask the user before a skill installs tools (including `curl ... | sh` installers), uses their accounts, deploys, or changes anything outside the working folder.

## How it works

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Use points

- Prepare for an audit
- Review a token integration
- Fuzz a contract
- Triage a bug
- When to use it, from the skill: Use for security reviews and audits.
- As part of a bigger job: Security: trailofbits-security for review, strix for testing your own app, openzeppelin for contracts.

## Help points

- Uses Trail of Bits' public security skills.
- Covers smart contract and token integration review.
- Covers audit preparation, static analysis and fuzzing.
- Covers supply-chain risk and bug triage.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- Audit-grade methods from a leading security firm.
- Methods from a known security firm.
- Deeper reviews.
- Better audit preparation.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Blockchain, security auditing, finance software

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “Prepare this contract for an external audit.”
- “Prepare my contracts for an audit.”
- “Review this token integration.”
- “Set up fuzzing for this library.”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).

## Rules and limits

- Fetch the pinned commit only; never switch to a newer upstream version unless the user asks. If the fetch fails, say so and stop instead of improvising a skill from memory.
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/bvt-security-audit.svg" width="20" alt=""> [**Security Audit**](../../../bvt-security/skills/bvt-security-audit) (`bvt-security-audit`): Security guidance and vulnerability review for your own codebases, APIs, services, CLI tools, libraries and daemons, by Cloudflare's security-audit…
- <img src="../../../../docs/icons/smart-contract-audit-checklist.svg" width="20" alt=""> [**Pre-Audit Checklist**](../../../bvt-smart-contracts/skills/smart-contract-audit-checklist) (`smart-contract-audit-checklist`): Runs a pre-audit security review of Solidity contracts and produces a severity-classified report.
- <img src="../../../../docs/icons/bvt-sast.svg" width="20" alt=""> [**BVT static code scan**](../../../bvt-security/skills/bvt-sast) (`bvt-sast`): Static code scan of your own JavaScript/TypeScript, Electron, Chrome extension, Python and Solidity code with BitVault's MIT rules on Semgrep CE or…

## Tips and common mistakes

- Use it on code you own.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is it a Trail of Bits audit?** No. It uses their public skills; it is not their service.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [trailofbits/skills](https://github.com/trailofbits/skills), at the reviewed commit `e4dd0bb5b1`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`trailofbits-security.zip`](../../../../dist/trailofbits-security.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
