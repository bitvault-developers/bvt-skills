<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/expo.svg" width="96" align="right" alt="Expo symbol">

# Expo

`expo` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> Expo's official skills for Expo and React Native apps: Expo Router, native UI, data fetching, upgrades, EAS Build, EAS Update, app store submission, hosting and workflows.

## What it is

Expo's official skills: Expo Router, native UI, data fetching, upgrades, EAS Build, EAS Update, store submission and workflows.

In the skill's own words: Expo's official skills for Expo and React Native apps: Expo Router, native UI, data fetching, upgrades, EAS Build, EAS Update, app store submission, hosting and workflows. Use for any Expo or EAS work.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Expo and its build services change often, and outdated advice breaks builds.

## What it does

- Expo's official skill collection (23 skills) for Expo apps and Expo Application Services (EAS).
- Expo Router
- Native UI
- Data fetching
- Upgrades
- EAS Build
- EAS Update
- App store submission
- Hosting
- Workflows
- **How the loader works:** on first use it fetches expo/skills at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[expo/skills](https://github.com/expo/skills):** 25 skill files at the pinned commit `a9e5bd3`

- **expo-skill-eval:** Evaluate Expo skills in this repo end-to-end - trigger accuracy, generated code quality, and runtime screenshots on iOS simulator and Android emulator via Expo Go (web…
- **eas-app-stores:** Build and submit iOS and Android apps with EAS to TestFlight, the App Store, or Google Play. Supports Expo and other React Native projects, plus existing native apps.…
- **eas-hosting:** Deploy Expo websites and Expo Router API routes to EAS Hosting - export the web bundle, run eas deploy for production and PR preview URLs, manage environment secrets and…
- **eas-observe:** Use for anything related to EAS Observe - adding `expo-observe` to an Expo project (AppMetricsRoot/ObserveRoot HOC, markInteractive and ObserveInteractiveMarker, the…
- **eas-simulator:** Run and control a user's app on a remote iOS/Android simulator hosted on EAS cloud. Read before running any `eas simulator:*` commands - it has the current syntax for…
- **eas-update:** Configure and use EAS Update for over-the-air JavaScript and asset updates with expo-updates and EAS CLI. Use when setting up OTA updates, running eas update:configure…
- **eas-update-insights:** Check the health of published EAS Update: crash rates, install/launch counts, unique users, payload size, and the split between embedded and OTA users per channel. Use…
- **eas-workflows:** Helps understand and write EAS workflow YAML files for Expo projects. Use this skill when the user asks about CI/CD or workflows in an Expo or EAS context, mentions…
- **expo-animation:** Build animations in React Native and Expo, making the decisions in the order that determines whether they feel right — should it animate, which thread it runs on, which…
- **expo-app-clip:** Add an iOS App Clip target to an Expo app. Use when the user mentions App Clip, AASA, apple-app-site-association, appclips, smart app banner, or wants to ship a…
- **expo-brownfield:** Integrate Expo and React Native into an existing native iOS or Android app. Use for brownfield, embedding a React Native screen in SwiftUI/UIKit or Kotlin, or…
- **expo-data-fetching:** Use when implementing or debugging ANY network request, API call, or data fetching. Covers fetch API, React Query, SWR, error handling, caching, offline support…
- **expo-design-system:** Build and maintain a design system inside an Expo app - a reusable theme of design tokens (color, spacing, typography, radius, shadow, motion), reusable component…
- **expo-dev-client:** Build and distribute Expo development clients locally or via TestFlight for internal testing. For production TestFlight releases and store submission, use the…
- **expo-dom:** Use Expo DOM components to run web code in a webview on native and as-is on web. Migrate web code to native incrementally. For the end-to-end migration of a whole web…
- **expo-examples:** Expo's official example projects - the expo/examples repo of ~70 `with-*` integrations (Stripe, Clerk, Supabase, OpenAI, maps, Reanimated, SQLite, Skia, NativeWind, and…
- **expo-module:** Guide for creating and writing Expo native modules and views using the Expo Modules API (Swift, Kotlin, TypeScript). Covers module definition DSL, native views, shared…
- **expo-native-ui:** Build beautiful, native-feeling Expo screens. Covers Apple HIG styling, semantic colors, native controls, SF Symbols, media, visual effects, gradients, storage, and…
- **expo-overview:** Entry point and router for every Expo or EAS task. Load this skill first — before writing code and before choosing another expo-* / eas-* skill — when the request, PRD…
- **expo-project-structure:** Folder structure for a new Expo app. Use when scaffolding or laying out a new Expo project with Expo Router, or deciding where a file should live in one. For new…
- **expo-router:** Navigation and routing for Expo Router. Covers file-based routes, groups and dynamic routes, folder organization, Link with previews and context menus, native Stack…
- **expo-ui:** Build native UI with the @expo/ui package: real SwiftUI on iOS and Jetpack Compose on Android. Default to @expo/ui for sheets (BottomSheet), pickers, sliders, toggles…
- **expo-upgrade:** Guidelines for upgrading Expo SDK versions and fixing dependency issues
- **expo-web-to-native:** Migrate an existing web React app to a native iOS/Android app with Expo. Use when the user wants to turn a website into a mobile app, port a Next.js/Vite/CRA React…
- **expo-migrate-module:** Migrate an existing Apple/Swift Expo native module from the Expo Modules API 1.0 definition DSL to the 2.0 macro API (sometimes called v2) while preserving its…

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

- Start an Expo app
- Upgrade SDK
- Build in the cloud
- Push an over-the-air update
- When to use it, from the skill: Use for any Expo or EAS work.

## Help points

- Uses Expo's own official skills.
- Covers Expo Router, native UI and data fetching.
- Covers upgrades, EAS Build and EAS Update.
- Covers store submission, hosting and workflows.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- Mobile apps built and shipped the way Expo recommends.
- Advice from the makers of Expo.
- Fewer build failures.
- Smoother upgrades.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Mobile app development

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “Set up EAS Build for my Expo app.”
- “Upgrade my Expo app to the latest SDK.”
- “Set up EAS Build.”
- “Submit my Expo app to the stores.”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).
- Tools it may use: Expo.

## Rules and limits

- Expo's official skill collection (23 skills) for Expo apps and Expo Application Services (EAS). It lives on GitHub at expo/skills, pinned to commit a9e5bd3fa00b4e61f632e43f85da73aee1942582, which was reviewed...
- Fetch the pinned commit only; never switch to a newer upstream version unless the user asks. If the fetch fails, say so and stop instead of improvising a skill from memory.
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/bvt-rn-expo-conventions.svg" width="20" alt=""> [**React Native + Expo Conventions**](../../../bvt-app-playbooks/skills/bvt-rn-expo-conventions) (`bvt-rn-expo-conventions`): Writes React Native and Expo code to strict, crypto-safe conventions covering the New Architecture, Expo Router navigation, EAS Build, Submit and…
- <img src="../../../../docs/icons/react-native-callstack.svg" width="20" alt=""> [**React Native (Callstack)**](../../../bvt-skill-loaders/skills/react-native-callstack) (`react-native-callstack`): Callstack's React Native skills: performance best practices, React Navigation, upgrading React Native, testing, brownfield migration, libraries and…
- <img src="../../../../docs/icons/bvt-apple-builder.svg" width="20" alt=""> [**BVT Apple Builder**](../../../bvt-apple-builder/skills/bvt-apple-builder) (`bvt-apple-builder`): Builds, signs and ships iPhone, iPad and Mac apps with no Mac, using cloud Mac builders.

## Tips and common mistakes

- Tell Claude your SDK version.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is it official?** Yes, it loads Expo's own skill collection.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [expo/skills](https://github.com/expo/skills), at the reviewed commit `a9e5bd3fa0`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`expo.zip`](../../../../dist/expo.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
