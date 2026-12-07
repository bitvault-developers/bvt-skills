# BVT Stop REA Guide

`bvt-stop-rea-guide` · version 1.0.0 · 1 skill · MIT licence · by the BitVault Founding Team

Text-only guide edition of BVT STOP REA: how to make your own apps hard to copy and copies useless, with a thin client, server authority, clone detection and watermarking.

This is the **guide edition** of the `bvt-stop-rea` plugin. It holds the same instructions and reference pages as text only. It has no scripts, no MCP servers and no install or download commands, because Claude's plugin directory accepts code that runs on your computer only from Verified organizations.

## Skills

| Skill | What it does |
|---|---|
| `bvt-stop-rea` | Hardens your own apps against reverse-engineering and cloning, including AI-agent RE (REA-style): thin-shell + server authority/TEE, Clone Guard (attestation + signed… |

## How it works
Claude reads these pages and follows them with the tools it already has in your chat or project: reading and editing files, searching, and the build and test commands your project already uses. Steps that need a tool from the full edition are marked, and Claude does them by hand instead.

## Data
This plugin sends nothing anywhere and stores nothing. It is instructions only. See the [privacy policy](https://github.com/bitvault-developers/bvt-skills/blob/main/PRIVACY.md).

## Full edition
The full `bvt-stop-rea` plugin, with its tools, is in the [bvt-skills repository](https://github.com/bitvault-developers/bvt-skills/tree/main/plugins/bvt-stop-rea).

## Limits
- Without the full edition's tools, some checks take longer and depend on what Claude can do in your environment.
- Security and testing steps are for websites, apps and servers you own or are allowed to test.

## Licence
MIT. See [LICENSE](https://github.com/bitvault-developers/bvt-skills/blob/main/LICENSE).
