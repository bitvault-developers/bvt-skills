<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-app-design-system.svg" width="96" align="right" alt="App Design System symbol">

# App Design System

`bvt-app-design-system` · part of [BVT App Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Applies your design system across the mobile, desktop, web and extension app shells, covering design tokens, token colour conventions, component structure and dark mode.

## What it is

Applies the design system (tokens, colours, components, dark mode) across mobile, desktop, web and extension.

In the skill's own words: Applies your design system across the mobile, desktop, web and extension app shells, covering design tokens, token colour conventions, component structure and dark mode. Use when building or restyling UI components, adding a screen, defining spacing or typography, or keeping visual behaviour consistent between platforms.

It is one of 29 skills in the [BVT App Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

When each screen picks its own colours and spacing, an app looks unfinished and every platform drifts apart.

## What it does

- **Tokens live in one place:** packages/config/tokens.ts — colours, spacing scale, radii, typography, motion durations. Every shell imports from it. No hardcoded hex values, no magic pixel numbers in components.
- **Cross-platform component strategy:** Primitives (Text, Button, Card, Sheet, Field) live in packages/ui, written against React Native primitives and rendered on web via react-native-web.
- **Financial UI rules:** Amounts are never truncated on a confirmation screen. Truncate in lists, never at the point of authorization.
- **Dark mode:** Both themes are first-class. Define semantic tokens (surface, surfaceRaised, textPrimary, textMuted, danger) and map them per theme — never reference a raw palette value in a component.
- **Coin logos:** Transparent, background-removed, served at display size. Source art arrives as JPEG on white, so background removal runs every time — a white box behind a coin logo is a shipped bug.
- **Motion:** Short (150–250ms), Reanimated on the UI thread, and honouring prefers-reduced-motion / the OS reduce-motion setting. No animation on the path between tapping Send and seeing the confirmation.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Tokens live in one place**

- `packages/config/tokens.ts` — colours, spacing scale, radii, typography, motion durations. Every shell imports from it. **No hardcoded hex values, no magic pixel numbers in components.** A colour that appears in a component file is a bug.
- Token colours are fixed identity, not theme: **give each token one colour** (for example main token blue, USD stablecoin silver, INR stablecoin green). They do not change between light and dark mode; only their surrounding surfaces do.

**Cross-platform component strategy**

- Primitives (`Text`, `Button`, `Card`, `Sheet`, `Field`) live in `packages/ui`, written against React Native primitives and rendered on web via **react-native-web**.
- Where a platform genuinely diverges, use `.native.tsx` / `.web.tsx` file extensions rather than runtime `Platform.OS` branching inside a shared component. Branching accumulates; file splits stay readable.
- The extension and desktop shells consume the same primitives — that is what stops the three-way drift returning.

**Financial UI rules**

- **Amounts are never truncated on a confirmation screen.** Truncate in lists, never at the point of authorization.
- Monospace/tabular figures for balances so digits align in a list.
- Address display: first 6 and last 4 with a copy affordance; full address available on tap and in the accessibility label.
- **State is never encoded by colour alone** — send/receive needs a sign or icon as well as red/green, for colour-blind users and for screenshots.
- Destructive and irreversible actions (send, reveal seed, delete wallet) use a distinct, consistent treatment across all four shells.

**Dark mode**

- Both themes are first-class. Define semantic tokens (`surface`, `surfaceRaised`, `textPrimary`, `textMuted`, `danger`) and map them per theme — never reference a raw palette value in a component. Test seed and confirmation screens in both; contrast failures show up in dark mode first.

**Coin logos**

- Transparent, background-removed, served at display size. Source art arrives as JPEG on white, so background removal runs every time — a white box behind a coin logo is a shipped bug. Fallback avatar (ticker initials on a token-derived colour) whenever a logo is missing; a missing image never blocks a row.

**Motion**

- Short (150–250ms), Reanimated on the UI thread, and honouring `prefers-reduced-motion` / the OS reduce-motion setting. No animation on the path between tapping Send and seeing the confirmation.

</details>

## How it works

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Use points

- Build or restyle a screen
- Add a component
- Keep the gold-on-dark look consistent
- When to use it, from the skill: Use when building or restyling UI components, adding a screen, defining spacing or typography, or keeping visual behaviour consistent between platforms.

## Help points

- Defines tokens for colour, type and spacing.
- Builds shared components.
- Supports dark mode.
- Applies the same system to mobile, desktop, web and extension.
- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- Every app looks like one family.
- One look everywhere.
- Faster screen building.
- Easy theme changes.
- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

App studios, fintech, crypto wallets and exchanges, SaaS

Typical users: Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Say to Claude

- “Restyle this screen with the design system.”
- “Set up design tokens for my app.”
- “Apply my theme to this screen.”
- “Make this component work in dark mode.”

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Token colours are fixed identity, not theme: give each token one colour (for example main token blue, USD stablecoin silver, INR stablecoin green). They do not change between light and dark mode;
- Amounts are never truncated on a confirmation screen. Truncate in lists, never at the point of authorization.
- State is never encoded by colour alone — send/receive needs a sign or icon as well as red/green, for colour-blind users and for screenshots.
- Both themes are first-class. Define semantic tokens (surface, surfaceRaised, textPrimary, textMuted, danger) and map them per theme — never reference a raw palette value in a component.
- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/impeccable.svg" width="20" alt=""> [**Impeccable**](../../../bvt-skill-loaders/skills/impeccable) (`impeccable`): Design, critique, audit, polish or improve a frontend interface (sites, dashboards, app UI, forms, iOS/Android screens): hierarchy, layout, type…
- <img src="../../../../docs/icons/ui-ux-pro-max.svg" width="20" alt=""> [**UI UX Pro Max**](../../../bvt-skill-loaders/skills/ui-ux-pro-max) (`ui-ux-pro-max`): UI/UX design intelligence for web, mobile and desktop: styles, palettes, font pairings, UX rules, charts and stack-specific guidance.
- <img src="../../../../docs/icons/bvt-frontend-system.svg" width="20" alt=""> [**Frontend System**](../../../bvt-app-playbooks/skills/bvt-frontend-system) (`bvt-frontend-system`): Builds and maintains your single-file React applications.

## Tips and common mistakes

- Change tokens, not individual screens.
- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Can I use my own brand colours?** Yes. The tokens are yours to set.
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

In the Claude apps (web, desktop, phone): download [`bvt-app-design-system.zip`](../../../../dist/bvt-app-design-system.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
