<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/reverse-engineer-anything.svg" width="96" align="right" alt="REA (Reverse Engineer Anything) symbol">

# REA (Reverse Engineer Anything)

`reverse-engineer-anything` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> Reverse engineer shipped apps and binaries with REA: native, Electron/JavaScript, Android, packaged, firmware and browser targets.

## What it is

Reverse engineers shipped apps and binaries with REA: native, Electron and JavaScript, Android, packaged apps, firmware and browser targets.

In the skill's own words: Reverse engineer shipped apps and binaries with REA: native, Electron/JavaScript, Android, packaged, firmware and browser targets. Use to explain features, compare versions or decompile. Skip for normal source-code repos.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Sometimes you must understand a shipped app without its source: what a feature does, or what changed between versions.

## What it does

- The full skill (instructions and per-target references) lives on GitHub at morluto/rea
- Pinned to commit 144843ccc26bd372d61b8c6a27b37a01a5b0fb61
- Which was reviewed before install
- This file only fetches it; the real instructions are in the fetched SKILL.md.
- **How the loader works:** on first use it fetches morluto/rea at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[morluto/rea](https://github.com/morluto/rea):** 5 skill files at the pinned commit `144843c`

- **rea-analysis-optimization:** Optimize REA providers and shared analysis workflows for agent context, latency, CPU, and memory while preserving correctness and Evidence. Use for analysis bottlenecks…
- **rea-changelog-update:** Prepare or rewrite REA release changelogs and GitHub release notes from pinned Git history, with verified contributor thanks and Release Please synchronization.
- **rea-ci-tests-audit:** Audit REA CI and test suites for correctness, fixture drift, false passes, and measured performance; use for suite or workflow investigations and efficiency changes…
- **rea-tool-design:** Audit, investigate, design, or change REA investigation tools, CLI/MCP contracts, provider capabilities, and Evidence semantics.
- **reverse-engineer-anything:** Reverse engineer native, managed, Electron/JavaScript, packaged, firmware, and browser targets with REA, and build agent environments (AgentEnv bundles) of web…

## How Claude uses it safely

**Use it**

- Read `SKILL.md` in that folder in full and follow it as this skill's instructions. In it:
- When no REA MCP tools (`mcp__rea__*`) are connected, use the command-line form it describes: `npx -y rea-agents@latest `.

## How it works

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Use points

- Explain how a shipped feature works
- Compare two versions
- Decompile your own build to see what leaks
- When to use it, from the skill: Use to explain features, compare versions or decompile.
- As part of a bigger job: Video: hyperframes or opuscar to make it, earshot and real-sfx for sound, watch-video to review it.
- As part of a bigger job: Web app: vercel-react and impeccable to build, playwright-browser to test, posthog to measure.

## Help points

- Works on native, Electron, Android, packaged, firmware and browser targets.
- Explains features.
- Compares versions.
- Decompiles.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- Shows what your released app really exposes.
- Understanding of software you are allowed to study.
- Version comparisons.
- A test of your own app's protection.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Security research, app developers, quality checks

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “What can an attacker see in my Electron build?”
- “Explain how this feature works in my own app build.”
- “Compare these two versions of my app.”
- “Test how easy my app is to reverse-engineer.”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).

## Rules and limits

- The full skill (instructions and per-target references) lives on GitHub at morluto/rea, pinned to commit 144843ccc26bd372d61b8c6a27b37a01a5b0fb61, which was reviewed before install. This file only fetches it;
- Fetch the pinned commit only; never switch to a newer upstream version unless the user asks. If the fetch fails, say so and stop instead of improvising the skill from memory.
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/bvt-stop-rea.svg" width="20" alt=""> [**BVT STOP REA**](../../../bvt-stop-rea) (`bvt-stop-rea`): Hardens your own apps against reverse-engineering and cloning, including AI-agent RE (REA-style): thin-shell + server authority/TEE, Clone Guard…
- <img src="../../../../docs/icons/bvt-app-checks.svg" width="20" alt=""> [**BVT app checks**](../../../bvt-security/skills/bvt-app-checks) (`bvt-app-checks`): Find risky settings in your own desktop, browser-extension and phone apps: Tauri 2 capabilities, Electron window settings, Chrome MV3 manifests…
- <img src="../../../../docs/icons/bvt-mobile-threat-hardening.svg" width="20" alt=""> [**Threat Hardening**](../../../bvt-app-playbooks/skills/bvt-mobile-threat-hardening) (`bvt-mobile-threat-hardening`): Hardens crypto mobile and desktop apps against device-level compromise.

## Tips and common mistakes

- Use it to test your own apps, then harden with BVT STOP REA.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Can I use it on any app?** Only on software you own or are allowed to analyse.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [morluto/rea](https://github.com/morluto/rea), at the reviewed commit `144843ccc2`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`reverse-engineer-anything.zip`](../../../../dist/reverse-engineer-anything.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
