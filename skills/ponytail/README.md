<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/ponytail.svg" width="96" align="right" alt="Ponytail symbol">

# Ponytail

`ponytail` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> Ponytail (DietrichGebert/ponytail): lazy senior dev mode, the smallest change that fully solves the task, plus review, audit, debt and gain skills.

## What it is

"Lazy senior developer" mode: the smallest change that fully solves the task, explained so a busy person understands in one read.

In the skill's own words: Ponytail (DietrichGebert/ponytail): lazy senior dev mode, the smallest change that fully solves the task, plus review, audit, debt and gain skills. Use when the user says ponytail, be lazy, simplest solution, yagni, or complains about over-engineering.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

AI coding tools tend to over-build: new layers, extra files and long explanations for a small fix.

## What it does

- one prompt that makes the agent solve the whole problem with the least new code, plus ponytail-review, ponytail-audit, ponytail-debt, ponytail-gain and ponytail-help.
- Lazy senior dev mode
- The smallest change that fully solves the task
- Review
- Audit
- Debt
- Gain skills
- **How the loader works:** on first use it fetches DietrichGebert/ponytail at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail):** 6 skill files at the pinned commit `ebd8654`

- **ponytail:** Lazy senior dev mode for any coding task: the smallest change that fully solves it, and a reply a busy human understands in one read.
- **ponytail-audit:** Quality audit of the whole repo: bugs, security, real load, missing tests, speed, and what to delete. Most important first.
- **ponytail-debt:** Harvest every shortcut: comment into one debt ledger, so deferrals get tracked instead of forgotten. One-shot report.
- **ponytail-gain:** Show ponytail measured impact as a scoreboard: less code, less cost, more speed, from the agentic benchmark averages. One-shot display.
- **ponytail-help:** Quick reference for ponytail's modes, skills, and commands. One-shot display.
- **ponytail-review:** Quality review of a diff: bugs, security, real load, missing tests, speed, and what to delete. Each finding says what goes wrong and how to fix it.

## How Claude uses it safely

**Use it**

- Reviewing a change: `skills/ponytail-review/SKILL.md`. Whole-repo audit: `skills/ponytail-audit/SKILL.md`. Tech debt: `skills/ponytail-debt/SKILL.md`. Savings report: `skills/ponytail-gain/SKILL.md`.
- Lazy means less code, never less care: keep validation at trust boundaries, error handling for data loss, security and accessibility.

## How it works

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Use points

- Fix a bug with the least code
- Avoid over-engineering
- Choose the simplest dependency
- When to use it, from the skill: Use when the user says ponytail, be lazy, simplest solution, yagni, or complains about over-engineering.

## Help points

- Makes the smallest change that fully solves the task.
- Explains in a way a busy person reads once.
- Includes review, audit, debt and gain skills.
- Has lite, full and ultra levels.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- Less code, fewer bugs, faster reviews.
- Less code to maintain.
- Faster reviews.
- Clearer answers.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Software development

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “ponytail: fix this the simplest way.”
- “Ponytail: fix this bug.”
- “Review this change for over-engineering.”
- “Audit this repo for bloat.”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).

## Rules and limits

- Lazy means less code, never less care: keep validation at trust boundaries, error handling for data loss, security and accessibility.
- Fetch the pinned commit only; never switch to a newer upstream version unless the user asks. If the fetch fails, say so and stop instead of improvising the skill from memory.
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/bvt-save-token.svg" width="20" alt=""> [**BVT SAVE TOKEN**](../../../bvt-save-token) (`bvt-save-token`): BVT SAVE TOKEN cuts Claude usage with short replies, diff-only code, chat handoff notes and a setup audit.
- <img src="../../../../docs/icons/gstack.svg" width="20" alt=""> [**gstack**](../../../bvt-skill-loaders/skills/gstack) (`gstack`): gstack (garrytan/gstack): Garry Tan's 70+ skills for planning, CEO/eng/design plan reviews, code review, QA, shipping, retros, docs and design.
- <img src="../../../../docs/icons/bvt-singlefile-migration.svg" width="20" alt=""> [**Single-File → Shared-Core Migration**](../../../bvt-app-playbooks/skills/bvt-singlefile-migration) (`bvt-singlefile-migration`): Migrates hand-synced single-file React builds (web, mobile, extension) into a shared TypeScript core with thin platform shells.

## Tips and common mistakes

- Say 'ponytail' at the start of a coding task.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Does lazy mean careless?** No. It means the least code that fully solves the problem.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail), licence: MIT, at the reviewed commit `ebd8654c2c`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`ponytail.zip`](../../../../dist/ponytail.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
