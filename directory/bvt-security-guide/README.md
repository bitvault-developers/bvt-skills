# BVT Security Guide

`bvt-security-guide` · version 1.0.0 · 9 skills · MIT licence · by the BitVault Founding Team

Text-only guide edition of the BVT Security kit: review methods for your own code and crypto apps, covering install vetting, Firebase rules, app and own-server checks, secrets, dependencies, code scanning and token contracts.

This is the **guide edition** of the `bvt-security` plugin. It holds the same instructions and reference pages as text only. It has no scripts, no MCP servers and no install or download commands, because Claude's plugin directory accepts code that runs on your computer only from Verified organizations.

## Skills

| Skill | What it does |
|---|---|
| `bvt-app-checks` | Find risky settings in your own desktop, browser-extension and phone apps: Tauri 2 capabilities, Electron window settings, Chrome MV3 manifests, Expo/React Native config and… |
| `bvt-contracts-bvm20` | Test and scan your own EVM / BVM20 token and DeFi contracts on a local copy: Foundry invariant fuzzing (ready template), forge lint, Slither, Echidna, Medusa and Halmos, with… |
| `bvt-deps-supplychain` | Check your own project's dependencies and CI for supply-chain risk: known vulnerabilities (osv-scanner, npm audit, pip-audit), typosquats, git and URL dependencies, install… |
| `bvt-firebase-rules` | Find and prove holes in Firebase security rules (Firestore, Storage, Realtime Database): a lint for open, signed-in-only and test-mode rules, then emulator tests where four… |
| `bvt-sast` | Static code scan of your own JavaScript/TypeScript, Electron, Chrome extension, Python and Solidity code with BitVault's MIT rules on Semgrep CE or Opengrep: shell and eval… |
| `bvt-secrets-scan` | Find leaked API keys, passwords, tokens and private keys in your own code and its whole git history with Betterleaks (MIT), never printing a secret and never testing keys online. |
| `bvt-security-audit` | Security guidance and vulnerability review for your own codebases, APIs, services, CLI tools, libraries and daemons, by Cloudflare's security-audit method (MIT): recon… |
| `bvt-server-scan` | Check your own websites, APIs and servers after proving they are yours: security headers, cookies, CORS, TLS and certificate expiry, then pinned OWASP ZAP baseline, Nuclei… |
| `bvt-skill-install-guard` | Vet a Claude skill, plugin or MCP server before installing it: owner and pin, programs and archives, scripts that run, 2026 attack indicators, writes to AI assistant settings… |

## How it works
Claude reads these pages and follows them with the tools it already has in your chat or project: reading and editing files, searching, and the build and test commands your project already uses. Steps that need a tool from the full edition are marked, and Claude does them by hand instead.

## Data
This plugin sends nothing anywhere and stores nothing. It is instructions only. See the [privacy policy](https://github.com/bitvault-developers/bvt-skills/blob/main/PRIVACY.md).

## Full edition
The full `bvt-security` plugin, with its tools, is in the [bvt-skills repository](https://github.com/bitvault-developers/bvt-skills/tree/main/plugins/bvt-security).

## Limits
- Without the full edition's tools, some checks take longer and depend on what Claude can do in your environment.
- Security and testing steps are for websites, apps and servers you own or are allowed to test.

## Licence
MIT. See [LICENSE](https://github.com/bitvault-developers/bvt-skills/blob/main/LICENSE).
