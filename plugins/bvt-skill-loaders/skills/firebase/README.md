<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/firebase.svg" width="96" align="right" alt="Firebase symbol">

# Firebase

`firebase` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> Firebase's official skills: Firestore, Auth, security rules (writing and auditing), Remote Config, Analytics, App Hosting, Data Connect, Cloud Functions and Firebase AI Logic.

## What it is

Firebase's official skills: Firestore, Auth, security rules, Remote Config, Analytics, App Hosting, Data Connect, Cloud Functions and Firebase AI Logic.

In the skill's own words: Firebase's official skills: Firestore, Auth, security rules (writing and auditing), Remote Config, Analytics, App Hosting, Data Connect, Cloud Functions and Firebase AI Logic. Use for any Firebase work.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Firebase has many products with their own rules and pitfalls, and security rules are easy to get wrong.

## What it does

- Firebase's official skill collection.
- Firestore
- Auth
- Security rules (writing and auditing)
- Remote Config
- Analytics
- App Hosting
- Data Connect
- Cloud Functions
- Firebase AI Logic
- **How the loader works:** on first use it fetches firebase/agent-skills at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[firebase/agent-skills](https://github.com/firebase/agent-skills):** 14 skill files at the pinned commit `b76be96`

- **extension-to-functions-codebase:** Skill for converting an installed Firebase Extension (or extension source) into a standalone Cloud Functions for Firebase codebase or publishable npm package, including…
- **firebase-ai-logic-basics:** Integrates Firebase AI Logic (formerly Vertex AI for Firebase) into mobile and web apps (Android, iOS, Web, and Flutter) to call Gemini models from client code. Use when…
- **firebase-analytics:** Comprehensive guide for Google Analytics for Firebase (GA4F), including base setup, SDK initialization, screen tracking, and event logging on Android and iOS. Use this…
- **firebase-app-hosting-basics:** Deploys and manages full-stack web applications (Next.js, Angular) with Server-Side Rendering (SSR) using Firebase App Hosting. Use when deploying Next.js/Angular apps…
- **firebase-auth-basics:** Guide for setting up and using Firebase Authentication. Use this skill when the user's app requires user sign-in, user management, or secure data access using auth rules.
- **firebase-basics:** Provides foundational Firebase CLI setup, CLI installation, version checks (`firebase-tools@latest --version`), CLI login (including --no-localhost), project creation…
- **firebase-crashlytics:** Comprehensive guide for Firebase Crashlytics, including provisioning and SDK usage. Use this skill when the user needs help setting up Crashlytics, adding crash…
- **firebase-data-connect:** Builds and deploys Firebase SQL Connect (aka Firebase Data Connect) backends with PostgreSQL securely. Use when designing schemas with tables and relations, writing…
- **firebase-firestore:** Sets up, manages, queries, and configures Cloud Firestore databases (Standard/Enterprise edition), including data modeling, security rules, indexes, and SDK integrations…
- **firebase-hosting-basics:** Deploys and configures classic Firebase Hosting for static websites, single-page apps (SPAs), and microservices. Use when deploying static sites/SPAs, setting up custom…
- **firebase-remote-config-basics:** Manages Firebase Remote Config templates, feature flags, loading strategies, and SDKs (Android, iOS). Use when downloading/deploying remoteconfig JSON templates…
- **firebase-security-rules-auditor:** Audits Firebase (Firestore, Cloud Storage) security rules for vulnerabilities, privilege escalation, role bypasses, create vs update inconsistencies, resource…
- **firestore-rules-creation:** Designs, authors, refactors, and hardens production-grade Cloud Firestore Security Rules (firestore.rules). IMPORTANT: If subagent delegation AND the…
- **xcode-project-setup:** Safely modifies Xcode projects (.pbxproj) to add Swift Packages and link files. Use this skill whenever an iOS project needs dependencies installed (e.g. Firebase…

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

- Add sign-in
- Write or audit security rules
- Set up hosting
- A single Cloud Function
- When to use it, from the skill: Use for any Firebase work.

## Help points

- Uses Firebase's own official skills.
- Covers Firestore, Auth and security rules.
- Covers Remote Config, Analytics and App Hosting.
- Covers Data Connect, Cloud Functions and AI Logic.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- Correct, secure Firebase setups.
- Advice from the makers of Firebase.
- Safer rules.
- Faster setup.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Mobile and web apps, startups

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “Write Firestore rules so users only read their own data.”
- “Set up Firebase Auth in my app.”
- “Write Firestore security rules for user-owned documents.”
- “Deploy with Firebase App Hosting.”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).
- Tools it may use: Firebase.

## Rules and limits

- Firebase's official skill collection. It lives on GitHub at firebase/agent-skills, pinned to commit b76be96aaf5f152a5fb3112dde85c723c45539e7, which was reviewed before install.
- Fetch the pinned commit only; never switch to a newer upstream version unless the user asks. If the fetch fails, say so and stop instead of improvising a skill from memory.
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/bvt-firebase-rules.svg" width="20" alt=""> [**BVT Firebase rules**](../../../bvt-security/skills/bvt-firebase-rules) (`bvt-firebase-rules`): Find and prove holes in Firebase security rules (Firestore, Storage, Realtime Database): a lint for open, signed-in-only and test-mode rules, then…
- <img src="../../../../docs/icons/bvt-app-observability.svg" width="20" alt=""> [**App Observability (privacy-safe)**](../../../bvt-app-playbooks/skills/bvt-app-observability) (`bvt-app-observability`): Adds crash reporting, error tracking and privacy safe analytics to crypto apps without leaking wallet addresses, balances or key material.
- <img src="../../../../docs/icons/posthog.svg" width="20" alt=""> [**PostHog**](../../../bvt-skill-loaders/skills/posthog) (`posthog`): PostHog's official skills (350+): product analytics, funnels, session replays, error tracking, feature flags, experiments, dashboards and adding…

## Tips and common mistakes

- Pair it with the rules check before launch.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is it official?** Yes, it loads Firebase's own skill collection.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [firebase/agent-skills](https://github.com/firebase/agent-skills), at the reviewed commit `b76be96aaf`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`firebase.zip`](../../../../dist/firebase.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
