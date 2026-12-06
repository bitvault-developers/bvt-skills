<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/diagram-design.svg" width="96" align="right" alt="Diagram Design symbol">

# Diagram Design

`diagram-design` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> Create editorial technical diagrams as HTML/SVG/PNG: architecture, flowchart, sequence, state, ER/schema, timeline, swimlane, org chart, Sankey, Gantt, journey, deployment and more, with Mermaid, draw.io and Excalidraw import.

## What it is

Creates clean technical diagrams as HTML, SVG or PNG: architecture, flowchart, sequence, state, database, timeline, org chart, Gantt and more.

In the skill's own words: Create editorial technical diagrams as HTML/SVG/PNG: architecture, flowchart, sequence, state, ER/schema, timeline, swimlane, org chart, Sankey, Gantt, journey, deployment and more, with Mermaid, draw.io and Excalidraw import.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Technical ideas are easier to follow in a picture, but drawing clean diagrams by hand takes time.

## What it does

- The full skill (instructions, per-diagram-type references, check scripts) lives on GitHub at cathrynlavery/diagram-design
- Pinned to commit 0cf73c3fcc56667ad91a9a04c439ac6ccfabc9d1
- Which was reviewed before install
- This file only fetches it; the real instructions are in the fetched SKILL.md.
- **How the loader works:** on first use it fetches cathrynlavery/diagram-design at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design):** 1 skill file at the pinned commit `0cf73c3`

- **diagram-design:** Create branded architecture, architecture delta, IT current-state, flowchart, sequence, state machine, ER/data model, timeline, swimlane, quadrant, radar/spider, polar…

## How Claude uses it safely

**Use it**

- Read `SKILL.md` in that folder in full and follow it as this skill's instructions. In it:
- Run its Python scripts with `python3`.

## How it works

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Use points

- Draw a system diagram
- A process flow
- A timeline
- Import a Mermaid or draw.io diagram

## Help points

- Creates diagrams as HTML, SVG or PNG.
- Covers architecture, flowchart, sequence, state, schema, timeline, swimlane, org chart, Sankey, Gantt and more.
- Imports Mermaid, draw.io and Excalidraw.
- Uses an editorial visual style.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- Clear pictures that explain complex systems.
- Clear diagrams quickly.
- A consistent look.
- Files you can put in documents.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Engineering, operations, education, consulting

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “Draw the architecture of my app as a diagram.”
- “Draw the architecture of my app.”
- “Make a sequence diagram of this login flow.”
- “Convert this Mermaid diagram to a clean SVG.”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).
- Tools it may use: Python.

## Rules and limits

- The full skill (instructions, per-diagram-type references, check scripts) lives on GitHub at cathrynlavery/diagram-design, pinned to commit 0cf73c3fcc56667ad91a9a04c439ac6ccfabc9d1, which was reviewed before...
- Fetch the pinned commit only; never switch to a newer upstream version unless the user asks. If the fetch fails, say so and stop instead of improvising the skill from memory.
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/bvt-branding-and-docs.svg" width="20" alt=""> [**Branding &amp; Documentation Conventions**](../../../bvt-chain-ops/skills/bvt-branding-and-docs) (`bvt-branding-and-docs`): Applies naming, attribution and documentation conventions to any external deliverable of a crypto project.
- <img src="../../../../docs/icons/impeccable.svg" width="20" alt=""> [**Impeccable**](../../../bvt-skill-loaders/skills/impeccable) (`impeccable`): Design, critique, audit, polish or improve a frontend interface (sites, dashboards, app UI, forms, iOS/Android screens): hierarchy, layout, type…
- <img src="../../../../docs/icons/bvtex-exchange-architecture.svg" width="20" alt=""> [**Crypto Exchange Architecture**](../../../bvt-crypto-architecture/skills/bvtex-exchange-architecture) (`bvtex-exchange-architecture`): Designs a centralized crypto exchange.

## Tips and common mistakes

- Say who the diagram is for so the detail fits.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Can I edit the result?** Yes, SVG and HTML are editable.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design), at the reviewed commit `0cf73c3fcc`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`diagram-design.zip`](../../../../dist/diagram-design.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
