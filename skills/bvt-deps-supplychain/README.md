<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-deps-supplychain.svg" width="96" align="right" alt="BVT dependencies and supply chain symbol">

# BVT dependencies and supply chain

`bvt-deps-supplychain` · part of [BVT Security](../../) 1.3.1 · MIT licence · by the BitVault Founding Team

> Check your own project's dependencies and CI for supply-chain risk: known vulnerabilities (osv-scanner, npm audit, pip-audit), typosquats, git and URL dependencies, install scripts, dependency confusion, and unsafe GitHub Actions (zizmor).

## What it is

Checks your own project's dependencies and CI for supply-chain risk: known vulnerabilities (osv-scanner, npm audit, pip-audit), look-alike packages, git and URL dependencies, install scripts, dependency confusion and unsafe GitHub Actions (zizmor).

In the skill's own words: Check your own project's dependencies and CI for supply-chain risk: known vulnerabilities (osv-scanner, npm audit, pip-audit), typosquats, git and URL dependencies, install scripts, dependency confusion, and unsafe GitHub Actions (zizmor). Use before a release, after adding packages, or when hardening CI.

It is one of 9 skills in the [BVT Security](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Most of an app is other people's packages. One known-vulnerable or fake package, or one unpinned build step, can put an attacker inside your product.

## What it does

- **Offline file check (no network):** depscheck.py is in this skill's scripts/ folder (Python 3.9+, standard library only).
- **Known vulnerabilities:** These send package names and versions (not your code) to public vulnerability databases.
- **Install safely:** Install Node projects with npm ci --ignore-scripts (or pnpm install --ignore-scripts) and Python with pinned, hashed requirements (pip install --require-hashes -r requirements.txt).

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

- Four layers, from offline to online. Run them in this order on the user's own project.

**Offline file check (no network)**

- `deps_check.py` is in this skill's `scripts/` folder (Python 3.9+, standard library only):
- It reads `package.json`, `package-lock.json`, `requirements*.txt` and `pyproject.toml` (skipping `node_modules`, virtual environments and build output) and flags:
- **typosquat:** a name one letter or one swap away from a popular package (`ethres` for `ethers`, `reqeusts` for `requests`) · check the exact name on the registry page; remove it if it is a look-alike
- **non-registry, outside-registry:** a dependency from git, a URL or a local path · publish it or vendor a reviewed copy; at least pin a commit
- **extra-index:** `--extra-index-url` in requirements: a same-named package on the public index can win (dependency confusion) · use one index, or `--index-url` with your own mirror; reserve your internal names on PyPI and npm
- **open-version, unpinned:** `latest`, `*`, `>=` ranges, or no `==` · pin exact versions in apps; commit the lockfile
- **install-scripts:** packages that run code during `npm install` (`hasInstallScript`) · install with `npm ci --ignore-scripts`, then allow only the ones that need it
- **no-integrity:** a lockfile entry without a hash · regenerate the lockfile from the registry

**Known vulnerabilities**

- These send package names and versions (not your code) to public vulnerability databases.
- For a computer without internet, osv-scanner can download its databases once: `osv-scanner scan source --offline --download-offline-databases -r .`. Report each finding with the package, the installed and fixed versions, and whether the vulnerable code is actually used; upgrade to the fixed version and re-run the tests.

**GitHub Actions**

- It finds template injection (`${{ github.event... }}` inside `run:`), `pull_request_target` misuse, unpinned third-party actions, over-broad `permissions`, credential persistence in checkout, and cache poisoning. Fix by pinning actions to a full commit SHA, setting `permissions: read-all` (or narrower) at the top, passing untrusted values through `env:`, and adding `persist-credentials: false` to checkout.
- OpenSSF Scorecard (Apache-2.0) gives a broader repo score but needs a GitHub token; run it only if the user wants it and provides the token in an environment variable themselves.

**Install safely**

- Install Node projects with `npm ci --ignore-scripts` (or `pnpm install --ignore-scripts`) and Python with pinned, hashed requirements (`pip install --require-hashes -r requirements.txt`).
- Run new or untrusted packages in a container or a throwaway VM, never on a machine holding wallet keys or exchange API keys.
- Before adding a Claude skill or MCP server, run `bvt-skill-install-guard` on it.

**Rules**

- Only the user's own projects. Never run `npm install` or `pip install` on an untrusted project outside a sandbox.
- Never print tokens from `.npmrc`, `.pypirc` or CI settings; say which file holds one.
- Explain each fix in simple words, and prefer the smallest upgrade that removes the issue.

</details>

## Files that come with it

Reference guides and scripts in the skill's folder. Claude reads or runs them only when the task needs them.

- [`scripts/deps_check.py`](scripts/deps_check.py): BVT dependency and supply-chain check 1.0.0: risky dependencies in your own project, offline.

## How it works

1. You point Claude at your own project or site.
2. Claude picks the right check for the job.
3. It runs the scanner on your machine or gives you the command.
4. It reads the results and removes false alarms.
5. It explains each finding: who could do what, and the fix.
6. You fix, and it runs the check again.

## Use points

- Before a release
- After adding packages
- Harden GitHub Actions
- Install packages safely
- When to use it, from the skill: Use before a release, after adding packages, or when hardening CI.

## Help points

- Checks packages against public vulnerability lists.
- Spots look-alike package names.
- Reviews CI workflows for unpinned actions and risky triggers.
- Checks lockfiles and install scripts.
- Finds problems before attackers or reviewers do.
- Shows where a secret is without showing the secret.
- Tells real problems apart from noise.
- Gives one routine for every release.

## Benefit points

- Stops a poisoned package or workflow from reaching users.
- Fewer surprise vulnerabilities.
- A safer build pipeline.
- A list you can give to customers or auditors.
- Updates in a sensible order.
- Lower risk of leaks and break-ins.
- Free tools, no subscription.
- Your code stays on your machine.
- Good preparation for a paid audit.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Software, fintech, crypto, open-source maintainers

Typical users: Developers, founders, security owners, DevOps engineers, auditors and crypto teams.

## Say to Claude

- “Check my project's dependencies for risks.”
- “Check my dependencies for known vulnerabilities.”
- “Review my GitHub Actions for supply-chain risk.”
- “Is this npm package safe to add?”
- “Which packages should I update first?”

## What you get

- A findings list ranked by risk.
- The smallest fix for each finding.
- Commands and config you can reuse in CI.
- A report for the full audit.

## What you need

- Tools it may use: Node, Python.

## Rules and limits

- An offline file check runs first; network checks only when you agree.
- depscheck.py is in this skill's scripts/ folder (Python 3.9+, standard library only):
- OpenSSF Scorecard (Apache-2.0) gives a broader repo score but needs a GitHub token; run it only if the user wants it and provides the token in an environment variable themselves.
- Run new or untrusted packages in a container or a throwaway VM, never on a machine holding wallet keys or exchange API keys.
- Only the user's own projects. Never run npm install or pip install on an untrusted project outside a sandbox.
- Only code, apps and servers you own or are allowed to test.
- Scanners miss things; a clean scan is not proof of safety.

## Works well with

- <img src="../../../../docs/icons/bvt-skill-install-guard.svg" width="20" alt=""> [**BVT skill install guard**](../../../bvt-security/skills/bvt-skill-install-guard) (`bvt-skill-install-guard`): Vet a Claude skill, plugin or MCP server before installing it: owner and pin, programs and archives, scripts that run, 2026 attack indicators, writes…
- <img src="../../../../docs/icons/bvt-secrets-scan.svg" width="20" alt=""> [**BVT secrets scan**](../../../bvt-security/skills/bvt-secrets-scan) (`bvt-secrets-scan`): Find leaked API keys, passwords, tokens and private keys in your own code and its whole git history with Betterleaks (MIT), never printing a secret…
- <img src="../../../../docs/icons/repo-ops-hygiene.svg" width="20" alt=""> [**Repo &amp; Ops Hygiene**](../../../bvt-chain-ops/skills/repo-ops-hygiene) (`repo-ops-hygiene`): Keeps repositories free of secrets and safe to publish.

## Tips and common mistakes

- Commit your lockfile and pin CI actions to a commit.
- Run the secrets scan on the whole git history, not only the latest files.
- Rotate any key that was ever committed, even if you delete it later.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Does it update packages for me?** It proposes updates; you approve them.
- **Which languages?** JavaScript, Python and others the scanners support.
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

In the Claude apps (web, desktop, phone): download [`bvt-deps-supplychain.zip`](../../../../dist/bvt-deps-supplychain.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
