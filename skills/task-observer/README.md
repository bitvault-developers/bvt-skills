<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/task-observer.svg" width="96" align="right" alt="Task Observer (One Skill to Rule Them All) symbol">

# Task Observer (One Skill to Rule Them All)

`task-observer` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> Notes user corrections, judgement calls and repeated workflows during multi-step work, then turns them into skill improvements or new-skill ideas.

## What it is

Notes your corrections and repeated steps during long work, then turns them into skill improvements or new-skill ideas.

In the skill's own words: Notes user corrections, judgement calls and repeated workflows during multi-step work, then turns them into skill improvements or new-skill ideas. Use in longer work sessions, and when the user asks to review a session, log a correction or improve a skill.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

You correct Claude the same way again and again, and the lesson is lost when the chat ends.

## What it does

- The full skill (instructions, references, helper scripts) lives on GitHub at rebelytics/one-skill-to-rule-them-all by Eoghan Henn and contributors (CC BY 4.0)
- Pinned to commit 046b8f2aa6bdae369a93ae563889b7cc449d17ad
- Which was reviewed before install
- This file only fetches it; the real instructions are in the fetched SKILL.md.
- **How the loader works:** on first use it fetches rebelytics/one-skill-to-rule-them-all at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[rebelytics/one-skill-to-rule-them-all](https://github.com/rebelytics/one-skill-to-rule-them-all):** 1 skill file at the pinned commit `046b8f2`

- **task-observer:** Monitors task execution for skill improvement opportunities: logs patterns, user corrections and methodology worth preserving to the workspace, turns them into skill…

## How Claude uses it safely

**Use it**

- Read `SKILL.md` in that folder and follow it as this skill's instructions. In it:
- Your environment's files reset between sessions, so run in its handoff-doc mode (`references/environments.md`): keep observations during the session and give the user the handoff at the end, not a log on disk.
- Saved skill files here are read-only. Offer each proposed skill change or new skill to the user as a skill save card (the propose_skills tool) instead of editing files.
- Keep it light: it should not slow down or interrupt the user's actual task, and it never changes a skill without the user saving the card.

## How it works

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Use points

- Review a session
- Log a correction
- Improve a skill after using it

## Help points

- Notes corrections, judgement calls and repeated workflows.
- Turns them into skill improvements.
- Suggests new skills.
- Reviews a session on request.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- Claude gets better at your way of working over time.
- Skills that improve with use.
- Fewer repeated corrections.
- Workflows captured.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Teams that use Claude daily

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “Review this session and suggest skill improvements.”
- “Log this correction.”
- “Should this workflow become a skill?”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).

## Rules and limits

- Saved skill files here are read-only. Offer each proposed skill change or new skill to the user as a skill save card (the proposeskills tool) instead of editing files.
- Keep it light: it should not slow down or interrupt the user's actual task, and it never changes a skill without the user saving the card.
- Fetch the pinned commit only; never switch to a newer upstream version unless the user asks. If the fetch fails, say so and stop instead of improvising the skill from memory.
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/bvt-save-token.svg" width="20" alt=""> [**BVT SAVE TOKEN**](../../../bvt-save-token) (`bvt-save-token`): BVT SAVE TOKEN cuts Claude usage with short replies, diff-only code, chat handoff notes and a setup audit.
- <img src="../../../../docs/icons/automation-recommender.svg" width="20" alt=""> [**Automation Recommender (claude-code-setup)**](../../../bvt-skill-loaders/skills/automation-recommender) (`automation-recommender`): Analyze a codebase and recommend automations: hooks, subagents, skills, plugins and MCP servers.
- <img src="../../../../docs/icons/skill-library.svg" width="20" alt=""> [**Skill Library**](../../../bvt-skill-loaders/skills/skill-library) (`skill-library`): On-demand library of about 780 skills (engineering, DevOps, product, executive advisors, finance, stock and crypto trading, web3/DeFi/NFT, marketing…

## Tips and common mistakes

- Run it at the end of long sessions.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Does it change skills by itself?** No. It proposes; you decide.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [rebelytics/one-skill-to-rule-them-all](https://github.com/rebelytics/one-skill-to-rule-them-all), licence: CC BY 4.0, at the reviewed commit `046b8f2aa6`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`task-observer.zip`](../../../../dist/task-observer.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
