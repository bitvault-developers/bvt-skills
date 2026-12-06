<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/apple-new.svg" width="96" align="right" alt="Start an Apple version of an app symbol">

# Start an Apple version of an app

`apple-new` · part of [BVT Apple Builder](../../) 0.3.0 · MIT licence · by the BitVault Founding Team

> Starts an iPhone, iPad or Mac version of an app with all files for cloud Mac building.

## What it is

Starts an iPhone, iPad or Mac version of an app you already have, with every file needed to build it on a cloud Mac, so you never need your own Mac.

In the skill's own words: Starts an iPhone, iPad or Mac version of an app with all files for cloud Mac building. Use when the user says new iOS app, add iOS, or make an iPhone, iPad or Mac version of an app.

It is one of 6 skills in the [BVT Apple Builder](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Starting an Apple version of an app needs many files in the right places before the first build can even begin.

## What it does

- Find out, from the conversation or by asking once: the framework (Expo, Tauri, Flutter, React Native, SwiftUI, web), the targets (iPhone, iPad, Mac), the app name, and the bundle ID.
- Pick one route with the table in `bvt-apple-builder`.
- Write every file the route needs, in full, with its path, from that skill's `templates/` folder. Replace each `REPLACE_...` value that is known. List the ones the user must fill in and where to find each.
- Add the files every route needs: a privacy manifest and the export compliance key (`references/compliance.md`). The user chooses the export compliance answer.
- When code execution is available, run `scripts/validate.py` on the files and fix what it reports. Make the icon set with `scripts/make_icons.py` if the user gave a picture.
- Give the one-time setup steps that are still missing, from `references/setup-from-windows.md`, with the official link for each step.
- Give the exact command or button that starts the first build.
- End with a short text diagram of the path from push to iPhone, and the list of secrets to add.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

- Follow the `bvt-apple-builder` skill. This skill is the short path for "set it up".
- Find out, from the conversation or by asking once: the framework (Expo, Tauri, Flutter, React Native, SwiftUI, web), the targets (iPhone, iPad, Mac), the app name, and the bundle ID.
- Pick one route with the table in `bvt-apple-builder`.
- Write every file the route needs, in full, with its path, from that skill's `templates/` folder. Replace each `REPLACE_...` value that is known. List the ones the user must fill in and where to find each.
- Add the files every route needs: a privacy manifest and the export compliance key (`references/compliance.md`). The user chooses the export compliance answer.
- When code execution is available, run `scripts/validate.py` on the files and fix what it reports. Make the icon set with `scripts/make_icons.py` if the user gave a picture.
- Give the one-time setup steps that are still missing, from `references/setup-from-windows.md`, with the official link for each step.
- Give the exact command or button that starts the first build.
- …and 3 more points in this part of `SKILL.md`.

</details>

## How it works

1. Claude asks for the framework, targets, app name and bundle ID.
2. It picks one cloud build route.
3. It writes every file that route needs.
4. It guides the one-time Apple account and signing setup.
5. You start the build in the cloud.
6. It reads the result, fixes errors and guides the upload.

## Use points

- Add iOS to an Expo or React Native app
- Make a Mac version of a Tauri app
- Start a SwiftUI app from scratch
- Set up the cloud build files (EAS, GitHub Actions or Codemagic)
- When to use it, from the skill: Use when the user says new iOS app, add iOS, or make an iPhone, iPad or Mac version of an app.
- As part of a bigger job: apple-new, then apple-signing, then first green build, then apple-ship.

## Help points

- Asks only for what it needs: framework, targets, name and bundle ID.
- Writes every file in full with its path.
- Adds the privacy manifest and export compliance key.
- Ends with the exact command that starts the first build.
- Gets a first working build without trial and error.
- Explains certificates, profiles and API keys once, clearly.
- Catches review problems before Apple does.
- Keeps yearly renewals on a list.

## Benefit points

- An Apple version of your app without buying a Mac.
- A first build sooner.
- Nothing forgotten.
- Signing problems separated from code problems.
- A clear list of what you must fill in.
- Saves the cost of a Mac.
- Saves days of signing trouble.
- Fewer rejected submissions.
- A repeatable release path.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

App makers, startups, agencies, solo developers on Windows or Linux

Typical users: App makers on Windows or Linux, startups, agencies, solo developers and mobile teams.

## Say to Claude

- “Make an iPhone version of my Expo app.”
- “Add a Mac build to my Tauri app.”
- “Start a new SwiftUI app I can build in the cloud.”

## What you get

- Build and workflow files for your route.
- A signing setup checklist.
- A compliance checklist.
- A plain-words fix for any build error.

## What you need

- Tools it may use: Expo.

## Rules and limits

- Needs an Apple Developer account to sign and ship.
- Do not write app features in this step unless asked. The goal is a first green build of an almost empty app, so that later failures are about the code and not about signing.
- You still need an Apple Developer account, which Apple charges for.
- It cannot change Apple's review rules or speed up review.

## Works well with

- <img src="../../../../docs/icons/apple-signing.svg" width="20" alt=""> [**Apple signing without a Mac**](../../../bvt-apple-builder/skills/apple-signing) (`apple-signing`): Sets up and renews Apple signing with no Mac.
- <img src="../../../../docs/icons/bvt-apple-builder.svg" width="20" alt=""> [**BVT Apple Builder**](../../../bvt-apple-builder/skills/bvt-apple-builder) (`bvt-apple-builder`): Builds, signs and ships iPhone, iPad and Mac apps with no Mac, using cloud Mac builders.
- <img src="../../../../docs/icons/bvt-rn-expo-conventions.svg" width="20" alt=""> [**React Native + Expo Conventions**](../../../bvt-app-playbooks/skills/bvt-rn-expo-conventions) (`bvt-rn-expo-conventions`): Writes React Native and Expo code to strict, crypto-safe conventions covering the New Architecture, Expo Router navigation, EAS Build, Submit and…

## Tips and common mistakes

- Do not add features until the empty app builds green.
- Aim for a green build of an almost empty app first, then add features.
- Never paste a certificate, key or password in chat.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Will it write my app's features?** Not in this step, unless you ask.
- **What is a bundle ID?** The app's unique name at Apple, such as com.example.app.
- **Do I really need no Mac?** Yes for building and shipping. Some testing on a real Apple device is still wise.
- **Which route is cheapest?** The main skill compares the routes and their free limits.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../../../LICENSE). Any outside tool it uses keeps its own licence.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-apple-builder@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`apple-new.zip`](../../../../dist/apple-new.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
