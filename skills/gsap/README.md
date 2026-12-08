<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/gsap.svg" width="96" align="right" alt="GSAP symbol">

# GSAP

`gsap` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> GreenSock's official GSAP skills: core tweens, timelines, ScrollTrigger scroll animations, plugins, React and framework use, and performance.

## What it is

GreenSock's official animation skills: tweens, timelines, scroll effects, plugins, React use and performance.

In the skill's own words: GreenSock's official GSAP skills: core tweens, timelines, ScrollTrigger scroll animations, plugins, React and framework use, and performance. Use for premium web and app animation, scroll effects and motion design in code.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Polished web animation needs exact timing and scroll handling, which is fiddly to write by hand.

## What it does

- GreenSock's official skill collection (8 skills: core, timeline, ScrollTrigger, plugins, utils, React, frameworks, performance).
- Core tweens
- Timelines
- ScrollTrigger scroll animations
- Plugins
- React and framework use
- Performance
- **How the loader works:** on first use it fetches greensock/gsap-skills at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[greensock/gsap-skills](https://github.com/greensock/gsap-skills):** 8 skill files at the pinned commit `aed9cfd`

- **gsap-core:** Official GSAP skill for the core API — gsap.to(), from(), fromTo(), easing, duration, stagger, defaults, gsap.matchMedia() (responsive, prefers-reduced-motion). Use when…
- **gsap-frameworks:** Official GSAP skill for Vue, Svelte, and other non-React frameworks — lifecycle, scoping selectors, cleanup on unmount. Use when the user wants animation in Vue, Nuxt…
- **gsap-performance:** Official GSAP skill for performance — prefer transforms, avoid layout thrashing, will-change, batching. Use when optimizing GSAP animations, reducing jank, or when the…
- **gsap-plugins:** Official GSAP skill for GSAP plugins — registration, ScrollToPlugin, ScrollSmoother, Flip, Draggable, Inertia, Observer, SplitText, ScrambleText, SVG and physics…
- **gsap-react:** Official GSAP skill for React — useGSAP hook, refs, gsap.context(), cleanup. Use when the user wants animation in React or Next.js, or asks about GSAP with React…
- **gsap-scrolltrigger:** Official GSAP skill for ScrollTrigger — scroll-linked animations, pinning, scrub, triggers. Use when building or recommending scroll-based animation, parallax, pinned…
- **gsap-timeline:** Official GSAP skill for timelines — gsap.timeline(), position parameter, nesting, playback. Use when sequencing animations, choreographing keyframes, or when the user…
- **gsap-utils:** Official GSAP skill for gsap.utils — clamp, mapRange, normalize, interpolate, random, snap, toArray, wrap, pipe. Use when the user asks about gsap.utils, clamp…

## How Claude uses it safely

**Use it**

- If the project has its own design system skill (for example bvt-frontend-system and bvt-app-design-system), it sets the structure and look: animate within it, and where they disagree, follow the design system and say so.
- Keep animation smooth on phones and respect `prefers-reduced-motion`.
- Ask the user before a skill installs tools, uses their accounts, or changes anything outside the working folder.

## How it works

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Use points

- Scroll animations on a site
- Smooth hero section
- Animate a logo
- Fix a slow animation
- When to use it, from the skill: Use for premium web and app animation, scroll effects and motion design in code.

## Help points

- Uses GreenSock's own official skills.
- Covers tweens and timelines.
- Covers ScrollTrigger and plugins.
- Covers React use and performance.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- Premium motion on websites without trial and error.
- Smooth, professional motion.
- Correct use of the library.
- Good performance.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Web design, agencies, product sites

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “Add a scroll animation to this section with GSAP.”
- “Animate this hero section with GSAP.”
- “Add a scroll-triggered reveal.”
- “Why is my GSAP animation janky?”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).

## Rules and limits

- Fetch the pinned commit only; never switch to a newer upstream version unless the user asks. If the fetch fails, say so and stop instead of improvising a skill from memory.
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/reanimate.svg" width="20" alt=""> [**Reanimate**](../../../bvt-skill-loaders/skills/reanimate) (`reanimate`): Reanimate (NiazMorshed2007/reanimate): copy an animation from a website, screen recording, mp4, gif or Lottie into your code, then film both and…
- <img src="../../../../docs/icons/impeccable.svg" width="20" alt=""> [**Impeccable**](../../../bvt-skill-loaders/skills/impeccable) (`impeccable`): Design, critique, audit, polish or improve a frontend interface (sites, dashboards, app UI, forms, iOS/Android screens): hierarchy, layout, type…
- <img src="../../../../docs/icons/hyperframes.svg" width="20" alt=""> [**HyperFrames**](../../../bvt-skill-loaders/skills/hyperframes) (`hyperframes`): HeyGen's HyperFrames: write HTML, render frame-exact video.

## Tips and common mistakes

- Animate transform and opacity for smoothness.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is it official?** Yes, it loads GreenSock's own skills.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [greensock/gsap-skills](https://github.com/greensock/gsap-skills), at the reviewed commit `aed9cfd327`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`gsap.zip`](../../../../dist/gsap.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
