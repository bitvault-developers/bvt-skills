<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/impeccable.svg" width="96" align="right" alt="Impeccable symbol">

# Impeccable

`impeccable` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> Design, critique, audit, polish or improve a frontend interface (sites, dashboards, app UI, forms, iOS/Android screens): hierarchy, layout, type, colour, motion, UX copy, accessibility.

## What it is

Designs, critiques, audits and polishes an interface: hierarchy, layout, type, colour, motion, wording and accessibility.

In the skill's own words: Design, critique, audit, polish or improve a frontend interface (sites, dashboards, app UI, forms, iOS/Android screens): hierarchy, layout, type, colour, motion, UX copy, accessibility. Inside a project with a fixed design system it polishes within that look. Not for backend-only work.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

An interface can work and still feel off: weak hierarchy, crowded layout, unclear words.

## What it does

- The full skill (instructions, reference guides, command-line launcher) lives on GitHub at pbakaus/impeccable
- Pinned to commit e89e3ada3e875a89ac2c5d33d11e65ebef6fe285
- Which was reviewed before install
- This file only fetches it; the real instructions are in the fetched SKILL.md.
- **How the loader works:** on first use it fetches pbakaus/impeccable at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[pbakaus/impeccable](https://github.com/pbakaus/impeccable):** 2 skill files at the pinned commit `e89e3ad`

- **impeccable:** Use when the user wants to design, redesign, shape, critique, audit, polish, simplify, harden, animate, or otherwise improve a frontend interface: websites, landing…
- **audit:** a user-authored audit skill

## How Claude uses it safely

**Use it**

- Read `SKILL.md` in that folder in full and follow it as this skill's instructions. In it:
- ``, the skill directory and `.claude/skills/impeccable` all mean the skill folder, so `.claude/skills/impeccable/scripts/impeccable` is `/scripts/impeccable`.
- That launcher downloads its engine binary once from the repo's GitHub releases on first run.
- If the project already has a fixed look (for example the bvt-app-design-system and bvt-frontend-system skills), take colours, fonts, tokens and structure from it, and polish, critique or harden within that look instead of choosing a new style.

## How it works

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Use points

- Review a screen
- Polish spacing and fonts
- Fix a confusing form
- A quick critique of one button
- As part of a bigger job: Web app: vercel-react and impeccable to build, playwright-browser to test, posthog to measure.

## Help points

- Critiques and audits an interface.
- Polishes hierarchy, layout, type and colour.
- Improves motion and UX copy.
- Checks accessibility.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- Small fixes that make a product feel premium.
- A more professional product.
- Clear priorities for fixes.
- Better usability.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Product design, web and mobile apps

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “Polish this dashboard screen.”
- “Critique this dashboard.”
- “Polish this settings screen.”
- “Audit my form for usability.”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).

## Rules and limits

- The full skill (instructions, reference guides, command-line launcher) lives on GitHub at pbakaus/impeccable, pinned to commit e89e3ada3e875a89ac2c5d33d11e65ebef6fe285, which was reviewed before install.
- Fetch the pinned commit only; never switch to a newer upstream version unless the user asks. If the fetch fails, say so and stop instead of improvising the skill from memory.
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/ui-ux-pro-max.svg" width="20" alt=""> [**UI UX Pro Max**](../../../bvt-skill-loaders/skills/ui-ux-pro-max) (`ui-ux-pro-max`): UI/UX design intelligence for web, mobile and desktop: styles, palettes, font pairings, UX rules, charts and stack-specific guidance.
- <img src="../../../../docs/icons/hallmark.svg" width="20" alt=""> [**Hallmark**](../../../bvt-skill-loaders/skills/hallmark) (`hallmark`): Design skill for new websites and pages that look designed, not AI-generated.
- <img src="../../../../docs/icons/bvt-app-design-system.svg" width="20" alt=""> [**App Design System**](../../../bvt-app-playbooks/skills/bvt-app-design-system) (`bvt-app-design-system`): Applies your design system across the mobile, desktop, web and extension app shells, covering design tokens, token colour conventions, component…

## Tips and common mistakes

- Share a screenshot as well as the code.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Does it replace my theme?** No. It polishes within it.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [pbakaus/impeccable](https://github.com/pbakaus/impeccable), at the reviewed commit `e89e3ada3e`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`impeccable.zip`](../../../../dist/impeccable.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
