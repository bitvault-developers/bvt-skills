<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/scrapling.svg" width="96" align="right" alt="Scrapling symbol">

# Scrapling

`scrapling` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> Web scraping with the Scrapling Python library: fetch pages, parse with adaptive selectors, run sessions and spiders for research data.

## What it is

Web scraping with the Scrapling Python library: fetch pages, smart selectors, sessions and spiders.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Scrapers break when a site changes its layout.

## What it does

- The full skill (instructions, references, examples) lives on GitHub at D4Vinci/Scrapling
- Pinned to commit 95cf9019ab5a5d6f3e9654b7ef1c6a26e29dc5c0
- Which was reviewed before install
- This file only fetches it; the real instructions are in the fetched SKILL.md.
- **How the loader works:** on first use it fetches D4Vinci/Scrapling at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[D4Vinci/Scrapling](https://github.com/D4Vinci/Scrapling):** 1 skill file at the pinned commit `95cf901`

- **scrapling-official:** Scrape web pages using Scrapling with HTTP requests, stealth browsers, JavaScript rendering, browser actions, API response capture, concurrent spiders, and adaptive…

## How Claude uses it safely

**Use it**

- Read `SKILL.md` in that folder in full and follow it as this skill's instructions. In it:

## How it works

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Use points

- Write a small scraper
- Collect research data
- Fix a scraper that broke after a site change
- When to use it, from the skill: Use when the user wants to scrape a site or names Scrapling.

## Help points

- Scrapes with the Scrapling Python library.
- Uses selectors that adapt to changes.
- Runs sessions and spiders.
- Collects research data.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- Scrapers that keep working when a page layout changes.
- Scrapers that last longer.
- Less maintenance.
- Flexible data collection.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Data teams, researchers, developers

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “Write a Scrapling script to collect these product names.”
- “Scrape this product list with Scrapling.”
- “Write a spider for this site.”
- “Make my scraper survive layout changes.”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).

## Rules and limits

- The full skill (instructions, references, examples) lives on GitHub at D4Vinci/Scrapling, pinned to commit 95cf9019ab5a5d6f3e9654b7ef1c6a26e29dc5c0, which was reviewed before install.
- Start with the plain fetchers. Use browser or stealth modes only for sites the user is allowed to access, and respect the site's terms and rate limits.
- Fetch the pinned commit only; never switch to a newer upstream version unless the user asks. If the fetch fails, say so and stop instead of improvising the skill from memory.
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/firecrawl.svg" width="20" alt=""> [**Firecrawl**](../../../bvt-skill-loaders/skills/firecrawl) (`firecrawl`): Firecrawl's official 37 skills: scrape, search, crawl, map, monitor, research and workflows (SEO audit, competitor intel, lead gen, site clone).
- <img src="../../../../docs/icons/api-anything.svg" width="20" alt=""> [**API Anything**](../../../bvt-skill-loaders/skills/api-anything) (`api-anything`): Get data from a website through its own underlying requests instead of a browser: a shared catalog of ~114 sites (Reddit, YouTube, GitHub, Google…
- <img src="../../../../docs/icons/agent-reach.svg" width="20" alt=""> [**Agent Reach**](../../../bvt-skill-loaders/skills/agent-reach) (`agent-reach`): Agent Reach (Panniantong/Agent-Reach): read-only access to Reddit, X, YouTube subtitles, GitHub, LinkedIn jobs and more via one CLI on the user's…

## Tips and common mistakes

- Respect robots.txt and each site's terms.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is scraping allowed?** It depends on the site and the law; scrape public pages or sites you may use.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [D4Vinci/Scrapling](https://github.com/D4Vinci/Scrapling), at the reviewed commit `95cf9019ab`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`scrapling.zip`](../../../../dist/scrapling.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
