<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/hallmark.svg" width="96" align="right" alt="Hallmark symbol">

# Hallmark

`hallmark` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> Design skill for new websites and pages that look designed, not AI-generated.

## What it is

Designs new websites and pages that look designed, not machine-made. For BitVault products it works inside the bitvault.club gold-on-dark theme.

In the skill's own words: Design skill for new websites and pages that look designed, not AI-generated. Use when asked to build or design something new, or when Hallmark is named. Inside a project with a fixed design system it works within that look. Not for existing designs unless Hallmark is named.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Pages made by AI tend to look the same. A new site needs a design with a point of view.

## What it does

- The full skill (instructions, layout and theme references, lint scripts) lives on GitHub at Nutlope/hallmark
- Pinned to commit 4f6a46c6dc325d40ab268c93e25c7b96676ebccd
- Which was reviewed before install
- This file only fetches it; the real instructions are in the fetched SKILL.md.
- **How the loader works:** on first use it fetches Nutlope/hallmark at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[Nutlope/hallmark](https://github.com/Nutlope/hallmark):** 1 skill file at the pinned commit `4f6a46c`

- **hallmark:** Design skill for websites and new pages that look designed, not generated. Use when the user asks to build or design something new, or names Hallmark. Never use it on an…

## How Claude uses it safely

**Use it**

- Read `SKILL.md` in that folder in full and follow it as this skill's instructions. In it:
- The skill directory, `SKILL_DIR` and `${CLAUDE_SKILL_DIR}` all mean the skill folder.
- If the project already has a fixed look (for example the bvt-app-design-system and bvt-frontend-system skills), take colours, fonts, tokens and structure from it, and use Hallmark's layout and craft rules inside that look instead of its theme picker.

## How it works

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Use points

- New landing page
- New app page
- A fresh look for a campaign
- When to use it, from the skill: Use when asked to build or design something new, or when Hallmark is named.

## Help points

- Guides the design of new sites and pages.
- Avoids the generic AI look.
- Sets type, colour and layout with intent.
- Works inside an existing brand theme when there is one.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- A distinctive look instead of a template look.
- A distinctive design.
- Decisions with reasons.
- A better first impression.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Web design, startups, marketing

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “Design a landing page for this app with Hallmark.”
- “Design a landing page with Hallmark.”
- “Make this new page look designed, not generated.”
- “Propose three visual directions.”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).
- Tools it may use: Node.

## Rules and limits

- The full skill (instructions, layout and theme references, lint scripts) lives on GitHub at Nutlope/hallmark, pinned to commit 4f6a46c6dc325d40ab268c93e25c7b96676ebccd, which was reviewed before install.
- Fetch the pinned commit only; never switch to a newer upstream version unless the user asks. If the fetch fails, say so and stop instead of improvising the skill from memory.
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/impeccable.svg" width="20" alt=""> [**Impeccable**](../../../bvt-skill-loaders/skills/impeccable) (`impeccable`): Design, critique, audit, polish or improve a frontend interface (sites, dashboards, app UI, forms, iOS/Android screens): hierarchy, layout, type…
- <img src="../../../../docs/icons/ui-ux-pro-max.svg" width="20" alt=""> [**UI UX Pro Max**](../../../bvt-skill-loaders/skills/ui-ux-pro-max) (`ui-ux-pro-max`): UI/UX design intelligence for web, mobile and desktop: styles, palettes, font pairings, UX rules, charts and stack-specific guidance.
- <img src="../../../../docs/icons/bvt-app-design-system.svg" width="20" alt=""> [**App Design System**](../../../bvt-app-playbooks/skills/bvt-app-design-system) (`bvt-app-design-system`): Applies your design system across the mobile, desktop, web and extension app shells, covering design tokens, token colour conventions, component…

## Tips and common mistakes

- Use it for new designs; use impeccable to polish existing ones.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Does it change my brand?** No. It works within your theme.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [Nutlope/hallmark](https://github.com/Nutlope/hallmark), at the reviewed commit `4f6a46c6dc`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`hallmark.zip`](../../../../dist/hallmark.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
