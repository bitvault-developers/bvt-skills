# BVT SHIELD & HACK

A Claude plugin that protects websites and apps built with AI from hackers. It joins a build-safely checklist and an attack-testing tool into one loop, and adds what both miss: enforcement and proof.

## What it does
- **One loop:** understand, protect, scan, prove, attack-test (your own apps only), fix, retest, report, monitor, respond.
- **Quick pass in about 5 minutes:** secret scan (source, built bundles, source maps and git history), config and code-pattern audit, must-patch and live advisory check, AI-tool settings audit, then a grade, a Markdown report and a SARIF file.
- **Proof, not guesses:** a two-user test that shows one user cannot read or change another user's data, and findings count only with evidence.
- **Ready checks:** Supabase "what can strangers read", Firebase rules, upload, webhook, auth, rate-limit and race tests, DNS and web checks, and a check for skills, plugins and MCP servers before you install them.
- **After launch:** monitoring, log scan with decoy canaries, 100 tracked controls with an evidence pack, leaked-key rotation steps per provider, and an "I've been hacked" mode.

## Install

```text
/plugin install bvt-shield-and-hack --marketplace bitvault-developers/bvt-skills
```

Or download `bvt-shield-and-hack.zip` from the [`dist`](../../dist) folder and upload it where you add skills in Claude's settings.

## How to use it
Ask Claude, for example:

- "Is my app safe to launch?"
- "Run the two-user test on my staging app."
- "I think I've been hacked. What do I do first?"

## Rules it follows
- Own targets only: any test that sends traffic to a live site needs proof you control it. Staging first; production gets passive checks only.
- It never writes exploit code and never pulls secrets into the chat. A leaked key is rotated first.
- It never says an app is "secure": it says what was tested, what was found and what was not tested.
- The scripts need only Node 18 or newer. Nothing leaves your machine except package-name lookups to public registries.

MIT licence. BitVault Founding Team.
