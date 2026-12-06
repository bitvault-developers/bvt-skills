<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/automation-recommender.svg" width="96" align="right" alt="Automation Recommender (claude-code-setup) symbol">

# Automation Recommender (claude-code-setup)

`automation-recommender` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> Analyze a codebase and recommend automations: hooks, subagents, skills, plugins and MCP servers.

## What it is

Reads a codebase and recommends automations: hooks, sub-agents, skills, plugins and MCP servers. Read-only.

In the skill's own words: Analyze a codebase and recommend automations: hooks, subagents, skills, plugins and MCP servers. Use when asked for automation recommendations or how to set up an AI coding setup for a project. Read-only; from the official claude-code-setup plugin.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Claude Code can be extended with hooks, subagents, skills, plugins and MCP servers, but it is hard to know which fit a project.

## What it does

- The full skill (instructions and references for hooks, skills, subagents, plugins and MCP servers) lives in Anthropic's official plugin repo
- Anthropics/claude-plugins-official
- Pinned to commit 0412be76f50ab4f4f8abff3753efa9269fbbca5b
- Which was reviewed before install
- This file only fetches it; the real instructions are in the fetched SKILL.md.
- **How the loader works:** on first use it fetches anthropics/claude-plugins-official at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official):** 36 skill files at the pinned commit `0412be7`

- **access:** Manage Discord channel access — approve pairings, edit allowlists, set DM/group policy. Use when the user asks to pair, approve someone, check who's allowed, or change…
- **configure:** Set up the Discord channel — save the bot token and review access policy. Use when the user pastes a Discord bot token, asks to configure Discord, asks "how do I set…
- **climb:** Work out where a teammate, the champion, or a team is on the steps of AI adoption, and what to try next. Use when a champion wants to help someone move up a step.
- **faq:** Turn repeat questions into a pinned FAQ. Use when a champion keeps answering the same questions.
- **hackathon:** Plan a hackathon, either from a team's real backlog or as open-ended creative play with Claude Code. Use when a champion wants to run a hack day or a shorter hack…
- **maturity:** Evaluate an organization's AI maturity on the steps of AI adoption and write a polished, shareable HTML report with evidence for each score. Use when a champion wants to…
- **office-hours:** Set up and run Claude Code office hours, including the calendar event when the champion's own calendar connector allows it. Use when a champion wants a regular time for…
- **patterns:** Find patterns worth sharing from recent PRs and repo history, both repeats to fix and good practices worth spreading. Use when a champion wants to know what the team…
- **routines:** Set up recurring champion routines as Claude Code scheduled tasks. Use when a champion wants work like a weekly patterns digest, a stale guidance check, or a monthly…
- **claude-automation-recommender:** Analyze a codebase and recommend Claude Code automations (hooks, subagents, skills, plugins, MCP servers). Use when user asks for automation recommendations, wants to…
- **claude-md-improver:** Audit and improve CLAUDE.md files in repositories. Use when user asks to check, audit, update, improve, or fix CLAUDE.md files. Scans for all CLAUDE.md files, evaluates…
- **claude-security:** Claude Security: scan the codebase (the whole repository or a scoped part of it), scan changes (this branch's or a pull request's diff, or one commit), or suggest…
- **cardputer-buddy:** Iterate on the Cardputer-Adv MicroPython app bundle (Claude Buddy, Snake, Hello) after the device is already provisioned via m5-onboard. Use when the user wants to add a…
- **m5-onboard:** End-to-end onboarding for a freshly-plugged-in M5Stack ESP32 device (Cardputer, Cardputer-Adv, Core, CoreS3, Stick) — detect on USB, flash UIFlow 2.0 firmware, and…
- **example-command:** An example user-invoked skill that demonstrates frontmatter options and the skills/&lt;name&gt;/SKILL.md layout
- **example-skill:** This skill should be used when the user asks to "demonstrate skills", "show skill format", "create a skill template", or discusses skill development patterns. Provides a…
- **frontend-design:** Guidance for distinctive, intentional visual design when building new UI or reshaping an existing one. Helps with aesthetic direction, typography, and making choices…
- **writing-hookify-rules:** This skill should be used when the user asks to "create a hookify rule", "write a hook rule", "configure hookify", "add a hookify rule", or needs guidance on hookify…
- **math-olympiad:** Solve competition math problems (IMO, Putnam, USAMO, AIME) with adversarial verification that catches the errors self-verification misses. Activates when asked to 'solve…
- **siege:** Work on one hard mathematics problem in rounds: each round a judge writes a few self-contained questions, independent workers answer them, and the judge keeps a ledger…
- **solo:** Work on one hard mathematics problem in this session yourself, with no sub-agents: reason in stages, record each settled step in a notes file so that nothing written is…
- **build-mcp-app:** This skill should be used when the user wants to build an "MCP app", add "interactive UI" or "widgets" to an MCP server, "render components in chat", build "MCP UI…
- **build-mcp-server:** This skill should be used when the user asks to "build an MCP server", "create an MCP", "make an MCP integration", "wrap an API for Claude", "expose tools to Claude"…
- **build-mcpb:** This skill should be used when the user wants to "package an MCP server", "bundle an MCP", "make an MCPB", "ship a local MCP server", "distribute a local MCP", discusses…
- **playground:** Creates interactive HTML playgrounds — self-contained single-file explorers that let users configure something visually through controls, see a live preview, and copy…
- **agent-development:** This skill should be used when the user asks to "create an agent", "add an agent", "write a subagent", "agent frontmatter", "when to use description", "agent examples"…
- **command-development:** This skill should be used when the user asks to "create a slash command", "add a command", "write a custom command", "define command arguments", "use command…
- **hook-development:** This skill should be used when the user asks to "create a hook", "add a PreToolUse/PostToolUse/Stop hook", "validate tool use", "implement prompt-based hooks", "use…
- **mcp-integration:** This skill should be used when the user asks to "add MCP server", "integrate MCP", "configure MCP in plugin", "use .mcp.json", "set up Model Context Protocol", "connect…
- **plugin-settings:** This skill should be used when the user asks about "plugin settings", "store plugin configuration", "user-configurable plugin", ".local.md files", "plugin state files"…
- **plugin-structure:** This skill should be used when the user asks to "create a plugin", "scaffold a plugin", "understand plugin structure", "organize plugin components", "set up…
- **skill-development:** This skill should be used when the user wants to "create a skill", "add a skill to plugin", "write a new skill", "improve skill description", "organize skill content"…
- **project-artifact:** Generate and publish a project status artifact — an opinionated, tabbed status page for a project too big for one update (overview &amp; success criteria, the workstream…
- **receipts:** Generate a personal Claude Code usage &amp; impact report ("receipts") from this machine's local session transcripts — for justifying Claude Code usage/spend to a manager…
- **session-report:** Generate an explorable HTML report of Claude Code session usage (tokens, cache, subagents, skills, expensive prompts) from ~/.claude/projects transcripts.
- **skill-creator:** Create new skills, modify and improve existing skills, and measure skill performance. Use when users want to create a skill from scratch, edit, or optimize an existing…

## How Claude uses it safely

**Use it**

- Read `SKILL.md` in that folder in full and follow it as this skill's instructions. In it:
- It is read-only: analyze and recommend, never create or change files unless the user asks separately.
- When the user works in this chat rather than the Claude Code terminal, say which recommendations apply here (skills, connectors/MCP servers) and which need Claude Code (hooks, subagents, settings files).

## How it works

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Use points

- Set up an AI coding workflow for a project
- Find repeat work to automate
- When to use it, from the skill: Use when asked for automation recommendations or how to set up an AI coding setup for a project.

## Help points

- Reads your codebase.
- Recommends hooks, subagents, skills, plugins and MCP servers.
- Explains why each fits.
- Changes nothing: it is read-only.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- A tailored automation plan with no risk to the code.
- A tailored setup list.
- Less trial and error.
- A quick start for new projects.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Software teams

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “What automations should I set up for this repo?”
- “Recommend hooks and skills for my project.”
- “How should I set up Claude Code here?”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).

## Rules and limits

- It is read-only: analyze and recommend, never create or change files unless the user asks separately.
- Fetch the pinned commit only; never switch to a newer upstream version unless the user asks. If the fetch fails, say so and stop instead of improvising the skill from memory.
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/bvt-skill-install-guard.svg" width="20" alt=""> [**BVT skill install guard**](../../../bvt-security/skills/bvt-skill-install-guard) (`bvt-skill-install-guard`): Vet a Claude skill, plugin or MCP server before installing it: owner and pin, programs and archives, scripts that run, 2026 attack indicators, writes…
- <img src="../../../../docs/icons/ecc.svg" width="20" alt=""> [**ECC (Everything Claude Code)**](../../../bvt-skill-loaders/skills/ecc) (`ecc`): Everything Claude Code (affaan-m/ECC): 328 skills and 72 specialist agent playbooks for coding, security, testing, research, content and ops.
- <img src="../../../../docs/icons/task-observer.svg" width="20" alt=""> [**Task Observer (One Skill to Rule Them All)**](../../../bvt-skill-loaders/skills/task-observer) (`task-observer`): Notes user corrections, judgement calls and repeated workflows during multi-step work, then turns them into skill improvements or new-skill ideas.

## Tips and common mistakes

- Run it once per project and again after big changes.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Does it install anything?** No. It only recommends.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official), at the reviewed commit `0412be76f5`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`automation-recommender.zip`](../../../../dist/automation-recommender.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
