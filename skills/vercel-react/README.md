<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/vercel-react.svg" width="96" align="right" alt="Vercel React symbol">

# Vercel React

`vercel-react` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> Vercel's official skills: React and Next.js performance best practices, component composition patterns, view transitions, web design and writing guidelines, React Native tips, and Vercel deploys.

## What it is

Vercel's official skills: React and Next.js performance, component patterns, view transitions, web design and writing guidelines, and Vercel deploys.

In the skill's own words: Vercel's official skills: React and Next.js performance best practices, component composition patterns, view transitions, web design and writing guidelines, React Native tips, and Vercel deploys. Use when writing or reviewing React code or UI.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

React and Next.js apps become slow or tangled when common patterns are ignored.

## What it does

- Vercel's official skill collection (9 skills) for React, Next.js and web UI quality.
- React and Next.js performance best practices
- Component composition patterns
- View transitions
- Web design and writing guidelines
- React Native tips
- Vercel deploys
- **How the loader works:** on first use it fetches vercel-labs/agent-skills at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills):** 9 skill files at the pinned commit `1a2c79d`

- **vercel-composition-patterns:** React composition patterns that scale. Use when refactoring components with boolean prop proliferation, building flexible component libraries, or designing reusable…
- **deploy-to-vercel:** Deploy applications and websites to Vercel. Use when the user requests deployment actions like "deploy my app", "deploy and give me the link", "push this live", or…
- **vercel-react-best-practices:** React and Next.js performance optimization guidelines from Vercel Engineering. This skill should be used when writing, reviewing, or refactoring React/Next.js code to…
- **vercel-react-native-skills:** React Native and Expo best practices for building performant mobile apps. Use when building React Native components, optimizing list performance, implementing…
- **vercel-react-view-transitions:** Guide for implementing smooth, native-feeling animations using React's View Transition API (`<ViewTransition>` component, `addTransitionType`, and CSS view transition…
- **vercel-cli-with-tokens:** Deploy and manage projects on Vercel using token-based authentication. Use when working with Vercel CLI using access tokens rather than interactive login — e.g. "deploy…
- **vercel-optimize:** Use for Vercel cost and performance optimization on deployed projects, especially Next.js, SvelteKit, Nuxt, and limited Astro apps. Collect Vercel metrics, usage…
- **web-design-guidelines:** Review UI code for Web Interface Guidelines compliance. Use when asked to "review my UI", "check accessibility", "audit design", "review UX", or "check my site against…
- **writing-guidelines:** Review docs/prose for Writing Guidelines compliance. Use when asked to "review my docs", "check writing style", "audit prose", "review docs voice and tone", or "check…

## How Claude uses it safely

**Use it**

- Ask the user before a skill installs tools (including `curl ... | sh` installers), uses their accounts, deploys, or changes anything outside the working folder.

## How it works

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Use points

- Speed up a Next.js page
- Review React code
- Deploy to Vercel
- When to use it, from the skill: Use when writing or reviewing React code or UI.
- As part of a bigger job: Web app: vercel-react and impeccable to build, playwright-browser to test, posthog to measure.

## Help points

- Uses Vercel's skills.
- Covers React and Next.js performance.
- Covers component composition and view transitions.
- Covers web design and writing guidelines, and deploys.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- Faster websites and cleaner React code.
- Faster pages.
- Cleaner components.
- Patterns from the Next.js makers.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Web development

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “Review this React component for performance.”
- “Review my Next.js page for performance.”
- “Refactor this component with better composition.”
- “Deploy this app to Vercel.”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).

## Rules and limits

- Vercel's official skill collection (9 skills) for React, Next.js and web UI quality. It lives on GitHub at vercel-labs/agent-skills, pinned to commit 1a2c79d4e6c4a2283dc2c614b6538cbe1ed5ca62, which was...
- Fetch the pinned commit only; never switch to a newer upstream version unless the user asks. If the fetch fails, say so and stop instead of improvising a skill from memory.
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/bvt-frontend-system.svg" width="20" alt=""> [**Frontend System**](../../../bvt-app-playbooks/skills/bvt-frontend-system) (`bvt-frontend-system`): Builds and maintains your single-file React applications.
- <img src="../../../../docs/icons/impeccable.svg" width="20" alt=""> [**Impeccable**](../../../bvt-skill-loaders/skills/impeccable) (`impeccable`): Design, critique, audit, polish or improve a frontend interface (sites, dashboards, app UI, forms, iOS/Android screens): hierarchy, layout, type…
- <img src="../../../../docs/icons/posthog.svg" width="20" alt=""> [**PostHog**](../../../bvt-skill-loaders/skills/posthog) (`posthog`): PostHog's official skills (350+): product analytics, funnels, session replays, error tracking, feature flags, experiments, dashboards and adding…

## Tips and common mistakes

- Share the slow page and its measurements.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is it official?** It loads Vercel Labs' public skills.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills), at the reviewed commit `1a2c79d4e6`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`vercel-react.zip`](../../../../dist/vercel-react.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
