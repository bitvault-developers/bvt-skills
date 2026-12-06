<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/humanizer.svg" width="96" align="right" alt="Humanizer symbol">

# Humanizer

`humanizer` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> Rewrite AI-sounding text so it reads like a person wrote it, without changing what it says.

## What it is

Rewrites machine-sounding text so it reads like a person wrote it, without changing the meaning.

In the skill's own words: Rewrite AI-sounding text so it reads like a person wrote it, without changing what it says. Use when editing or reviewing prose for AI tells, or when the user says humanize.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Text written by AI often has tell-tale habits that readers notice and distrust.

## What it does

- The full skill lives on GitHub at blader/humanizer, pinned to commit 0ef9fe5bc3572734fd3ae6c448fe00a30cd5dcf0, which was reviewed before install.
- This file only fetches it; the real instructions are in the fetched SKILL.md.
- **How the loader works:** on first use it fetches blader/humanizer at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[blader/humanizer](https://github.com/blader/humanizer):** 1 skill file at the pinned commit `0ef9fe5`

- **humanizer:** Rewrite AI-sounding text so it reads like the writer without changing what it says. Use when editing or reviewing prose for AI tells: not-X-but-Y contrasts, one-line…

## How Claude uses it safely

**Use it**

- Read `SKILL.md` in that folder in full and follow it as this skill's instructions.

## How it works

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Use points

- Fix a stiff blog post
- Clean an email
- Review text for robotic phrases
- When to use it, from the skill: Use when editing or reviewing prose for AI tells, or when the user says humanize.

## Help points

- Rewrites text to read as a person wrote it.
- Keeps the meaning unchanged.
- Lists the AI habits it removes.
- Reviews drafts for those habits.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- Text people trust and enjoy reading. Coding method and big skill libraries (9) Ways of working and very large libraries of specialist playbooks. Where it is used: Software teams, startups, consultants, traders (education)
- More natural writing.
- More reader trust.
- Faster editing.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Marketing, publishing, support, education

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “Humanize this paragraph.”
- “Review my article for AI tells.”
- “Rewrite this email to sound like me.”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).

## Rules and limits

- The full skill lives on GitHub at blader/humanizer, pinned to commit 0ef9fe5bc3572734fd3ae6c448fe00a30cd5dcf0, which was reviewed before install. This file only fetches it;
- Fetch the pinned commit only; never switch to a newer upstream version unless the user asks. If the fetch fails, say so and stop instead of improvising the skill from memory.
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/bvt-string-authoring.svg" width="20" alt=""> [**Source String Authoring**](../../../bvt-i18n-playbooks/skills/bvt-string-authoring) (`bvt-string-authoring`): Writes source strings that survive translation, covering context descriptions, length limits, avoiding concatenation and embedded markup, and the…
- <img src="../../../../docs/icons/bvt-branding-and-docs.svg" width="20" alt=""> [**Branding &amp; Documentation Conventions**](../../../bvt-chain-ops/skills/bvt-branding-and-docs) (`bvt-branding-and-docs`): Applies naming, attribution and documentation conventions to any external deliverable of a crypto project.
- <img src="../../../../docs/icons/last30days.svg" width="20" alt=""> [**Last 30 Days**](../../../bvt-skill-loaders/skills/last30days) (`last30days`): Research what people are saying about any topic in the last 30 days across Reddit, X, YouTube, TikTok, Hacker News, Polymarket, GitHub and the web…

## Tips and common mistakes

- Give a sample of your own writing for tone.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Does it change facts?** No. It changes wording only.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [blader/humanizer](https://github.com/blader/humanizer), at the reviewed commit `0ef9fe5bc3`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`humanizer.zip`](../../../../dist/humanizer.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
