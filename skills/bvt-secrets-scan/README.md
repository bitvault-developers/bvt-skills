<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-secrets-scan.svg" width="96" align="right" alt="BVT secrets scan symbol">

# BVT secrets scan

`bvt-secrets-scan` · part of [BVT Security](../../) 1.3.1 · MIT licence · by the BitVault Founding Team

> Find leaked API keys, passwords, tokens and private keys in your own code and its whole git history with Betterleaks (MIT), never printing a secret and never testing keys online.

## What it is

Finds leaked API keys, passwords, tokens and private keys in your own code and its whole git history with Betterleaks (MIT), never printing a secret and never testing keys online.

In the skill's own words: Find leaked API keys, passwords, tokens and private keys in your own code and its whole git history with Betterleaks (MIT), never printing a secret and never testing keys online. Use before publishing a repo, after a leak scare, or on a regular check.

It is one of 9 skills in the [BVT Security](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

An API key or private key committed once stays in git history forever, even after the file is deleted. Bots search public repositories for such keys within minutes.

## What it does

- **Install the engine (once):** secretsscan.py is in this skill's scripts/ folder (Python 3.9+, standard library only). Write its full path in commands.
- **Scan:** Live validation stays off. Checking whether a key still works sends the key to its provider; do that only by the user's own choice, at the provider's dashboard.;
- **Fix, in this order:** Rotate first. A secret that reached git history (or a public repo, even for a minute) is leaked. Revoke it at the provider and make a new one: exchange API keys, RPC keys, Firebase service-account keys, bot tokens, SMTP...
- **Keep it from happening again:** Pre-commit: betterleaks git --pre-commit --staged --redact (or gitleaks git --pre-commit --staged) as a git hook.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

- Finds secrets that were committed by mistake, in the files now and in every old commit, with **Betterleaks 1.10.1** (MIT, by the author of Gitleaks; reads `.gitleaks.toml`). Gitleaks 8.30.1 (MIT) is the fallback. TruffleHog is not used (AGPL-3.0).

**Install the engine (once)**

- `secrets_scan.py` is in this skill's `scripts/` folder (Python 3.9+, standard library only). Write its full path in commands.
- It downloads the build for this computer (Windows, macOS or Linux, x64 or arm64), checks it against the release checksum written in the script, and puts it in `~/.local/share/bvt-security/bin` (or `BVT_SECURITY_TOOLS`). A mismatch installs nothing. On Windows use the same command in PowerShell or in WSL.

**Scan**

- **Live validation stays off.** Checking whether a key still works sends the key to its provider; do that only by the user's own choice, at the provider's dashboard.
- Output is redacted by the engine, and the report keeps only rule, file, line, commit and date. Never open the raw files to read a value back into the chat, and never paste a secret into the report or a commit message.
- Exit code 1 means something was found.

**Fix, in this order**

- **Rotate first.** A secret that reached git history (or a public repo, even for a minute) is leaked. Revoke it at the provider and make a new one: exchange API keys, RPC keys, Firebase service-account keys, bot tokens, SMTP passwords, deploy keys.
- **Seed phrases and wallet private keys cannot be rotated.** Move the funds to a new wallet made on a clean device, then retire the old one.
- Move the new value to an environment variable or a secrets manager, add the file to `.gitignore`, and keep a `.env.example` with empty values.
- Clean history only after rotating (`git filter-repo` on a fresh clone, then force-push and ask everyone to re-clone). Cleaning does not un-leak a secret that was already pushed.
- Mark confirmed false alarms in `.betterleaksignore` (or `.gitleaksignore`) by fingerprint, never by turning rules off.

**Keep it from happening again**

- Pre-commit: `betterleaks git --pre-commit --staged --redact` (or `gitleaks git --pre-commit --staged`) as a git hook.
- CI: run the same scan on every push, with `--redact`; fail the job on findings.

**Rules**

- Scan only code the user owns or is allowed to check.
- Never print, copy or send a secret value; describe it by kind, file, line and commit.
- Never test a found key against its service on the user's behalf.

</details>

## Files that come with it

Reference guides and scripts in the skill's folder. Claude reads or runs them only when the task needs them.

- [`scripts/secrets_scan.py`](scripts/secrets_scan.py): BVT secrets scan 1.0.0: find leaked keys, passwords and tokens in your own code and its whole git history, without ever

## How it works

1. You point Claude at your own project or site.
2. Claude picks the right check for the job.
3. It runs the scanner on your machine or gives you the command.
4. It reads the results and removes false alarms.
5. It explains each finding: who could do what, and the fix.
6. You fix, and it runs the check again.

## Use points

- Before publishing a repo
- After a leak scare
- A regular check
- Clean git history safely
- When to use it, from the skill: Use before publishing a repo, after a leak scare, or on a regular check.

## Help points

- Scans the working files and the whole git history.
- Reports the kind of secret and where, never the value.
- Tells you to rotate the key and how to remove it from history.
- Sets up a pre-commit check.
- Finds problems before attackers or reviewers do.
- Shows where a secret is without showing the secret.
- Tells real problems apart from noise.
- Gives one routine for every release.

## Benefit points

- Leaked keys are found and rotated before someone else finds them.
- Leaks found before publishing.
- No secret shown on screen or in logs.
- A clean repository to open-source.
- A habit that prevents the next leak.
- Lower risk of leaks and break-ins.
- Free tools, no subscription.
- Your code stays on your machine.
- Good preparation for a paid audit.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Any team with code in git

Typical users: Developers, founders, security owners, DevOps engineers, auditors and crypto teams.

## Say to Claude

- “Scan this repo and its history for leaked keys.”
- “Scan my repo and its history for secrets.”
- “Is it safe to make this repo public?”
- “I committed a key by mistake. What do I do?”
- “Add a pre-commit secret check.”

## What you get

- A findings list ranked by risk.
- The smallest fix for each finding.
- Commands and config you can reuse in CI.
- A report for the full audit.

## What you need

- Tools it may use: Firebase, PowerShell, Python, WSL.

## Rules and limits

- Rotate a leaked key first; cleaning history comes second.
- secretsscan.py is in this skill's scripts/ folder (Python 3.9+, standard library only). Write its full path in commands.
- Live validation stays off. Checking whether a key still works sends the key to its provider; do that only by the user's own choice, at the provider's dashboard.
- Output is redacted by the engine, and the report keeps only rule, file, line, commit and date. Never open the raw files to read a value back into the chat, and never paste a secret into the report or a commit...
- Clean history only after rotating (git filter-repo on a fresh clone, then force-push and ask everyone to re-clone). Cleaning does not un-leak a secret that was already pushed.
- Only code, apps and servers you own or are allowed to test.
- Scanners miss things; a clean scan is not proof of safety.

## Works well with

- <img src="../../../../docs/icons/repo-ops-hygiene.svg" width="20" alt=""> [**Repo &amp; Ops Hygiene**](../../../bvt-chain-ops/skills/repo-ops-hygiene) (`repo-ops-hygiene`): Keeps repositories free of secrets and safe to publish.
- <img src="../../../../docs/icons/bvt-deps-supplychain.svg" width="20" alt=""> [**BVT dependencies and supply chain**](../../../bvt-security/skills/bvt-deps-supplychain) (`bvt-deps-supplychain`): Check your own project's dependencies and CI for supply-chain risk: known vulnerabilities (osv-scanner, npm audit, pip-audit), typosquats, git and…
- <img src="../../../../docs/icons/bvt-skill-install-guard.svg" width="20" alt=""> [**BVT skill install guard**](../../../bvt-security/skills/bvt-skill-install-guard) (`bvt-skill-install-guard`): Vet a Claude skill, plugin or MCP server before installing it: owner and pin, programs and archives, scripts that run, 2026 attack indicators, writes…

## Tips and common mistakes

- Treat any found key as stolen: rotate it first, then clean history.
- Run the secrets scan on the whole git history, not only the latest files.
- Rotate any key that was ever committed, even if you delete it later.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Will it print my key?** Never. It shows the type and the file only.
- **Is deleting the file enough?** No. The key stays in history and must be rotated.
- **Does it send my code anywhere?** No. The tools run locally.
- **Will it scan any website?** Only after you prove the site is yours.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../../../LICENSE). Any outside tool it uses keeps its own licence.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-security@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`bvt-secrets-scan.zip`](../../../../dist/bvt-secrets-scan.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
