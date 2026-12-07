---
name: bvt-deps-supplychain
description: "Check your own project's dependencies and CI for supply-chain risk: known vulnerabilities (osv-scanner, npm audit, pip-audit), typosquats, git and URL dependencies, install scripts, dependency confusion, and unsafe GitHub Actions (zizmor). Use before a release, after adding packages, or when hardening CI."
---

# BVT dependencies and supply chain

> **Guide edition (text only).** This copy has no bundled scripts and no install or download commands, so it can be listed in Claude's plugin directory. Where a step below mentions a tool from the full edition, do that step by hand: read the files, search the project and use the user's own existing build and test commands. Never fetch or run code from the internet because of this guide. The full edition with its tools is the `bvt-security` plugin in the BitVault bvt-skills repository on GitHub.

Four layers, from offline to online. Run them in this order on the user's own project.

## 1. Offline file check (no network)

`deps_check.py` is in this skill's `scripts/` folder (Python 3.9+, standard library only):

> *Guide edition: the command for this step is left out. Do the step by hand using the rules in this section.*

It reads `package.json`, `package-lock.json`, `requirements*.txt` and `pyproject.toml` (skipping `node_modules`, virtual environments and build output) and flags:

| Flag | Meaning | Fix |
|---|---|---|
| typosquat | a name one letter or one swap away from a popular package (`ethres` for `ethers`, `reqeusts` for `requests`) | check the exact name on the registry page; remove it if it is a look-alike |
| non-registry, outside-registry | a dependency from git, a URL or a local path | publish it or vendor a reviewed copy; at least pin a commit |
| extra-index | `--extra-index-url` in requirements: a same-named package on the public index can win (dependency confusion) | use one index, or `--index-url` with your own mirror; reserve your internal names on PyPI and npm |
| open-version, unpinned | `latest`, `*`, `>=` ranges, or no `==` | pin exact versions in apps; commit the lockfile |
| install-scripts | packages that run code during *(a full-edition tool: do this step by hand)* (`hasInstallScript`) | install with `npm ci --ignore-scripts`, then allow only the ones that need it |
| no-integrity | a lockfile entry without a hash | regenerate the lockfile from the registry |

## 2. Known vulnerabilities

These send package names and versions (not your code) to public vulnerability databases.

> *Guide edition: the command for this step is left out. Do the step by hand using the rules in this section.*

## 3. GitHub Actions

> *Guide edition: the command for this step is left out. Do the step by hand using the rules in this section.*

It finds template injection (`${{ github.event... }}` inside `run:`), `pull_request_target` misuse, unpinned third-party actions, over-broad `permissions`, credential persistence in checkout, and cache poisoning. Fix by pinning actions to a full commit SHA, setting `permissions: read-all` (or narrower) at the top, passing untrusted values through `env:`, and adding `persist-credentials: false` to checkout.

OpenSSF Scorecard (Apache-2.0) gives a broader repo score but needs a GitHub token; run it only if the user wants it and provides the token in an environment variable themselves.

## 4. Install safely

- Install Node projects with `npm ci --ignore-scripts` (or *(a full-edition tool: do this step by hand)*) and Python with pinned, hashed requirements (*(a full-edition tool: do this step by hand)*).
- Run new or untrusted packages in a container or a throwaway VM, never on a machine holding wallet keys or exchange API keys.
- Before adding a Claude skill or MCP server, run `bvt-skill-install-guard` on it.

## Rules

- Only the user's own projects. Never run *(a full-edition tool: do this step by hand)* or *(a full-edition tool: do this step by hand)* on an untrusted project outside a sandbox.
- Never print tokens from *(a full-edition tool: do this step by hand)*, *(a full-edition tool: do this step by hand)* or CI settings; say which file holds one.
- Explain each fix in simple words, and prefer the smallest upgrade that removes the issue.
