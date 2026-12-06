<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/react-native-callstack.svg" width="96" align="right" alt="React Native (Callstack) symbol">

# React Native (Callstack)

`react-native-callstack` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> Callstack's React Native skills: performance best practices, React Navigation, upgrading React Native, testing, brownfield migration, libraries and GitHub Actions.

## What it is

Callstack's React Native skills: performance, React Navigation, upgrading, testing, moving an old native app, libraries and GitHub Actions.

In the skill's own words: Callstack's React Native skills: performance best practices, React Navigation, upgrading React Native, testing, brownfield migration, libraries and GitHub Actions. Use for React Native performance, navigation, upgrades or testing.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

React Native apps slow down and upgrades fail without specialist knowledge.

## What it does

- Callstack's collection (9 skills) of React Native engineering skills.
- Performance best practices
- React Navigation
- Upgrading React Native
- Testing
- Brownfield migration
- Libraries
- GitHub Actions
- **How the loader works:** on first use it fetches callstackincubator/agent-skills at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[callstackincubator/agent-skills](https://github.com/callstackincubator/agent-skills):** 13 skill files at the pinned commit `59e9d17`

- **validate-skills:** Validates skills in this repo against agentskills.io spec and Claude Code best practices. Use via /validate-skills command.
- **agent-device:** Automates interactions for Apple-platform apps (iOS, tvOS, macOS) and Android devices. Use when navigating apps, taking snapshots/screenshots, tapping, typing…
- **dogfood:** Systematically explore and test a mobile app on iOS/Android with agent-device to find bugs, UX issues, and other problems. Use when asked to "dogfood", "QA"…
- **react-native-testing:** Write tests using React Native Testing Library (RNTL) v13 and v14 (`@testing-library/react-native`). Use when writing, reviewing, or fixing React Native component tests.…
- **assess-react-native-migration:** Assesses whether and how an existing mobile product should migrate to React Native. Use when auditing one or more product repositories for migration readiness, including…
- **create-react-native-library:** Scaffolds React Native libraries with create-react-native-library for standalone libraries or local native modules and views. Use when creating or working on React…
- **github-actions:** GitHub Actions workflow patterns for React Native iOS simulator and Android emulator cloud builds with downloadable artifacts. Use when setting up CI build pipelines or…
- **react-native-best-practices:** Provides React Native performance optimization guidelines for FPS, TTI, bundle size, memory leaks, re-renders, and animations. Applies to tasks involving Hermes…
- **react-native-brownfield-migration:** Implements an accepted incremental brownfield migration from native iOS or Android to React Native or Expo using @callstack/react-native-brownfield. Use after the…
- **react-native-tv-best-practices:** Reviews React Native TV apps for focus/D-pad navigation, 10-foot UI layout, TV playback/DRM integration, low-memory TV performance, and TV accessibility. Use when…
- **react-navigation:** Provides React Navigation UI patterns for stacks, tabs, drawers etc. Use when building navigation UIs with React Navigation, configuring headers, bottom sheets or…
- **upgrading-react-native:** Upgrades React Native apps to newer versions by applying rn-diff-purge template diffs, updating package.json dependencies, migrating native iOS and Android…
- **writing-user-docs:** House style for user-facing documentation — voice, scope, structure, and what to leave out. Use this skill whenever writing, editing, or reviewing anything a user reads…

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

- Fix a slow list
- Upgrade React Native
- Add tests
- Set up navigation
- When to use it, from the skill: Use for React Native performance, navigation, upgrades or testing.

## Help points

- Uses Callstack's skills.
- Covers performance best practice.
- Covers React Navigation and upgrades.
- Covers testing, brownfield migration and GitHub Actions.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- Smoother apps and safer upgrades.
- Faster apps.
- Safer upgrades.
- Expert patterns.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Mobile app development

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “Why is this React Native screen slow?”
- “Find performance problems in my React Native app.”
- “Upgrade React Native safely.”
- “Set up testing for my app.”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).

## Rules and limits

- Callstack's collection (9 skills) of React Native engineering skills. It lives on GitHub at callstackincubator/agent-skills, pinned to commit 59e9d17446a248b21d86f078fcd0bd2d36db1ca4, which was reviewed before...
- Fetch the pinned commit only; never switch to a newer upstream version unless the user asks. If the fetch fails, say so and stop instead of improvising a skill from memory.
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/bvt-mobile-perf.svg" width="20" alt=""> [**Mobile Performance**](../../../bvt-app-playbooks/skills/bvt-mobile-perf) (`bvt-mobile-perf`): Optimizes crypto mobile app performance including virtualizing large token lists, coin logo image pipelines, startup time, JavaScript bundle size and…
- <img src="../../../../docs/icons/expo.svg" width="20" alt=""> [**Expo**](../../../bvt-skill-loaders/skills/expo) (`expo`): Expo's official skills for Expo and React Native apps: Expo Router, native UI, data fetching, upgrades, EAS Build, EAS Update, app store submission…
- <img src="../../../../docs/icons/bvt-rn-native-modules.svg" width="20" alt=""> [**Native Modules**](../../../bvt-app-playbooks/skills/bvt-rn-native-modules) (`bvt-rn-native-modules`): Designs and writes native modules for React Native apps when JavaScript cannot do the job, using Expo Modules API or TurboModules with JSI.

## Tips and common mistakes

- Measure before and after each change.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Who is Callstack?** A company known for React Native work; the loader uses its public skills.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [callstackincubator/agent-skills](https://github.com/callstackincubator/agent-skills), at the reviewed commit `59e9d17446`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`react-native-callstack.zip`](../../../../dist/react-native-callstack.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
