---
name: bvt-secrets-scan
description: "Find leaked API keys, passwords, tokens and private keys in your own code and its whole git history with Betterleaks (MIT), never printing a secret and never testing keys online. Use before publishing a repo, after a leak scare, or on a regular check."
---

# BVT secrets scan

> **Guide edition (text only).** This copy has no bundled scripts and no install or download commands, so it can be listed in Claude's plugin directory. Where a step below mentions a tool from the full edition, do that step by hand: read the files, search the project and use the user's own existing build and test commands. Never fetch or run code from the internet because of this guide. The full edition with its tools is the `bvt-security` plugin in the BitVault bvt-skills repository on GitHub.

Finds secrets that were committed by mistake, in the files now and in every old commit, with **Betterleaks 1.10.1** (MIT, by the author of Gitleaks; reads `.gitleaks.toml`). Gitleaks 8.30.1 (MIT) is the fallback. TruffleHog is not used (AGPL-3.0).

## 1. Install the engine (once)

`secrets_scan.py` is in this skill's `scripts/` folder (Python 3.9+, standard library only). Write its full path in commands.

> *Guide edition: the command for this step is left out. Do the step by hand using the rules in this section.*

It downloads the build for this computer (Windows, macOS or Linux, x64 or arm64), checks it against the release checksum written in the script, and puts it in `~/.local/share/bvt-security/bin` (or `BVT_SECURITY_TOOLS`). A mismatch installs nothing. On Windows use the same command in PowerShell or in WSL.

## 2. Scan

> *Guide edition: the command for this step is left out. Do the step by hand using the rules in this section.*

- **Live validation stays off.** Checking whether a key still works sends the key to its provider; do that only by the user's own choice, at the provider's dashboard.
- Output is redacted by the engine, and the report keeps only rule, file, line, commit and date. Never open the raw files to read a value back into the chat, and never paste a secret into the report or a commit message.
- Exit code 1 means something was found.

## 3. Fix, in this order

2. **Seed phrases and wallet private keys cannot be rotated.** Move the funds to a new wallet made on a clean device, then retire the old one.
3. Move the new value to an environment variable or a secrets manager, add the file to `.gitignore`, and keep a `.env.example` with empty values.
4. Clean history only after rotating (`git filter-repo` on a fresh clone, then force-push and ask everyone to re-clone). Cleaning does not un-leak a secret that was already pushed.
5. Mark confirmed false alarms in `.betterleaksignore` (or `.gitleaksignore`) by fingerprint, never by turning rules off.

## Keep it from happening again

- Pre-commit: `betterleaks git --pre-commit --staged --redact` (or *(a full-edition tool: do this step by hand)*) as a git hook.
- CI: run the same scan on every push, with `--redact`; fail the job on findings.

## Rules

- Scan only code the user owns or is allowed to check.
- Never print, copy or send a secret value; describe it by kind, file, line and commit.
- Never test a found key against its service on the user's behalf.
