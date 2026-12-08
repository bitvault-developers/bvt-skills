<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/repo-ops-hygiene.svg" width="96" align="right" alt="Repo &amp; Ops Hygiene symbol">

# Repo &amp; Ops Hygiene

`repo-ops-hygiene` · part of [BVT Chain Ops](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Keeps repositories free of secrets and safe to publish.

## What it is

Keeps repositories free of secrets and safe to publish: scanning, removing a secret from git history, leak response, ignore rules and pre-commit hooks.

In the skill's own words: Keeps repositories free of secrets and safe to publish. Use when scanning for keys, purging a secret from git history, responding to a leak, configuring ignore rules and pre-commit hooks, or replacing password authentication with SSH keys. A text search is insufficient because compiled artifacts hide key material, so a byte-level binary scan is required.

It is one of 9 skills in the [BVT Chain Ops](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Repositories collect secrets, large files and personal details. Making one public without cleaning it leaks them for good.

## What it does

- **Scanning — two passes, always:** Text pass — git grep, gitleaks, trufflehog across all refs.
- **Multi-repo trap:** If a secret existed in two repos and only one was rewritten, the un-rewritten one still carries it. Remove its origin remote so it cannot push, and treat it as contaminated until rewritten.
- **Prevention:** .gitignore for .env, .key, key, keystore/, .pem, secrets/
- **Credentials handling:** Never request, echo, or repeat a credential. If one appears in a conversation or a log, say so once, plainly, and move on — do not restate it.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Scanning — two passes, always**

- **Text pass** — `git grep`, `gitleaks`, `trufflehog` across all refs.
- **Binary pass** — scan raw bytes of every object.
- **The text pass silently skips compiled artifacts.** A real case: a binary scan caught plaintext key material in two `.pyc` files that the text pass had reported clean. Never conclude "clean" from a text grep alone.
- Check working tree, all branches, all tags, and stashes.

**If a secret is committed**

- Order matters:
- **Revoke the secret's authority first.** On-chain: strip every role the key holds (minter, admin, oracle updater, fee destination, proposer). Off-chain: rotate the credential at the provider. Purging history while the key still holds authority achieves nothing.
- **Rotate** to a new key.
- **Purge history** — `git filter-repo` (or BFG), then force-push.
- **Verify** with both scan passes.
- **Ask the host to expunge stale unreachable objects** — a force-push does not delete them, and they remain fetchable by hash until the host garbage-collects.
- **Every clone must be deleted and re-cloned**, not pulled. A pull re-introduces the purged objects.

**Multi-repo trap**

- If a secret existed in two repos and only one was rewritten, the un-rewritten one still carries it. Remove its `origin` remote so it cannot push, and treat it as contaminated until rewritten. Document which repo is clean and which is the working copy.
- A workable split: develop in the working repo (which holds `.env`, `node_modules`, tooling), **copy changed files** into the clean repo, and commit and push only from there.

**Prevention**

- `.gitignore` for `.env*`, `*.key`, `key`, `keystore/`, `*.pem`, `secrets/`
- pre-commit hook running a secret scanner; CI job that fails the build on a hit
- **never** commit a key file "temporarily"
- keep test keys in a clearly named directory and confirm none matches a live address

**Credentials handling**

- Never request, echo, or repeat a credential. If one appears in a conversation or a log, say so once, plainly, and move on — do not restate it.
- **Replace password auth with keys:**
- Key files `chmod 600`. Rotate on any suspicion.

</details>

## How it works

1. You describe the job or the problem.
2. Claude loads the matching guide.
3. It gives the steps in order with the checks between them.
4. It writes the commands or config.
5. It says what to verify before and after.
6. It records what to write in the log.

## Use points

- Scan before making a repo public
- Clean a leaked key
- Add a pre-commit check
- When to use it, from the skill: Use when scanning for keys, purging a secret from git history, responding to a leak, configuring ignore rules and pre-commit hooks, or replacing password authentication with SSH keys.

## Help points

- Scans for secrets.
- Removes a secret from git history.
- Sets ignore rules and pre-commit hooks.
- Gives leak response steps.
- Keeps calm order during an outage.
- Stops one person making an unchecked change.
- Makes rare jobs repeatable.
- Trains new operators.

## Benefit points

- Prevents leaked keys, the most common and most costly mistake. Translation and language playbooks (15) Fifteen detailed playbooks for shipping an app in many languages. Written for BitVault apps; the public copies (named bvt-*) work for any app. Where it is used: Apps and websites with users in several countries, fintech, e-commerce, games, government services
- Repositories safe to publish.
- Leaks handled fast.
- Cleaner history.
- Less downtime.
- Fewer human errors.
- Safer governance.
- A written history of changes.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Every team that uses git

Typical users: Chain operators, DevOps engineers, validators, protocol developers and founders.

## Say to Claude

- “Check this repo for secrets before I make it public.”
- “Is this repo safe to make public?”
- “Remove this key from my git history.”
- “Set up pre-commit hooks.”

## What you get

- A step-by-step plan.
- Commands and config files.
- Before-and-after checks.
- An incident or change note.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- The text pass silently skips compiled artifacts. A real case: a binary scan caught plaintext key material in two .pyc files that the text pass had reported clean. Never conclude "clean" from a text grep alone.
- If a secret existed in two repos and only one was rewritten, the un-rewritten one still carries it. Remove its origin remote so it cannot push, and treat it as contaminated until rewritten.
- A workable split: develop in the working repo (which holds .env, nodemodules, tooling), copy changed files into the clean repo, and commit and push only from there.
- never commit a key file "temporarily"
- Guidance for operators; test on a copy before touching a live chain.
- Not a security audit.

## Works well with

- <img src="../../../../docs/icons/bvt-secrets-scan.svg" width="20" alt=""> [**BVT secrets scan**](../../../bvt-security/skills/bvt-secrets-scan) (`bvt-secrets-scan`): Find leaked API keys, passwords, tokens and private keys in your own code and its whole git history with Betterleaks (MIT), never printing a secret…
- <img src="../../../../docs/icons/bvt-deps-supplychain.svg" width="20" alt=""> [**BVT dependencies and supply chain**](../../../bvt-security/skills/bvt-deps-supplychain) (`bvt-deps-supplychain`): Check your own project's dependencies and CI for supply-chain risk: known vulnerabilities (osv-scanner, npm audit, pip-audit), typosquats, git and…
- <img src="../../../../docs/icons/bvt-branding-and-docs.svg" width="20" alt=""> [**Branding &amp; Documentation Conventions**](../../../bvt-chain-ops/skills/bvt-branding-and-docs) (`bvt-branding-and-docs`): Applies naming, attribution and documentation conventions to any external deliverable of a crypto project.

## Tips and common mistakes

- Rotate a leaked key before cleaning history.
- Practise the incident runbooks before you need them.
- Never change live state without a backup and a second person.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is force-pushing safe?** It rewrites history; the guide explains how to do it with care.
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

In the Claude apps (web, desktop, phone): download [`repo-ops-hygiene.zip`](../../../../dist/repo-ops-hygiene.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
