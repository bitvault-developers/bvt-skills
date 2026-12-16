<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-sast.svg" width="96" align="right" alt="BVT static code scan symbol">

# BVT static code scan

`bvt-sast` · part of [BVT Security](../../) 1.3.2 · MIT licence · by the BitVault Founding Team

> Static code scan of your own JavaScript/TypeScript, Electron, Chrome extension, Python and Solidity code with BitVault's MIT rules on Semgrep CE or Opengrep: shell and eval injection, XSS, weak randomness for keys, wallet secrets in localStorage, TLS off, unsafe Electron settings, tx.origin, unchecked calls.

## What it is

A static code scan of your own JavaScript/TypeScript, Electron, Chrome extension, Python and Solidity code with BitVault's MIT rules on Semgrep CE or Opengrep.

In the skill's own words: Static code scan of your own JavaScript/TypeScript, Electron, Chrome extension, Python and Solidity code with BitVault's MIT rules on Semgrep CE or Opengrep: shell and eval injection, XSS, weak randomness for keys, wallet secrets in localStorage, TLS off, unsafe Electron settings, tx.origin, unchecked calls. Use for a quick code check before review or release.

It is one of 9 skills in the [BVT Security](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Some bugs follow patterns a tool can spot in source code: unsafe HTML, command injection, weak crypto, risky extension APIs. Humans miss them in large codebases.

## What it does

- **Install an engine (once):** Either engine runs these rules offline. Both are LGPL-2.1 (fine to run on private code).
- **Scan:** semgrep scan --config &lt;skill dir&gt;/rules/ --metrics=off --error &lt;project folder&gt;
- **Read the results:** For each hit, open the file and decide whether a lower-trust person can reach that line with their own input.
- **Write more rules:** Add a rule to the right .yml, add // ruleid: &lt;id&gt; and // ok: &lt;id&gt; lines to the matching test file in fixtures/, and run semgrep --test --config &lt;skill dir&gt;/rules/ &lt;skill dir&gt;/fixtures/ until it passes.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

- A fast, offline pattern scan of the user's own code. It finds the bug shapes that keep showing up in wallets, exchanges, bots and desktop apps. It does not replace the full audit (`bvt-security-audit`), contract testing (`bvt-contracts-bvm20`) or a human review.

**Rules shipped here (MIT, BitVault Founding Team)**

- `rules/` in this skill's folder. Their test cases sit in `fixtures/` (sample code with known holes, never run; `semgrep --test --config rules/ fixtures/` passes 24 of 24):
- **javascript.yml:** eval and `new Function` on run-time values; shell commands built from variables; HTML injection (innerHTML, `dangerouslySetInnerHTML`, `document.write`); `Math.random()` for tokens, keys, seeds, nonces; TLS checks off; `jwt.verify` without an algorithms list; seed phrases or private keys in localStorage/sessionStorage; `postMessage(…, "*")`; message listeners that never check `event.origin`…
- **python.yml:** `shell=True`, `os.system` and `os.popen` on variables; eval/exec; pickle, marshal, shelve and unsafe YAML loading; `verify=False` and unverified SSL contexts; the `random` module for secrets; Flask `debug=True`; services bound to `0.0.0.0` (info)
- **solidity.yml:** `tx.origin` for access control; `delegatecall`; ignored low-level call results; `block.timestamp`, `blockhash` or `prevrandao` as randomness; `selfdestruct`; raw `ecrecover`

**Install an engine (once)**

- Either engine runs these rules offline. Both are LGPL-2.1 (fine to run on private code).
- Opengrep (the open fork of Semgrep CE, adds free taint tracking within a file) installs from its own script, pinned and signature-checked. Use 1.33.1: on 1 Dec 2026 the 2.x releases had macOS builds only, no Linux or Windows ones. Read the script first; it needs `cosign` for `--verify-signatures`:

**Scan**

- `--metrics=off` keeps Semgrep from sending usage data. Add `--exclude node_modules --exclude dist` if those folders are not ignored by git.

**Read the results**

- For each hit, open the file and decide whether a lower-trust person can reach that line with their own input. Explain it to the user in simple words: who could misuse it, what they would get, and the smallest fix (the message on each rule gives the fix). Mark a hit as a false alarm only after reading the code, and silence it with an inline `// nosemgrep: ` and a reason.

**Licences: what not to do**

- **Semgrep's own registry rules** (`--config auto`, `p/default` and the semgrep-rules repo) moved to the Semgrep Rules License v1.0 in December 2024: internal business use only, no redistribution, no offering them as a service. Never copy them into this repo or a product; using them to scan the user's own code inside the user's company is allowed.
- **CodeQL** is free for open-source code only; private commercial code needs GitHub Advanced Security. Do not run it on private BitVault code without that licence.
- Bearer CLI is under the Elastic License 2.0 (not open source): skip it.

**Write more rules**

- Add a rule to the right `.yml`, add `// ruleid: <id>` and `// ok: <id>` lines to the matching test file in `fixtures/`, and run `semgrep --test --config <skill dir>/rules/ <skill dir>/fixtures/` until it passes. Keep rules MIT and written from scratch, never copied from the Semgrep registry.

**Rules**

- Only code the user owns or may check. The scan reads files only and runs nothing from the project.
- Never paste secrets found in code into the chat; describe kind and location (and use `bvt-secrets-scan` for a proper secret scan).

</details>

## Files that come with it

Reference guides and scripts in the skill's folder. Claude reads or runs them only when the task needs them.

- Other folders: `rules/`

## How it works

1. You point Claude at your own project or site.
2. Claude picks the right check for the job.
3. It runs the scanner on your machine or gives you the command.
4. It reads the results and removes false alarms.
5. It explains each finding: who could do what, and the fix.
6. You fix, and it runs the check again.

## Use points

- Find shell and eval injection
- Find XSS
- Find weak randomness for keys
- Find wallet secrets in localStorage
- Find unsafe Electron settings and Solidity mistakes
- When to use it, from the skill: Use for a quick code check before review or release.

## Help points

- Scans JavaScript, TypeScript, Electron, extensions, Python and Solidity.
- Uses BitVault's own open rules on a free scanner.
- Explains each hit and whether it is real.
- Gives a CI command to keep it running.
- Finds problems before attackers or reviewers do.
- Shows where a secret is without showing the secret.
- Tells real problems apart from noise.
- Gives one routine for every release.

## Benefit points

- A quick, repeatable code check with rules made for wallet and crypto apps.
- Whole-code coverage in minutes.
- The same rules on every commit.
- Fewer review rounds.
- No licence fee.
- Lower risk of leaks and break-ins.
- Free tools, no subscription.
- Your code stays on your machine.
- Good preparation for a paid audit.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Software, fintech, crypto wallets, extension makers

Typical users: Developers, founders, security owners, DevOps engineers, auditors and crypto teams.

## Say to Claude

- “Scan my code for security mistakes before review.”
- “Scan my code for security problems.”
- “Run the static scan on this repo and rank the results.”
- “Add the scan to my CI.”
- “Is this finding a real risk?”

## What you get

- A findings list ranked by risk.
- The smallest fix for each finding.
- Commands and config you can reuse in CI.
- A report for the full audit.

## What you need

- Tools it may use: Python.

## Rules and limits

- Read the licence notes before using paid rule packs.
- Opengrep (the open fork of Semgrep CE, adds free taint tracking within a file) installs from its own script, pinned and signature-checked.
- Semgrep's own registry rules (--config auto, p/default and the semgrep-rules repo) moved to the Semgrep Rules License v1.0 in December 2024: internal business use only, no redistribution, no offering them as a...
- CodeQL is free for open-source code only; private commercial code needs GitHub Advanced Security. Do not run it on private BitVault code without that licence.
- Add a rule to the right .yml, add // ruleid: &lt;id&gt; and // ok: &lt;id&gt; lines to the matching test file in fixtures/, and run semgrep --test --config &lt;skill dir&gt;/rules/ &lt;skill dir&gt;/fixtures/ until it passes.
- Only code, apps and servers you own or are allowed to test.
- Scanners miss things; a clean scan is not proof of safety.

## Works well with

- <img src="../../../../docs/icons/bvt-security-audit.svg" width="20" alt=""> [**Security Audit**](../../../bvt-security/skills/bvt-security-audit) (`bvt-security-audit`): Security guidance and vulnerability review for your own codebases, APIs, services, CLI tools, libraries and daemons, by Cloudflare's security-audit…
- <img src="../../../../docs/icons/trailofbits-security.svg" width="20" alt=""> [**Trail of Bits Security**](../../../bvt-skill-loaders/skills/trailofbits-security) (`trailofbits-security`): Trail of Bits security skills: smart contract and token integration review, audit prep, code maturity, secure workflows, Semgrep/CodeQL, fuzzing…
- <img src="../../../../docs/icons/bvt-app-checks.svg" width="20" alt=""> [**BVT app checks**](../../../bvt-security/skills/bvt-app-checks) (`bvt-app-checks`): Find risky settings in your own desktop, browser-extension and phone apps: Tauri 2 capabilities, Electron window settings, Chrome MV3 manifests…

## Tips and common mistakes

- Fix high findings first and mark false alarms so they stay quiet.
- Run the secrets scan on the whole git history, not only the latest files.
- Rotate any key that was ever committed, even if you delete it later.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is my code uploaded?** No. The scan is local.
- **Does it find every bug?** No. It finds pattern bugs; logic bugs need tests and review.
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

In the Claude apps (web, desktop, phone): download [`bvt-sast.zip`](../../../../dist/bvt-sast.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
