<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/api-anything.svg" width="96" align="right" alt="API Anything symbol">

# API Anything

`api-anything` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> Get data from a website through its own underlying requests instead of a browser: a shared catalog of ~114 sites (Reddit, YouTube, GitHub, Google Flights, Goodreads, Amazon…) plus learning a missing read in one call.

## What it is

Gets data from a website through its own background requests instead of a browser, with a shared catalogue of about 114 sites.

In the skill's own words: Get data from a website through its own underlying requests instead of a browser: a shared catalog of ~114 sites (Reddit, YouTube, GitHub, Google Flights, Goodreads, Amazon…) plus learning a missing read in one call. Use to pull data from a site or turn one into a callable API.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Much useful data sits on websites with no public API, and driving a browser to get it is slow and breaks often.

## What it does

- goodnight000/api-anything, a skill that reads data from a website through the site's own requests.
- **How the loader works:** on first use it fetches goodnight000/api-anything at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[goodnight000/api-anything](https://github.com/goodnight000/api-anything):** 1 skill file at the pinned commit `9641e54`

- **api-anything:** Get data from a website through its own requests instead of a browser or web search, from a shared catalog or by learning a missing operation in one call. Use when the…

## How Claude uses it safely

**Use it**

- Read `SKILL.md` in that folder in full and follow it as this skill's instructions. In it:
- It runs through the `api-anything` npm package. Pin the version: run `npx -y api-anything@0.4.0` in place of a bare `npx -y api-anything`, so the reviewed version is used.
- Prefer the bundled read catalog. It does no CAPTCHA solving, keeps secrets on the machine, and ships no write operations; keep those defaults.
- Only pull data from sites the user is allowed to, follow each site's terms (the skill says you are responsible for use), and don't sign in to or scrape anyone's private data.

## How it works

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Use points

- Pull posts, prices or listings as data
- Turn a site into a callable API
- When to use it, from the skill: Use to pull data from a site or turn one into a callable API.

## Help points

- Uses a site's own underlying requests instead of a browser.
- Includes a shared catalogue of ready reads for many well-known sites.
- Learns a missing read in one call.
- Turns a site into something Claude can call.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- Faster and cleaner than clicking through pages.
- Faster than browser automation.
- Reusable reads.
- Cleaner data.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Data analysis, research, product teams

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “Get the top posts from this subreddit as JSON.”
- “Get the top posts from this site as data.”
- “Turn this website's search into a callable API.”
- “Pull the listings from this page without a browser.”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).

## Rules and limits

- Only pull data from sites the user is allowed to, follow each site's terms (the skill says you are responsible for use), and don't sign in to or scrape anyone's private data.
- Fetch the pinned commit only; never switch to a newer upstream version unless the user asks. If the fetch fails, say so and stop instead of improvising the skill from memory.
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/firecrawl.svg" width="20" alt=""> [**Firecrawl**](../../../bvt-skill-loaders/skills/firecrawl) (`firecrawl`): Firecrawl's official 37 skills: scrape, search, crawl, map, monitor, research and workflows (SEO audit, competitor intel, lead gen, site clone).
- <img src="../../../../docs/icons/scrapling.svg" width="20" alt=""> [**Scrapling**](../../../bvt-skill-loaders/skills/scrapling) (`scrapling`): Web scraping with the Scrapling Python library: fetch pages, parse with adaptive selectors, run sessions and spiders for research data.
- <img src="../../../../docs/icons/cli-anything.svg" width="20" alt=""> [**CLI-Anything**](../../../bvt-skill-loaders/skills/cli-anything) (`cli-anything`): CLI-Anything (HKUDS): give it any software's GitHub repo and it builds a command-line tool an AI agent can drive, plus ready-made CLIs for 79 apps…

## Tips and common mistakes

- Check a site's terms before pulling data.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is it scraping?** It reads the same requests the site's own page makes; respect each site's rules.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [goodnight000/api-anything](https://github.com/goodnight000/api-anything), at the reviewed commit `9641e54aed`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`api-anything.zip`](../../../../dist/api-anything.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
