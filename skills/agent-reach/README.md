<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/agent-reach.svg" width="96" align="right" alt="Agent Reach symbol">

# Agent Reach

`agent-reach` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> Agent Reach (Panniantong/Agent-Reach): read-only access to Reddit, X, YouTube subtitles, GitHub, LinkedIn jobs and more via one CLI on the user's computer.

## What it is

One command-line tool on your computer that gives read-only access to Reddit, X, YouTube subtitles, GitHub, LinkedIn jobs and more.

In the skill's own words: Agent Reach (Panniantong/Agent-Reach): read-only access to Reddit, X, YouTube subtitles, GitHub, LinkedIn jobs and more via one CLI on the user's computer. Use when built-in search/fetch can't get the content, or to install or manage Agent Reach.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Claude's built-in search cannot read some sites well: Reddit threads, X posts, video subtitles, job listings. Research stops at the door.

## What it does

- one read-only CLI, agent-reach, that searches and reads platforms (Reddit, X, YouTube subtitles, GitHub, V2EX, Bilibili, LinkedIn jobs and more) and prints JSON.
- Read-only access to Reddit
- YouTube subtitles
- GitHub
- LinkedIn jobs
- More via one CLI on the user's computer
- **How the loader works:** on first use it fetches Panniantong/Agent-Reach at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[Panniantong/Agent-Reach](https://github.com/Panniantong/Agent-Reach):** 1 skill file at the pinned commit `c70ae6d`

- **agent-reach:** 只读读取各平台内容：搜索、读帖、看评论、取字幕、查行情和职位。 Use when 用户提到或贴出链接：小红书/xiaohongshu、B站/bilibili、Twitter/X、Reddit、 YouTube（字幕、转录）、GitHub、V2EX、雪球/股票行情、LinkedIn/Boss直聘 职位、…

## How Claude uses it safely

**Use it**

- Read `SKILL_en.md` in that folder in full and follow it (the `references/` files are in Chinese; read them when it points there). Its `{{CHANNEL_TABLE}}` placeholder is filled in by the installed CLI: run `agent-reach channels` for the real list.

**Rules in your environment**

- The CLI needs the open internet (YouTube, Reddit, X and others), which a sandbox's network allowlist blocks. Run it on the user's computer through a shell on that computer when you have one; otherwise say there is no shell on the user's computer.
- Install only from the pinned commit, and ask before installing anything (uv, Node, OpenCLI, a browser) on the user's computer: `uv tool install "git+https://github.com/Panniantong/Agent-Reach@c70ae6da5d39bc90e09ad2ae0575ccc89f31e284"` then `agent-reach setup`. Never `pip install agent-reach` (the PyPI package with that name is a different project) and never the `releases/latest` download.
- Logins: only when the user asks for a login channel. Recommend a secondary account, since platforms can restrict or ban accounts for automated access, and automated reading of X, LinkedIn and Reddit goes against their terms. Never copy a browser login (`--import-existing`) or open a login window without the user's go-ahead. Never ask for passwords or print cookies.
- Read-only: never post, comment, like or message.
- The project says any "Agent Reach" token, wallet connection or fee is a scam. Never connect a wallet or pay anything for it.

## How it works

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Use points

- Read a thread built-in search cannot open
- Get YouTube subtitles
- Check job posts
- When to use it, from the skill: Use when built-in search/fetch can't get the content, or to install or manage Agent Reach.

## Help points

- Reads Reddit, X, YouTube subtitles, GitHub, LinkedIn jobs and more through one command-line tool.
- Works read-only.
- Runs on your computer with your own access.
- Covers installing and managing the tool.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- Reaches content normal web search cannot.
- Wider research sources.
- No per-call API fees for supported sources.
- One tool instead of many.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Research, marketing, recruiting

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “Use Agent Reach to read this Reddit thread.”
- “Get the subtitles of this YouTube video.”
- “Install Agent Reach on my computer.”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).
- Tools it may use: Node, uv.

## Rules and limits

- Use your own WebSearch and WebFetch first. Reach only fills gaps.
- Install only from the pinned commit, and ask before installing anything (uv, Node, OpenCLI, a browser) on the user's computer:
- Never pip install agent-reach (the PyPI package with that name is a different project) and never the releases/latest download.
- Logins: only when the user asks for a login channel. Recommend a secondary account, since platforms can restrict or ban accounts for automated access, and automated reading of X, LinkedIn and Reddit goes...
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/last30days.svg" width="20" alt=""> [**Last 30 Days**](../../../bvt-skill-loaders/skills/last30days) (`last30days`): Research what people are saying about any topic in the last 30 days across Reddit, X, YouTube, TikTok, Hacker News, Polymarket, GitHub and the web…
- <img src="../../../../docs/icons/bvt-link-lens.svg" width="20" alt=""> [**BVT Link Lens**](../../../bvt-link-lens) (`bvt-link-lens`): Paste a link to any post, video, image or web page, or attach any file (PDF, Office, zip, voice note, film), and get a full PDF study: what it shows…
- <img src="../../../../docs/icons/firecrawl.svg" width="20" alt=""> [**Firecrawl**](../../../bvt-skill-loaders/skills/firecrawl) (`firecrawl`): Firecrawl's official 37 skills: scrape, search, crawl, map, monitor, research and workflows (SEO audit, competitor intel, lead gen, site clone).

## Tips and common mistakes

- Use it when normal search or fetch cannot get the content.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Does it post or comment?** No. It is read-only.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [Panniantong/Agent-Reach](https://github.com/Panniantong/Agent-Reach), licence: MIT, at the reviewed commit `c70ae6da5d`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`agent-reach.zip`](../../../../dist/agent-reach.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
