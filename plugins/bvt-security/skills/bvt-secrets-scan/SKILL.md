---
name: bvt-secrets-scan
description: "Find leaked API keys, passwords, tokens and private keys in your own code and its whole git history with Betterleaks (MIT), never printing a secret and never testing keys online. Use before publishing a repo, after a leak scare, or on a regular check."
---

# BVT secrets scan

Finds secrets that were committed by mistake, in the files now and in every old commit, with **Betterleaks 1.10.1** (MIT, by the author of Gitleaks; reads `.gitleaks.toml`). Gitleaks 8.30.1 (MIT) is the fallback. TruffleHog is not used (AGPL-3.0).

## 1. Install the engine (once)

`secrets_scan.py` is in this skill's `scripts/` folder (Python 3.9+, standard library only). Write its full path in commands.

```bash
python3 <skill dir>/scripts/secrets_scan.py install          # Betterleaks 1.10.1 from its GitHub release, SHA-256 checked
python3 <skill dir>/scripts/secrets_scan.py install --gitleaks
```

It downloads the build for this computer (Windows, macOS or Linux, x64 or arm64), checks it against the release checksum written in the script, and puts it in `~/.local/share/bvt-security/bin` (or `BVT_SECURITY_TOOLS`). A mismatch installs nothing. On Windows use the same command in PowerShell or in WSL.

## 2. Scan

```bash
python3 <skill dir>/scripts/secrets_scan.py scan <repo folder>                    # files as they are now
python3 <skill dir>/scripts/secrets_scan.py scan <repo folder> --history --out secrets.json   # every commit, all branches
```

- **Live validation stays off.** Checking whether a key still works sends the key to its provider; do that only by the user's own choice, at the provider's dashboard.
- Output is redacted by the engine, and the report keeps only rule, file, line, commit and date. Never open the raw files to read a value back into the chat, and never paste a secret into the report or a commit message.
- Exit code 1 means something was found.

## 3. Fix, in this order

1. **Rotate first.** A secret that reached git history (or a public repo, even for a minute) is leaked. Revoke it at the provider and make a new one: exchange API keys, RPC keys, Firebase service-account keys, bot tokens, SMTP passwords, deploy keys.
2. **Seed phrases and wallet private keys cannot be rotated.** Move the funds to a new wallet made on a clean device, then retire the old one.
3. Move the new value to an environment variable or a secrets manager, add the file to `.gitignore`, and keep a `.env.example` with empty values.
4. Clean history only after rotating (`git filter-repo` on a fresh clone, then force-push and ask everyone to re-clone). Cleaning does not un-leak a secret that was already pushed.
5. Mark confirmed false alarms in `.betterleaksignore` (or `.gitleaksignore`) by fingerprint, never by turning rules off.

## Keep it from happening again

- Pre-commit: `betterleaks git --pre-commit --staged --redact` (or `gitleaks git --pre-commit --staged`) as a git hook.
- CI: run the same scan on every push, with `--redact`; fail the job on findings.

## Rules

- Scan only code the user owns or is allowed to check.
- Never print, copy or send a secret value; describe it by kind, file, line and commit.
- Never test a found key against its service on the user's behalf.
