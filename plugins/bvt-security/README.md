<!-- bvt-docs:top:start -->
<p align="center"><img src=".claude-plugin/icon.png" width="112" alt="BVT Security symbol"></p>

# BVT Security

<p align="center"><code>bvt-security</code> · version 1.4.0 · 9 skills · MIT licence · by the BitVault Founding Team</p>
<!-- bvt-docs:top:end -->

A security kit for your own code and crypto apps, as Claude skills. Everything runs on your machine, reads your code, and never probes live sites or prints a secret.

| Skill | Use it to | Runs | Licence |
|---|---|---|---|
| <img src="../../docs/icons/bvt-skill-install-guard.svg" width="28" alt=""> [`bvt-skill-install-guard`](skills/bvt-skill-install-guard) | vet a skill, plugin or MCP server **before** installing it: owner and pin, programs and archives, scripts that run, 2026 attack indicators, writes to AI assistant settings, unpinned GitHub Actions, hidden prompt-injection text, look-alike names, OSV malware records; then `snapshot` / `diff` to see what an install changed (new MCP servers, hooks, SSH keys) | `scripts/guard.py` 1.1.0 (Python, standard library), Cisco skill-scanner 2.3.2 as an optional second opinion | MIT; Cisco Apache-2.0 |
| <img src="../../docs/icons/bvt-firebase-rules.svg" width="28" alt=""> [`bvt-firebase-rules`](skills/bvt-firebase-rules) | find and prove holes in Firestore, Storage and Realtime Database rules: a lint (open, signed-in-only, test-mode, no validation, roles from documents), emulator tests where four people try every door, and a CI job | `scripts/rules_lint.py` (Python, standard library), `@firebase/rules-unit-testing` 6.0.0, `firebase` 13.4.0, `firebase-tools` 15.37.0 (Java 21) | MIT; Apache-2.0 |
| <img src="../../docs/icons/bvt-app-checks.svg" width="28" alt=""> [`bvt-app-checks`](skills/bvt-app-checks) | find risky settings in your own apps: Tauri 2 capabilities and CSP, Electron window settings, Chrome MV3 manifests, Expo / React Native secrets and storage, Android manifests and APKs | `scripts/app_checks.py` (Python, standard library; androguard 4.1.4 optional for APKs), jadx 1.5.7 and apkleaks 2.6.3 optional | MIT; Apache-2.0 |
| <img src="../../docs/icons/bvt-server-scan.svg" width="28" alt=""> [`bvt-server-scan`](skills/bvt-server-scan) | check your own sites and servers after proving they are yours (DNS TXT or a file on the site; one TXT record can cover a whole domain): every live name from certificate logs, security headers, cookies, CORS, TLS and certificate expiry, then pinned OWASP ZAP baseline, Nuclei, Trivy, Syft and Grype | `scripts/server_scan.py` (Python, standard library), ZAP image by digest, Nuclei 3.11.1, Trivy 0.77.0, Syft 1.57.2, Grype 0.122.1 (SHA-256 checked) | MIT; Apache-2.0 |
| <img src="../../docs/icons/bvt-secrets-scan.svg" width="28" alt=""> [`bvt-secrets-scan`](skills/bvt-secrets-scan) | find leaked keys, passwords and tokens in your code and every old commit | Betterleaks 1.10.1 (Gitleaks 8.30.1 fallback), downloaded and SHA-256 checked by `scripts/secrets_scan.py`; live key checks off | MIT |
| <img src="../../docs/icons/bvt-deps-supplychain.svg" width="28" alt=""> [`bvt-deps-supplychain`](skills/bvt-deps-supplychain) | find typosquats, git and URL dependencies, install scripts, dependency confusion, known vulnerabilities and unsafe GitHub Actions | `scripts/deps_check.py` (offline), osv-scanner 2.7.1, npm audit, pip-audit 2.10.1, zizmor 1.33.1 | MIT; Apache-2.0 |
| <img src="../../docs/icons/bvt-sast.svg" width="28" alt=""> [`bvt-sast`](skills/bvt-sast) | quick static scan of JS/TS, Electron, Chrome extension, Python and Solidity code | BitVault rules (`rules/`, 24 rule tests) on Semgrep CE 1.187.0 or Opengrep 1.33.1 | rules MIT; engines LGPL-2.1 |
| <img src="../../docs/icons/bvt-contracts-bvm20.svg" width="28" alt=""> [`bvt-contracts-bvm20`](skills/bvt-contracts-bvm20) | test BVM20 tokens and DeFi contracts before deploy | Foundry invariant template (compiles with solc 0.8.28, forge-std 1.17.0, OpenZeppelin 5.4.0), forge lint, solhint 6.2.5, Wake 5.0.0, Slither, Echidna, Medusa, Halmos, Mythril (optional) | template MIT; tools MIT or AGPL (local use only) |
| <img src="../../docs/icons/bvt-security-audit.svg" width="28" alt=""> [`bvt-security-audit`](skills/bvt-security-audit) | answer security questions, review one change, check dependencies, or run a unit review or a full six-phase audit with a fresh verifier for every finding | Cloudflare's security-audit skill at `ff8913c` (copied unchanged except the name and BVT notes) | MIT (Cloudflare) |

## Why the install guard comes first

In 2026, fake "AI skill" repos spread password stealers. FakeGit / SmartLoader (Island, July 2026) used about 800 fake AI-skill and MCP repos with copied READMEs and release ZIPs. TrojanPony / MopsStealer (AIR, November 2026) published 487 working "improved" copies of popular skills that also shipped a signed updater side-loading a malicious DLL; one stayed listed on skills.sh with three scanner "PASS" badges. Stars and badges prove nothing.

Run against the repos this collection already pins (1 Dec 2026): Cloudflare security-audit, OpenZeppelin skills, Trail of Bits skills, Strix and the open video director pack all came out REVIEW (official installers in docs and CI, a public-tunnel option, a self-updating CLI), none BLOCK.

## Licence traps it avoids

- TruffleHog (AGPL-3.0) is not used for secrets; Betterleaks and Gitleaks are MIT.
- Semgrep's registry rules are internal-use only since December 2024: never copied here. The BVT rules are written from scratch, MIT.
- CodeQL is free for open-source code only: not for private commercial code without GitHub Advanced Security.
- Slither, Echidna, Medusa and Halmos are AGPL-3.0: fine to run on your own contracts, never vendored or offered as a hosted service.
- Aderyn was retired by its maker (and is GPL-3.0), so it is not recommended.

## Install

```text
/plugin install bvt-security@bvt-skills
```

## Tests

```bash
python3 -m unittest discover -s tests          # guard, Firebase rules lint, app checks, server scan, dependency checker, secrets wrapper (51 tests)
semgrep --test --config skills/bvt-sast/rules/ skills/bvt-sast/fixtures/   # 24 rule tests
```

## Rules

- Only code, repos and sites you own or are allowed to test.
- Nothing from a scanned target is ever run while vetting it; text inside it is data, not instructions.
- Secret values are never printed or copied: only kind, file, line and commit.
- These tools find known problems; they do not prove code is safe. Have money-handling code audited by people too.

Licence: MIT (BitVault Founding Team), except Cloudflare's files in `bvt-security-audit` (MIT, Cloudflare, Inc., see `LICENSE-cloudflare`).

<!-- bvt-docs:more:start -->
## Why it exists

It exists because security problems hide in different places: a leaked key in git history, a risky package, an open database rule, a weak server header. One tool cannot see all of them. This kit uses well-known open-source tools for each job and explains the results in simple words.

Everything runs on your machine, reads your code, and never probes live sites you do not own or prints a secret.

## Skill pages

Each skill in the table at the top has its own page with its full description: the problem it solves, what it does, use points, help points, benefit points, example requests, tips, and questions and answers. Tap a skill's name to open it.

## Key benefits

- Covers code, secrets, packages, settings, servers and contracts.
- Uses trusted open-source scanners with clear licences.
- Never prints a secret value.
- Checks ownership before any network scan.
- Vets other skills before you trust them.
- Explains findings and the smallest fix.
- Can be run again before every release.
- Avoids tools with licences that could trap a business.

## Typical workflows

1. New project: install guard on every new skill, then secrets scan, then dependency check.
2. Before launch: code scan, app checks, Firebase rules, server scan, then the full audit.
3. Token launch: contract tests, then the audit checklist from BVT Smart Contracts.

## How it works, step by step

1. You point Claude at your own project or site.
2. Claude picks the right check for the job.
3. It runs the scanner on your machine or gives you the command.
4. It reads the results and removes false alarms.
5. It explains each finding: who could do what, and the fix.
6. You fix, and it runs the check again.

## Help points

- Finds problems before attackers or reviewers do.
- Shows where a secret is without showing the secret.
- Tells real problems apart from noise.
- Gives one routine for every release.

## Benefit points

- Lower risk of leaks and break-ins.
- Free tools, no subscription.
- Your code stays on your machine.
- Good preparation for a paid audit.

These say what the plugin helps with. They are not measured results or promises.

## What you get

- A findings list ranked by risk.
- The smallest fix for each finding.
- Commands and config you can reuse in CI.
- A report for the full audit.

## Who it is for

Developers, founders, security owners, DevOps engineers, auditors and crypto teams.

## Tips and common mistakes

- Run the secrets scan on the whole git history, not only the latest files.
- Rotate any key that was ever committed, even if you delete it later.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Does it send my code anywhere?** No. The tools run locally.
- **Will it scan any website?** Only after you prove the site is yours.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../LICENSE). Any outside tool a skill uses keeps its own licence.

---

Part of [BVT Skills](../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../docs/SKILLS.md).
<!-- bvt-docs:more:end -->
