<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/playwright-browser.svg" width="96" align="right" alt="Playwright Browser Automation symbol">

# Playwright Browser Automation

`playwright-browser` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> Browser automation with Playwright: test websites and web apps, fill forms, log in, take screenshots, check responsive layouts and links, and script repeatable browser tasks.

## What it is

Browser automation with Playwright: test websites, fill forms, log in, take screenshots, check layouts and links.

In the skill's own words: Browser automation with Playwright: test websites and web apps, fill forms, log in, take screenshots, check responsive layouts and links, and script repeatable browser tasks. Use when the user wants to test a site or automate a browser.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Checking a site by hand in a browser is slow and easy to skip.

## What it does

- lackeyjb/playwright-skill, a general-purpose Playwright automation skill.
- Test websites and web apps
- Fill forms
- Log in
- Take screenshots
- Check responsive layouts and links
- Script repeatable browser tasks
- **How the loader works:** on first use it fetches lackeyjb/playwright-skill at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[lackeyjb/playwright-skill](https://github.com/lackeyjb/playwright-skill):** 1 skill file at the pinned commit `dd47a6a`

- **playwright-skill:** Complete browser automation with Playwright. Auto-detects dev servers, writes reusable test scripts, and supports screenshots, responsive checks, UX validation, login…

## How Claude uses it safely

**Use it**

- Playwright and Chromium are preinstalled in your environment: if `node -e "require('playwright')"` works, skip its `npm run setup` instead of installing them again.
- Automate only sites the user owns or is allowed to automate, follow the site's terms, and never try to defeat CAPTCHAs or bot checks.
- Ask the user before a skill installs tools (including `curl ... | sh` installers), uses their accounts, deploys, or changes anything outside the working folder.

## How it works

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Use points

- Test a sign-up flow
- Screenshot a page on mobile size
- Check all links
- Repeat a boring browser task
- When to use it, from the skill: Use when the user wants to test a site or automate a browser.
- As part of a bigger job: Web app: vercel-react and impeccable to build, playwright-browser to test, posthog to measure.

## Help points

- Automates a browser with Playwright.
- Tests sites and fills forms.
- Takes screenshots and checks layouts.
- Checks links and scripts repeat tasks.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- Finds broken pages before users do and automates repeat clicks.
- Quick browser checks.
- Repeatable tasks.
- Visual proof.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Web development, QA testing, operations

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “Test my login page and send screenshots.”
- “Test my site's contact form.”
- “Screenshot my homepage on mobile.”
- “Check all links on this page.”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).
- Tools it may use: Chromium, Node, Playwright.

## Rules and limits

- Automate only sites the user owns or is allowed to automate, follow the site's terms, and never try to defeat CAPTCHAs or bot checks.
- Fetch the pinned commit only; never switch to a newer upstream version unless the user asks. If the fetch fails, say so and stop instead of improvising a skill from memory.
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/bvt-eye-and-hands.svg" width="20" alt=""> [**BVT EYE &amp; HANDS**](../../../bvt-eye-and-hands) (`bvt-eye-and-hands`): BVT EYE &amp; HANDS: see and operate a browser.
- <img src="../../../../docs/icons/firecrawl.svg" width="20" alt=""> [**Firecrawl**](../../../bvt-skill-loaders/skills/firecrawl) (`firecrawl`): Firecrawl's official 37 skills: scrape, search, crawl, map, monitor, research and workflows (SEO audit, competitor intel, lead gen, site clone).
- <img src="../../../../docs/icons/impeccable.svg" width="20" alt=""> [**Impeccable**](../../../bvt-skill-loaders/skills/impeccable) (`impeccable`): Design, critique, audit, polish or improve a frontend interface (sites, dashboards, app UI, forms, iOS/Android screens): hierarchy, layout, type…

## Tips and common mistakes

- For deeper testing use BVT EYE &amp; HANDS.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **How does it differ from BVT EYE &amp; HANDS?** It is the simpler upstream skill; EYE &amp; HANDS adds many more checks.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [lackeyjb/playwright-skill](https://github.com/lackeyjb/playwright-skill), at the reviewed commit `dd47a6a023`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`playwright-browser.zip`](../../../../dist/playwright-browser.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
