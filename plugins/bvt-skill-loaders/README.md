<!-- bvt-docs:top:start -->
<p align="center"><img src=".claude-plugin/icon.png" width="112" alt="BVT Skill Loaders symbol"></p>

# BVT Skill Loaders

<p align="center"><code>bvt-skill-loaders</code> · version 1.0.1 · 43 skills · MIT licence · by the BitVault Founding Team</p>
<!-- bvt-docs:top:end -->

43 small skills that load popular open-source skill packs on demand. Each loader fetches one upstream project **at a fixed commit that was reviewed before publishing**, then hands over to that project's own SKILL.md. Nothing is copied from the upstream projects: each one keeps its own licence, and these loaders are unofficial and not affiliated with them.

Why loaders instead of copies: you always get the project's real instructions, the version is pinned (no surprise updates), and the skill list Claude keeps in context stays small.

| Skill | Loads | Pinned | What it does |
|---|---|---|---|
| <img src="../../docs/icons/agent-reach.svg" width="28" alt=""> [`agent-reach`](skills/agent-reach) | [Panniantong/Agent-Reach](https://github.com/Panniantong/Agent-Reach) | `c70ae6d` | Read-only access to Reddit, X, YouTube subtitles, GitHub, LinkedIn jobs and more via one CLI on the user's computer. |
| <img src="../../docs/icons/api-anything.svg" width="28" alt=""> [`api-anything`](skills/api-anything) | [goodnight000/api-anything](https://github.com/goodnight000/api-anything) | `9641e54` | Get data from a website through its own underlying requests instead of a browser: a shared catalog of ~114 sites (Reddit, YouTube, GitHub, Google… |
| <img src="../../docs/icons/automation-recommender.svg" width="28" alt=""> [`automation-recommender`](skills/automation-recommender) | [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official) | `0412be7` | Analyze a codebase and recommend automations: hooks, subagents, skills, plugins and MCP servers. |
| <img src="../../docs/icons/blender.svg" width="28" alt=""> [`blender`](skills/blender) | [EL4CTEO/blender-skills](https://github.com/EL4CTEO/blender-skills) | `389f28a` | Real 3D with Blender, run headless: modeling, PBR materials, lighting, Cycles photoreal renders, animation, geometry nodes, simulations, VFX… |
| <img src="../../docs/icons/cli-anything.svg" width="28" alt=""> [`cli-anything`](skills/cli-anything) | [HKUDS/CLI-Anything](https://github.com/HKUDS/CLI-Anything) | `34f5195` | CLI-Anything (HKUDS): give it any software's GitHub repo and it builds a command-line tool an AI agent can drive, plus ready-made CLIs for 79 apps… |
| <img src="../../docs/icons/composio.svg" width="28" alt=""> [`composio`](skills/composio) | [ComposioHQ/skills](https://github.com/ComposioHQ/skills) | `c4b2700` | Composio's official skill: use 1000+ apps (Gmail, Slack, GitHub, Notion, Sheets…) through Composio, or build agents and apps with its SDK,… |
| <img src="../../docs/icons/day-trader.svg" width="28" alt=""> [`day-trader`](skills/day-trader) | [Jakeschincariol/day-trader-skill](https://github.com/Jakeschincariol/day-trader-skill) | `3d0f4ef` | 11 day-trading skills (stock analysis, scanner, news, risk sizing, entry/exit timing, alerts, congressional-trade tracker, broker order executor). |
| <img src="../../docs/icons/diagram-design.svg" width="28" alt=""> [`diagram-design`](skills/diagram-design) | [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) | `0cf73c3` | Create editorial technical diagrams as HTML/SVG/PNG: architecture, flowchart, sequence, state, ER/schema, timeline, swimlane, org chart, Sankey,… |
| <img src="../../docs/icons/earshot.svg" width="28" alt=""> [`earshot`](skills/earshot) | [Leonxlnx/earshot](https://github.com/Leonxlnx/earshot) | `4ac3d2a` | Add real, licensed sound to code-made videos and animations: cue lists, SFX/foley/ambience, music edited to picture, a deterministic mixer,… |
| <img src="../../docs/icons/ecc.svg" width="28" alt=""> [`ecc`](skills/ecc) | [affaan-m/ECC](https://github.com/affaan-m/ECC) | `4adeee6` | 328 skills and 72 specialist agent playbooks for coding, security, testing, research, content and ops. |
| <img src="../../docs/icons/expo.svg" width="28" alt=""> [`expo`](skills/expo) | [expo/skills](https://github.com/expo/skills) | `a9e5bd3` | Expo's official skills for Expo and React Native apps: Expo Router, native UI, data fetching, upgrades, EAS Build, EAS Update, app store… |
| <img src="../../docs/icons/firebase.svg" width="28" alt=""> [`firebase`](skills/firebase) | [firebase/agent-skills](https://github.com/firebase/agent-skills) | `b76be96` | Firebase's official skills: Firestore, Auth, security rules (writing and auditing), Remote Config, Analytics, App Hosting, Data Connect, Cloud… |
| <img src="../../docs/icons/firecrawl.svg" width="28" alt=""> [`firecrawl`](skills/firecrawl) | [firecrawl/skills](https://github.com/firecrawl/skills) | `1d4b072` | Firecrawl's official 37 skills: scrape, search, crawl, map, monitor, research and workflows (SEO audit, competitor intel, lead gen, site clone). |
| <img src="../../docs/icons/gamedev.svg" width="28" alt=""> [`gamedev`](skills/gamedev) | [gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) | `c6ca6c4` | Godot, Unity, Unreal, Roblox, three.js, Phaser and more. |
| <img src="../../docs/icons/gsap.svg" width="28" alt=""> [`gsap`](skills/gsap) | [greensock/gsap-skills](https://github.com/greensock/gsap-skills) | `aed9cfd` | GreenSock's official GSAP skills: core tweens, timelines, ScrollTrigger scroll animations, plugins, React and framework use, and performance. |
| <img src="../../docs/icons/gstack.svg" width="28" alt=""> [`gstack`](skills/gstack) | [garrytan/gstack](https://github.com/garrytan/gstack) | `306ff23` | Garry Tan's 70+ skills for planning, CEO/eng/design plan reviews, code review, QA, shipping, retros, docs and design. |
| <img src="../../docs/icons/hallmark.svg" width="28" alt=""> [`hallmark`](skills/hallmark) | [Nutlope/hallmark](https://github.com/Nutlope/hallmark) | `4f6a46c` | Design skill for new websites and pages that look designed, not AI-generated. |
| <img src="../../docs/icons/humanizer.svg" width="28" alt=""> [`humanizer`](skills/humanizer) | [blader/humanizer](https://github.com/blader/humanizer) | `0ef9fe5` | Rewrite AI-sounding text so it reads like a person wrote it, without changing what it says. |
| <img src="../../docs/icons/hyperframes.svg" width="28" alt=""> [`hyperframes`](skills/hyperframes) | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | `be67089` | HeyGen's HyperFrames: write HTML, render frame-exact video. |
| <img src="../../docs/icons/impeccable.svg" width="28" alt=""> [`impeccable`](skills/impeccable) | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | `e89e3ad` | Design, critique, audit, polish or improve a frontend interface (sites, dashboards, app UI, forms, iOS/Android screens): hierarchy, layout, type,… |
| <img src="../../docs/icons/langchain.svg" width="28" alt=""> [`langchain`](skills/langchain) | [langchain-ai/langchain-skills](https://github.com/langchain-ai/langchain-skills) | `126c384` | LangChain's official skills for building AI agents: LangChain and LangGraph fundamentals, RAG, middleware, persistence and memory, Deep Agents,… |
| <img src="../../docs/icons/last30days.svg" width="28" alt=""> [`last30days`](skills/last30days) | [mvanhorn/last30days-skill](https://github.com/mvanhorn/last30days-skill) | `6894d44` | Research what people are saying about any topic in the last 30 days across Reddit, X, YouTube, TikTok, Hacker News, Polymarket, GitHub and the… |
| <img src="../../docs/icons/openverse-sounds.svg" width="28" alt=""> [`openverse-sounds`](skills/openverse-sounds) | [Openverse API](https://api.openverse.org) (WordPress/openverse) | — | Search Openverse (WordPress/openverse) for free Creative Commons sound effects and music, with license and credit for each. |
| <img src="../../docs/icons/openzeppelin.svg" width="28" alt=""> [`openzeppelin`](skills/openzeppelin) | [OpenZeppelin/openzeppelin-skills](https://github.com/OpenZeppelin/openzeppelin-skills) | `584262a` | OpenZeppelin's official skills for secure smart contracts: set up Solidity projects with OpenZeppelin Contracts, write secure contracts, and plan… |
| <img src="../../docs/icons/opuscar.svg" width="28" alt=""> [`opuscar`](skills/opuscar) | [lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) | `439b98a` | Lemo-Opuscar (the OPUSCAR 98 reel): 99 code-made film styles. |
| <img src="../../docs/icons/playwright-browser.svg" width="28" alt=""> [`playwright-browser`](skills/playwright-browser) | [lackeyjb/playwright-skill](https://github.com/lackeyjb/playwright-skill) | `dd47a6a` | Browser automation with Playwright: test websites and web apps, fill forms, log in, take screenshots, check responsive layouts and links, and… |
| <img src="../../docs/icons/ponytail.svg" width="28" alt=""> [`ponytail`](skills/ponytail) | [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) | `ebd8654` | Lazy senior dev mode, the smallest change that fully solves the task, plus review, audit, debt and gain skills. |
| <img src="../../docs/icons/posthog.svg" width="28" alt=""> [`posthog`](skills/posthog) | [PostHog/skills](https://github.com/PostHog/skills) | `7dcf60c` | PostHog's official skills (350+): product analytics, funnels, session replays, error tracking, feature flags, experiments, dashboards and adding… |
| <img src="../../docs/icons/rea-video.svg" width="28" alt=""> [`rea-video`](skills/rea-video) | [JuneYaooo/rea-video](https://github.com/JuneYaooo/rea-video) | `78160e0` | Reverse-engineer any video shot by shot (filmed, AI, 3D, animation or code), its sound, captions and edit, and plan the remake. |
| <img src="../../docs/icons/react-native-callstack.svg" width="28" alt=""> [`react-native-callstack`](skills/react-native-callstack) | [callstackincubator/agent-skills](https://github.com/callstackincubator/agent-skills) | `59e9d17` | Callstack's React Native skills: performance best practices, React Navigation, upgrading React Native, testing, brownfield migration, libraries… |
| <img src="../../docs/icons/real-sfx.svg" width="28" alt=""> [`real-sfx`](skills/real-sfx) | [Clipwing/skills](https://github.com/Clipwing/skills) | `edbefcb` | Clipwing real-sfx: sound-design motion videos with real recorded sound effects placed on the exact frame, keeping music and voice. |
| <img src="../../docs/icons/reanimate.svg" width="28" alt=""> [`reanimate`](skills/reanimate) | [NiazMorshed2007/reanimate](https://github.com/NiazMorshed2007/reanimate) | `3f7a55a` | Copy an animation from a website, screen recording, mp4, gif or Lottie into your code, then film both and compare until they match. |
| <img src="../../docs/icons/reverse-engineer-anything.svg" width="28" alt=""> [`reverse-engineer-anything`](skills/reverse-engineer-anything) | [morluto/rea](https://github.com/morluto/rea) | `144843c` | Reverse engineer shipped apps and binaries with REA: native, Electron/JavaScript, Android, packaged, firmware and browser targets. |
| <img src="../../docs/icons/scrapling.svg" width="28" alt=""> [`scrapling`](skills/scrapling) | [D4Vinci/Scrapling](https://github.com/D4Vinci/Scrapling) | `95cf901` | Web scraping with the Scrapling Python library: fetch pages, parse with adaptive selectors, run sessions and spiders for research data. |
| <img src="../../docs/icons/skill-library.svg" width="28" alt=""> [`skill-library`](skills/skill-library) | 7 public collections (see SKILL.md) | `9ef0c3c` | On-demand library of about 780 skills (engineering, DevOps, product, executive advisors, finance, stock and crypto trading, web3/DeFi/NFT,… |
| <img src="../../docs/icons/strix.svg" width="28" alt=""> [`strix`](skills/strix) | [usestrix/strix](https://github.com/usestrix/strix) | `a1ccf77` | Find, prove and fix security holes in web apps, APIs and code you own. |
| <img src="../../docs/icons/task-observer.svg" width="28" alt=""> [`task-observer`](skills/task-observer) | [rebelytics/one-skill-to-rule-them-all](https://github.com/rebelytics/one-skill-to-rule-them-all) | `046b8f2` | Notes user corrections, judgement calls and repeated workflows during multi-step work, then turns them into skill improvements or new-skill ideas. |
| <img src="../../docs/icons/threejs.svg" width="28" alt=""> [`threejs`](skills/threejs) | [CloudAI-X/threejs-skills](https://github.com/CloudAI-X/threejs-skills) | `0e18186` | Three.js skills: scene fundamentals, React Three Fiber, geometry, materials, textures, lighting, shaders, animation, loaders, interaction,… |
| <img src="../../docs/icons/threejs-graphics.svg" width="28" alt=""> [`threejs-graphics`](skills/threejs-graphics) | [scottstts/Threejs-Awesome-Graphics-Agent-Skills](https://github.com/scottstts/Threejs-Awesome-Graphics-Agent-Skills) | `53eb5a2` | High-end Three.js visuals: bloom, shadows, ambient occlusion, colour grading, water, clouds, atmosphere, procedural materials, terrain,… |
| <img src="../../docs/icons/trailofbits-security.svg" width="28" alt=""> [`trailofbits-security`](skills/trailofbits-security) | [trailofbits/skills](https://github.com/trailofbits/skills) | `e4dd0bb` | Trail of Bits security skills: smart contract and token integration review, audit prep, code maturity, secure workflows, Semgrep/CodeQL, fuzzing,… |
| <img src="../../docs/icons/ui-ux-pro-max.svg" width="28" alt=""> [`ui-ux-pro-max`](skills/ui-ux-pro-max) | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | `3a13158` | UI/UX design intelligence for web, mobile and desktop: styles, palettes, font pairings, UX rules, charts and stack-specific guidance. |
| <img src="../../docs/icons/vercel-react.svg" width="28" alt=""> [`vercel-react`](skills/vercel-react) | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | `1a2c79d` | Vercel's official skills: React and Next.js performance best practices, component composition patterns, view transitions, web design and writing… |
| <img src="../../docs/icons/watch-video.svg" width="28" alt=""> [`watch-video`](skills/watch-video) | [bradautomates/claude-video](https://github.com/bradautomates/claude-video) | `03ceb42` | Let Claude watch a video from a URL or local file: downloads it, extracts frames, pulls the transcript, and answers questions about what's in it. |

`openverse-sounds` is our own skill: it searches the free Openverse audio API for Creative Commons sounds and gives the licence and credit line for each.

## Install

```text
/plugin install bvt-skill-loaders --marketplace bitvault-developers/bvt-skills
```

Or, in your terminal:

```bash
claude plugin install bvt-skill-loaders --marketplace bitvault-developers/bvt-skills
```

For the Claude app, download single skills as zips from the [latest release](https://github.com/bitvault-developers/bvt-skills/releases/latest) or the [`dist`](../../dist) folder and upload them where you add skills in Claude's settings.

## How a loader works

1. It runs a short `git` sparse fetch of the pinned commit into `~/.skill-src/<name>` (once per session).
2. It finds the right upstream skill and tells Claude to read and follow it.
3. It never switches to a newer upstream version unless you ask, and stops if the fetch fails.

Needs `git` and network access to GitHub. Some upstream projects need their own tools or accounts (API keys for Firecrawl, PostHog or Composio, Blender as a Python module, Playwright browsers); the loaders say when and ask before installing anything.

## Important

Each upstream project is its owner's work under its own licence; check it before commercial use. Pinned commits were reviewed when added; review again before you change a pin.

<!-- bvt-docs:more:start -->
## Why it exists

It exists because the best community skills are spread over many repositories, change often, and are not all safe to run blindly. A loader pins one reviewed commit, keeps the project's licence and credit, and adds safety rules on top.

The loaders cover web data, browsers, design, animation, video, sound, 3D, games, mobile, Firebase, analytics, AI agents, security, smart contracts, code quality and large skill libraries.

## Skill pages

Each skill in the table at the top has its own page with its full description: the problem it solves, what it does, use points, help points, benefit points, example requests, tips, and questions and answers. Tap a skill's name to open it.

## Key benefits

- Dozens of expert projects available by name.
- A fixed, reviewed version, not a moving target.
- Small install; content is fetched only when used.
- Original licence and credit kept.
- Safety rules added on top.
- A finder that picks the right sub-skill.
- Stops instead of inventing when a fetch fails.
- Never switches to a newer version unless you ask.

## Typical workflows

1. Video: hyperframes or opuscar to make it, earshot and real-sfx for sound, watch-video to review it.
2. Web app: vercel-react and impeccable to build, playwright-browser to test, posthog to measure.
3. Security: trailofbits-security for review, strix for testing your own app, openzeppelin for contracts.

## How it works, step by step

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Help points

- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the plugin helps with. They are not measured results or promises.

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## Who it is for

Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Tips and common mistakes

- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../LICENSE). Each loader keeps the licence and credit of the project it loads.

---

Part of [BVT Skills](../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../docs/SKILLS.md).
<!-- bvt-docs:more:end -->
