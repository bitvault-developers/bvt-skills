---
name: bvt-sast
description: "Static code scan of your own JavaScript/TypeScript, Electron, Chrome extension, Python and Solidity code with BitVault's MIT rules on Semgrep CE or Opengrep: shell and eval injection, XSS, weak randomness for keys, wallet secrets in localStorage, TLS off, unsafe Electron settings, tx.origin, unchecked calls. Use for a quick code check before review or release."
---

# BVT static code scan

A fast, offline pattern scan of the user's own code. It finds the bug shapes that keep showing up in wallets, exchanges, bots and desktop apps. It does not replace the full audit (`bvt-security-audit`), contract testing (`bvt-contracts-bvm20`) or a human review.

## Rules shipped here (MIT, BitVault Founding Team)

`rules/` in this skill's folder. Their test cases sit in `fixtures/` (sample code with known holes, never run; `semgrep --test --config rules/ fixtures/` passes 24 of 24):

| File | Rules |
|---|---|
| `javascript.yml` | eval and `new Function` on run-time values; shell commands built from variables; HTML injection (innerHTML, `dangerouslySetInnerHTML`, `document.write`); `Math.random()` for tokens, keys, seeds, nonces; TLS checks off; `jwt.verify` without an algorithms list; seed phrases or private keys in localStorage/sessionStorage; `postMessage(…, "*")`; message listeners that never check `event.origin`; unsafe Electron `webPreferences` (nodeIntegration, contextIsolation off, sandbox off, webSecurity off); `shell.openExternal` on page values; Chrome extension external message listeners |
| `python.yml` | `shell=True`, `os.system` and `os.popen` on variables; eval/exec; pickle, marshal, shelve and unsafe YAML loading; `verify=False` and unverified SSL contexts; the `random` module for secrets; Flask `debug=True`; services bound to `0.0.0.0` (info) |
| `solidity.yml` | `tx.origin` for access control; `delegatecall`; ignored low-level call results; `block.timestamp`, `blockhash` or `prevrandao` as randomness; `selfdestruct`; raw `ecrecover` |

## 1. Install an engine (once)

Either engine runs these rules offline. Both are LGPL-2.1 (fine to run on private code).

```bash
python3 -m pip install semgrep==1.187.0          # Semgrep CE (tested with these rules)
```

Opengrep (the open fork of Semgrep CE, adds free taint tracking within a file) installs from its own script, pinned and signature-checked. Use 1.33.1: on 1 Dec 2026 the 2.x releases had macOS builds only, no Linux or Windows ones. Read the script first; it needs `cosign` for `--verify-signatures`:

```bash
curl -fsSL https://raw.githubusercontent.com/opengrep/opengrep/v1.33.1/install.sh -o opengrep-install.sh
less opengrep-install.sh
bash opengrep-install.sh -v v1.33.1 --verify-signatures
```

## 2. Scan

```bash
semgrep scan --config <skill dir>/rules/ --metrics=off --error <project folder>
semgrep scan --config <skill dir>/rules/ --metrics=off --sarif -o sast.sarif <project folder>    # for GitHub code scanning
opengrep scan --config <skill dir>/rules/ <project folder>                                        # same rules, Opengrep
```

`--metrics=off` keeps Semgrep from sending usage data. Add `--exclude node_modules --exclude dist` if those folders are not ignored by git.

## 3. Read the results

For each hit, open the file and decide whether a lower-trust person can reach that line with their own input. Explain it to the user in simple words: who could misuse it, what they would get, and the smallest fix (the message on each rule gives the fix). Mark a hit as a false alarm only after reading the code, and silence it with an inline `// nosemgrep: <rule-id>` and a reason.

## Licences: what not to do

- **Semgrep's own registry rules** (`--config auto`, `p/default` and the semgrep-rules repo) moved to the Semgrep Rules License v1.0 in December 2024: internal business use only, no redistribution, no offering them as a service. Never copy them into this repo or a product; using them to scan the user's own code inside the user's company is allowed.
- **CodeQL** is free for open-source code only; private commercial code needs GitHub Advanced Security. Do not run it on private BitVault code without that licence.
- Bearer CLI is under the Elastic License 2.0 (not open source): skip it.

## Write more rules

Add a rule to the right `.yml`, add `// ruleid: <id>` and `// ok: <id>` lines to the matching test file in `fixtures/`, and run `semgrep --test --config <skill dir>/rules/ <skill dir>/fixtures/` until it passes. Keep rules MIT and written from scratch, never copied from the Semgrep registry.

## Rules

- Only code the user owns or may check. The scan reads files only and runs nothing from the project.
- Never paste secrets found in code into the chat; describe kind and location (and use `bvt-secrets-scan` for a proper secret scan).
