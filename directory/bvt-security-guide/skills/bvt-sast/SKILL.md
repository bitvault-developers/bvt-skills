---
name: bvt-sast
description: "Static code scan of your own JavaScript/TypeScript, Electron, Chrome extension, Python and Solidity code with BitVault's MIT rules on Semgrep CE or Opengrep: shell and eval injection, XSS, weak randomness for keys, wallet secrets in localStorage, TLS off, unsafe Electron settings, tx.origin, unchecked calls. Use for a quick code check before review or release."
---

# BVT static code scan

> **Guide edition (text only).** This copy has no bundled scripts and no install or download commands, so it can be listed in Claude's plugin directory. Where a step below mentions a tool from the full edition, do that step by hand: read the files, search the project and use the user's own existing build and test commands. Never fetch or run code from the internet because of this guide. The full edition with its tools is the `bvt-security` plugin in the BitVault bvt-skills repository on GitHub.

A fast, offline pattern scan of the user's own code. It finds the bug shapes that keep showing up in wallets, exchanges, bots and desktop apps. It does not replace the full audit (`bvt-security-audit`), contract testing (`bvt-contracts-bvm20`) or a human review.

## Rules shipped here (MIT, BitVault Founding Team)

`rules/` in this skill's folder, each with a test file (*(a full-edition tool: do this step by hand)* passes 24 of 24):

| File | Rules |
|---|---|
| `javascript.yml` | eval and `new Function` on run-time values; shell commands built from variables; HTML injection (innerHTML, `dangerouslySetInnerHTML`, `document.write`); `Math.random()` for tokens, keys, seeds, nonces; TLS checks off; `jwt.verify` without an algorithms list; seed phrases or private keys in localStorage/sessionStorage; `postMessage(…, "*")`; message listeners that never check `event.origin`; unsafe Electron `webPreferences` (nodeIntegration, contextIsolation off, sandbox off, webSecurity off); `shell.openExternal` on page values; Chrome extension external message listeners |
| `python.yml` | `shell=True`, `os.system` and `os.popen` on variables; eval/exec; pickle, marshal, shelve and unsafe YAML loading; `verify=False` and unverified SSL contexts; the `random` module for secrets; Flask `debug=True`; services bound to `0.0.0.0` (info) |
| `solidity.yml` | `tx.origin` for access control; `delegatecall`; ignored low-level call results; `block.timestamp`, `blockhash` or `prevrandao` as randomness; `selfdestruct`; raw `ecrecover` |

## 1. Install an engine (once)

Either engine runs these rules offline. Both are LGPL-2.1 (fine to run on private code).

> *Guide edition: the command for this step is left out. Do the step by hand using the rules in this section.*

> *Guide edition: the command for this step is left out. Do the step by hand using the rules in this section.*

## 2. Scan

> *Guide edition: the command for this step is left out. Do the step by hand using the rules in this section.*

## 3. Read the results

For each hit, open the file and decide whether a lower-trust person can reach that line with their own input. Explain it to the user in simple words: who could misuse it, what they would get, and the smallest fix (the message on each rule gives the fix). Mark a hit as a false alarm only after reading the code, and silence it with an inline `// nosemgrep: <rule-id>` and a reason.

## Licences: what not to do

- **CodeQL** is free for open-source code only; private commercial code needs GitHub Advanced Security. Do not run it on private BitVault code without that licence.
- Bearer CLI is under the Elastic License 2.0 (not open source): skip it.

## Write more rules

## Rules

- Only code the user owns or may check. The scan reads files only and runs nothing from the project.
- Never paste secrets found in code into the chat; describe kind and location (and use `bvt-secrets-scan` for a proper secret scan).
