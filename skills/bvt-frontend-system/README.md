<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-frontend-system.svg" width="96" align="right" alt="Frontend System symbol">

# Frontend System

`bvt-frontend-system` · part of [BVT App Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Builds and maintains your single-file React applications.

## What it is

Builds and maintains large single-file React apps and keeps web, mobile and extension versions in step.

In the skill's own words: Builds and maintains your single-file React applications. Use when editing the large single-file JSX builds, keeping the web, mobile and extension variants of an app in sync, adding a screen or component, or applying visual conventions including token colours and embedded transparent logo assets. Encodes what may safely diverge between build targets and what must not.

It is one of 29 skills in the [BVT App Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Large React apps kept in one file are hard to edit safely, and web, mobile and extension versions drift apart.

## What it does

- **Build targets:** Each app ships as parallel single-file builds kept in sync: &lt;App&gt;.jsx — web / PWA; &lt;App&gt;mobile.jsx — mobile
- **Sync discipline:** Must be identical across all three: business logic, validation, and state machines; contract ABIs, addresses, chain params
- **Working in a very large single file:** Locate by a unique anchor string, not a line number.
- **Visual conventions:** Each token keeps one fixed identity colour across all builds.
- **Checklist before shipping a change:** [ ] applied to all three builds

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Build targets**

- Each app ships as parallel **single-file** builds kept in sync:
- `.jsx` — web / PWA
- `_mobile.jsx` — mobile
- `_extension.jsx` — MV3 Chrome/Edge

**Sync discipline**

- **Must be identical across all three:**
- business logic, validation, and state machines
- contract ABIs, addresses, chain params
- copy for anything security-relevant (seed warnings, confirmations)
- number formatting and rounding
- **May diverge, and only these:**
- storage layer (IndexedDB / native secure storage / `chrome.storage`)
- crypto entry points where the platform differs
- …and 4 more points in this part of `SKILL.md`.

**Working in a very large single file**

- Locate by a unique anchor string, not a line number.
- Make one surgical replacement at a time; re-read before the next edit.
- Keep a section index comment block at the top of the file and update it when adding a screen.
- Every new screen needs: its state declaration, its route/case entry, and its render branch. **A missing state declaration is the classic "screen won't open" bug** — check that first.

**Visual conventions**

- Each token keeps one fixed identity colour across all builds.
- Coin logos must be **transparent, background-removed**. Sources arrive as JPEG on white, so background removal runs every time — never ship the white box.
- Embed logo assets in-file (data URIs) so a single file stays self-contained.

**Checklist before shipping a change**

- [ ] applied to all three builds
- [ ] state declared for every new screen
- [ ] no target-specific API leaked into shared logic
- [ ] logos transparent
- [ ] tested at mobile width

</details>

## How it works

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Use points

- Edit a big JSX file safely
- Add a screen
- Keep three variants the same
- When to use it, from the skill: Use when editing the large single-file JSX builds, keeping the web, mobile and extension variants of an app in sync, adding a screen or component, or applying visual conventions including token colours and embedded transparent logo assets.

## Help points

- Sets rules for editing very large single-file apps.
- Keeps versions in step.
- Validates a file before delivery.
- Lists common build pitfalls.
- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- Fast changes to existing apps with fewer breakages.
- Safe edits to big files.
- Consistent versions.
- Fewer broken builds.
- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

App studios, fintech, crypto wallets and exchanges, SaaS

Typical users: Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Say to Claude

- “Add a settings screen to this single-file app.”
- “Edit this large single-file React app safely.”
- “Keep my web and extension versions in sync.”
- “Validate this JSX file before I ship.”

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- manifest / service worker (extension only)
- Coin logos must be transparent, background-removed. Sources arrive as JPEG on white, so background removal runs every time — never ship the white box.
- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-singlefile-migration.svg" width="20" alt=""> [**Single-File → Shared-Core Migration**](../../../bvt-app-playbooks/skills/bvt-singlefile-migration) (`bvt-singlefile-migration`): Migrates hand-synced single-file React builds (web, mobile, extension) into a shared TypeScript core with thin platform shells.
- <img src="../../../../docs/icons/bvt-app-design-system.svg" width="20" alt=""> [**App Design System**](../../../bvt-app-playbooks/skills/bvt-app-design-system) (`bvt-app-design-system`): Applies your design system across the mobile, desktop, web and extension app shells, covering design tokens, token colour conventions, component…
- <img src="../../../../docs/icons/vercel-react.svg" width="20" alt=""> [**Vercel React**](../../../bvt-skill-loaders/skills/vercel-react) (`vercel-react`): Vercel's official skills: React and Next.js performance best practices, component composition patterns, view transitions, web design and writing…

## Tips and common mistakes

- Change one section at a time and validate after each change.
- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Should I split the file?** See the single-file migration playbook when it is time.
- **Only for crypto apps?** No. Many playbooks fit any app; the examples come from wallets and exchanges.
- **Which frameworks?** Mainly React Native with Expo, Tauri for desktop, React for web, and Chrome extensions.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../../../LICENSE). Any outside tool it uses keeps its own licence.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-app-playbooks@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`bvt-frontend-system.zip`](../../../../dist/bvt-frontend-system.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
