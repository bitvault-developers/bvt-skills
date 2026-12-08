<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/last30days.svg" width="96" align="right" alt="Last 30 Days symbol">

# Last 30 Days

`last30days` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> Research what people are saying about any topic in the last 30 days across Reddit, X, YouTube, TikTok, Hacker News, Polymarket, GitHub and the web, then summarize it.

## What it is

Researches what people said about any topic in the last 30 days across Reddit, X, YouTube, TikTok, Hacker News, Polymarket, GitHub and the web, then summarises it.

In the skill's own words: Research what people are saying about any topic in the last 30 days across Reddit, X, YouTube, TikTok, Hacker News, Polymarket, GitHub and the web, then summarize it. Use for last30days or recent-trends requests.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

What people are saying this month about a topic is spread over many sites, and search engines favour older pages.

## What it does

- The full skill (instructions, references, Python research engine) lives on GitHub at mvanhorn/last30days-skill
- Pinned to commit 6894d44e088c449ecdd7246a18763fddba1ff805
- Which was reviewed before install
- This file only fetches it; the real instructions are in the fetched SKILL.md.
- **How the loader works:** on first use it fetches mvanhorn/last30days-skill at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[mvanhorn/last30days-skill](https://github.com/mvanhorn/last30days-skill):** 1 skill file at the pinned commit `6894d44`

- **last30days:** Research what people actually say about any topic in the last 30 days. Pulls posts and engagement from Reddit, X, YouTube, TikTok, Hacker News, Polymarket, GitHub, and…

## How Claude uses it safely

**Use it**

- Read `SKILL.md` in that folder in full and follow it as this skill's instructions. In it:
- It needs Python 3.12 or newer; resolve it the way its runtime reference says.
- Reddit, Hacker News, Polymarket, GitHub and web sources work without keys. Set up paid keys (ScrapeCreators, xAI and others) only when the user asks, and tell them first that those calls can cost money.

## How it works

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Use points

- Trend check before a launch
- What people think of a product
- Fresh ideas for content
- When to use it, from the skill: Use for last30days or recent-trends requests.

## Help points

- Researches the last 30 days.
- Covers Reddit, X, YouTube, TikTok, Hacker News, Polymarket, GitHub and the web.
- Summarises what it finds.
- Shows where each point came from.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- A current picture of opinion instead of old search results.
- A current picture of a topic.
- Many sources in one summary.
- Good input for content and product choices.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Marketing, product, investing research, journalism

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “last30days: what are people saying about crypto wallets?”
- “What are people saying about this product in the last 30 days?”
- “Recent trends in AI video tools.”
- “Summarise this month's discussion of my competitor.”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).
- Tools it may use: Python.

## Rules and limits

- The full skill (instructions, references, Python research engine) lives on GitHub at mvanhorn/last30days-skill, pinned to commit 6894d44e088c449ecdd7246a18763fddba1ff805, which was reviewed before install.
- Reddit, Hacker News, Polymarket, GitHub and web sources work without keys. Set up paid keys (ScrapeCreators, xAI and others) only when the user asks, and tell them first that those calls can cost money.
- Fetch the pinned commit only; never switch to a newer upstream version unless the user asks. If the fetch fails, say so and stop instead of improvising the skill from memory.
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/agent-reach.svg" width="20" alt=""> [**Agent Reach**](../../../bvt-skill-loaders/skills/agent-reach) (`agent-reach`): Agent Reach (Panniantong/Agent-Reach): read-only access to Reddit, X, YouTube subtitles, GitHub, LinkedIn jobs and more via one CLI on the user's…
- <img src="../../../../docs/icons/bvt-link-lens.svg" width="20" alt=""> [**BVT Link Lens**](../../../bvt-link-lens) (`bvt-link-lens`): Paste a link to any post, video, image or web page, or attach any file (PDF, Office, zip, voice note, film), and get a full PDF study: what it shows…
- <img src="../../../../docs/icons/firecrawl.svg" width="20" alt=""> [**Firecrawl**](../../../bvt-skill-loaders/skills/firecrawl) (`firecrawl`): Firecrawl's official 37 skills: scrape, search, crawl, map, monitor, research and workflows (SEO audit, competitor intel, lead gen, site clone).

## Tips and common mistakes

- Name the topic narrowly for sharper results.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is it real-time?** It reflects what the sources return at the time you run it.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [mvanhorn/last30days-skill](https://github.com/mvanhorn/last30days-skill), at the reviewed commit `6894d44e08`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`last30days.zip`](../../../../dist/last30days.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
