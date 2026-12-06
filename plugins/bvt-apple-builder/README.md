<!-- bvt-docs:top:start -->
<p align="center"><img src=".claude-plugin/icon.png" width="112" alt="BVT Apple Builder symbol"></p>

# BVT Apple Builder

<p align="center"><code>bvt-apple-builder</code> · version 0.3.0 · 6 skills · MIT licence · by the BitVault Founding Team</p>
<!-- bvt-docs:top:end -->

Build iPhone, iPad and Mac apps from a Windows PC with no Mac.

Claude writes the code and the build files. A Mac in the cloud builds the app. When a build fails, Claude reads the log and gives the fix.

```
You + Claude (Windows)  ->  GitHub / Expo  ->  cloud Mac builds  ->  TestFlight  ->  iPhone / iPad
                                                                 ->  signed .dmg  ->  Mac
```

## What is inside

| Skill | What it does |
|---|---|
| <img src="../../docs/icons/bvt-apple-builder.svg" width="28" alt=""> [`bvt-apple-builder`](skills/bvt-apple-builder) | Main skill. Picks the build route; holds templates, setup steps, error tables, checklists and three checking scripts |
| <img src="../../docs/icons/apple-new.svg" width="28" alt=""> [`apple-new`](skills/apple-new) | Sets up an iPhone, iPad or Mac version of an app with all build files |
| <img src="../../docs/icons/apple-fix.svg" width="28" alt=""> [`apple-fix`](skills/apple-fix) | Reads a failed build log and gives the fix |
| <img src="../../docs/icons/apple-ship.svg" width="28" alt=""> [`apple-ship`](skills/apple-ship) | Release checklist for TestFlight, App Store or a Mac download |
| <img src="../../docs/icons/apple-compliance.svg" width="28" alt=""> [`apple-compliance`](skills/apple-compliance) | Privacy manifest, encryption question, account deletion, crypto rules, review rejections |
| <img src="../../docs/icons/apple-signing.svg" width="28" alt=""> [`apple-signing`](skills/apple-signing) | Certificates, profiles, API keys, renewals, the asc tool |

## Routes covered

| App made with | Built on |
|---|---|
| React Native + Expo | Expo EAS (commands or an EAS Workflow) |
| Tauri v2 (iPhone, iPad, Mac download, Mac App Store) | GitHub Actions Mac runner |
| Flutter | Codemagic, or GitHub Actions |
| React Native without Expo | GitHub Actions + fastlane |
| Native SwiftUI | GitHub Actions + XcodeGen + fastlane |
| Web app | PWA |

## Scripts

They run in Claude's code sandbox on the files Claude writes. They never contact Apple or GitHub.

- `validate.py` finds known mistakes in build files before a build is started.
- `privacy_manifest.py` writes the privacy manifest from simple answers.
- `make_icons.py` makes the 1024 px app icon with no transparency.

## Install

```text
/plugin install bvt-apple-builder --marketplace bitvault-developers/bvt-skills
```

Or, in your terminal:

```bash
claude plugin install bvt-apple-builder --marketplace bitvault-developers/bvt-skills
```

For the Claude app, download single skills as zips from the [latest release](https://github.com/bitvault-developers/bvt-skills/releases/latest) or the [`dist`](../../dist) folder and upload them where you add skills in Claude's settings.

## What you need once

1. Apple Developer Program membership (US$99 a year; Organisation account for a crypto wallet).
2. An App Store Connect API key.
3. A GitHub account, and an Expo or Codemagic account for those routes.
4. One real iPhone or iPad for testing.

The skills guide each step from a web browser.

## Connector and data

The plugin lists the Expo connector (mcp.expo.dev). Connecting it is optional. When connected, Claude can read your Expo builds and logs and, after asking, start builds, through your own Expo account. Without it, paste the log into chat. The plugin stores no keys and sends nothing anywhere by itself; keys go into GitHub Secrets, EAS or Codemagic only.

## Honest limits

- The build templates are written from the vendors' documentation and checked for syntax. They have not been run on a cloud Mac yet. Expect a few fix rounds on the first build of each route.
- Prices, free limits, tool versions and Apple's rules change. The skills tell Claude to check them before quoting.
- Some jobs still need a real Mac for a day (deep debugging, some first-time capability setup). The skills say when.
- Compliance content is build guidance, not legal advice.

## Try it

After adding the plugin, these messages should each start the right skill:

- "Set up an iPhone and iPad version of my Expo app" (apple-new)
- "Here is my failed build log" with the log pasted (apple-fix)
- "Is my wallet app ready for App Review?" (apple-compliance)
- "My distribution certificate expired" (apple-signing)
- "Send this build to TestFlight" (apple-ship)

## Changes in 0.3.0

- Mac App Store is now a ready workflow (`tauri-mas.yml`) with its config, entitlements and certificate steps from Windows.
- New guide for the first test build with an empty app, and a status file that records which routes have run green.
- New guide for widgets, watch, TV, Vision Pro and EU rules (pointers, no templates).
- Apple guideline numbers and Apple's dated upload rules checked against Apple's pages on 27 November 2026 and written into the compliance guide.
- Tauri iPhone route now names the extra Info.plist in the config.

## Changes in 0.2.0

- Upload no longer uses the deprecated `altool --upload-app`.
- GitHub action versions raised; Xcode version pinned; signing key kept in the runner's temp folder.
- Added privacy manifest, export compliance and account-deletion checks.
- New routes: EAS Workflows, Flutter on GitHub Actions, React Native without Expo, Mac App Store steps.
- New guides: compliance, capabilities, the asc tool, store listing, tests and cost, connectors.
- New skills: `apple-compliance`, `apple-signing`. New scripts. Expo connector listed.

Made by the BitVault team. MIT licence.

<!-- bvt-docs:more:start -->
## Why it exists

It has one main skill and five short ones: start a new Apple version, set up signing, check Apple's rules, ship to TestFlight or the App Store, and fix a failed build from its log.

It exists because signing and submitting are the most confusing parts of Apple development, and a developer on Windows or Linux has no local tool to try things. The skill gives every file, every step and the official link for each.

## Skill pages

Each skill in the table at the top has its own page with its full description: the problem it solves, what it does, use points, help points, benefit points, example requests, tips, and questions and answers. Tap a skill's name to open it.

## Key benefits

- No Mac to buy.
- Works for Expo, React Native, Tauri, Flutter and SwiftUI apps.
- Every build file written in full.
- Signing explained in simple words.
- Rules checked before you submit.
- Build errors turned into exact fixes.
- Secrets kept in the build service, never in chat.
- Honest about what is tested and what is not.

## Typical workflows

1. apple-new, then apple-signing, then first green build, then apple-ship.
2. A build fails: paste the log into apple-fix, apply the fix, build again.
3. Before every release: apple-compliance, then apple-ship.

## How it works, step by step

1. Claude asks for the framework, targets, app name and bundle ID.
2. It picks one cloud build route.
3. It writes every file that route needs.
4. It guides the one-time Apple account and signing setup.
5. You start the build in the cloud.
6. It reads the result, fixes errors and guides the upload.

## Help points

- Gets a first working build without trial and error.
- Explains certificates, profiles and API keys once, clearly.
- Catches review problems before Apple does.
- Keeps yearly renewals on a list.

## Benefit points

- Saves the cost of a Mac.
- Saves days of signing trouble.
- Fewer rejected submissions.
- A repeatable release path.

These say what the plugin helps with. They are not measured results or promises.

## What you get

- Build and workflow files for your route.
- A signing setup checklist.
- A compliance checklist.
- A plain-words fix for any build error.

## Who it is for

App makers on Windows or Linux, startups, agencies, solo developers and mobile teams.

## Tips and common mistakes

- Aim for a green build of an almost empty app first, then add features.
- Never paste a certificate, key or password in chat.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Do I really need no Mac?** Yes for building and shipping. Some testing on a real Apple device is still wise.
- **Which route is cheapest?** The main skill compares the routes and their free limits.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../LICENSE). Any outside tool a skill uses keeps its own licence.

---

Part of [BVT Skills](../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../docs/SKILLS.md).
<!-- bvt-docs:more:end -->
