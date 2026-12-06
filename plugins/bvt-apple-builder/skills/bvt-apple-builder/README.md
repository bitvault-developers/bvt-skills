<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-apple-builder.svg" width="96" align="right" alt="BVT Apple Builder symbol">

# BVT Apple Builder

`bvt-apple-builder` · part of [BVT Apple Builder](../../) 0.3.0 · MIT licence · by the BitVault Founding Team

> Builds, signs and ships iPhone, iPad and Mac apps with no Mac, using cloud Mac builders.

## What it is

The main Apple skill: builds, signs and ships iPhone, iPad and Mac apps with no Mac, using cloud Mac builders (EAS, GitHub Actions, Codemagic), for Expo, Tauri, Flutter or SwiftUI apps.

In the skill's own words: Builds, signs and ships iPhone, iPad and Mac apps with no Mac, using cloud Mac builders. Use for iOS, iPadOS or macOS builds of Expo, Tauri, Flutter or SwiftUI apps, TestFlight and build errors.

It is one of 6 skills in the [BVT Apple Builder](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Apple apps can only be built on macOS, and signing them needs certificates, profiles and keys that confuse even experienced developers. A team on Windows or Linux has no easy way in.

## What it does

- **The one fact everything rests on:** An App Store build must be compiled by Xcode, and Xcode runs only on macOS. So the plan is always the same.
- **Check the one-time setup:** Ask which of these are done, then guide only the missing ones from references/setup-from-windows.md.
- **Write the files, then check them:** Copy the template for the route, replace every REPLACE... value, and return complete files with their paths. State which values the user must fill in and where each one comes from.
- **Build loop:** The user starts the build (EAS command or workflow, "Run workflow" in the GitHub Actions tab, a Codemagic build).
- **Ship:** Run references/release-checklist.md before every upload. Other files for this step.
- **When a Mac is really needed:** See references/no-mac-limits.md. Say so plainly when the task is one of those cases, and give the cheapest way (rent a cloud Mac for one day).

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

- Take an app from idea to an installable iPhone, iPad or Mac app when the user has no Mac.

**The one fact everything rests on**

- An App Store build must be compiled by Xcode, and Xcode runs only on macOS. So the plan is always the same:
- Never suggest these as a release route: macOS in a virtual machine on a PC, a "Hackintosh", jailbreak tools, re-signing tools, or xtool. They break Apple's licence or cannot reach the App Store.

**How to work with this user**

- The user works on Windows and Android and has no Mac. Write every file in full and give exact commands. The user runs them and pastes the result back. Do not require Claude Code.
- Use simple words and short sentences. Explain each technical word once, in one line.
- For every manual step on a website, give the menu path and a link to the official page that shows it (list at the end of `references/setup-from-windows.md`). Add a small text diagram when it helps.
- Never ask the user to open Xcode. Projects are made from text files (XcodeGen, Tauri, Flutter, Expo).
- Never ask the user to paste a `.p8` key, a `.p12` certificate, a password or a token into chat. These go into GitHub Secrets, EAS or Codemagic only. If the user pastes one, tell them to revoke it and make a new one.
- Give complete files, not fragments, so the user can copy and replace.
- Do not say a build works until the user reports a green build. Every template here is a starting point written from the vendors' docs; none has been run on this user's projects. Say "untested" until the first green run of that route.

**Pick ONE route**

- **React Native + Expo:** Expo EAS · `templates/eas.json`, `templates/eas-workflow-release-ios.yml` · Never
- **Tauri v2, iPhone/iPad:** GitHub Actions Mac runner · `templates/tauri-ios.yml`, `templates/resources/tauri-Info.ios.plist` · Never
- **Tauri v2, Mac desktop download:** GitHub Actions Mac runner · `templates/tauri-macos.yml` · Never
- **Tauri v2, Mac App Store:** GitHub Actions Mac runner · `templates/tauri-mas.yml`, `templates/resources/tauri.appstore.conf.json`, `templates/resources/mac-app-store-Entitlements.plist` · Never
- **Flutter:** Codemagic, or GitHub Actions · `templates/codemagic.yaml`, or `templates/flutter-ios.yml` + `templates/fastlane/Fastfile.existing-project` · Never
- **React Native without Expo:** GitHub Actions + fastlane · `templates/rn-bare-ios.yml` + `templates/fastlane/Fastfile.existing-project` · Never
- **Native SwiftUI (new app):** GitHub Actions + XcodeGen + fastlane · `templates/ios-native.yml`, `templates/project.yml`, `templates/fastlane/`, `templates/resources/` · Never
- **Single-file JSX / web app:** No build: PWA. Or wrap it in Expo · - · Never
- …and 8 more points in this part of `SKILL.md`.

**Check the one-time setup**

- Ask which of these are done, then guide only the missing ones from `references/setup-from-windows.md`:
- Apple Developer Program membership (Organisation account for a crypto wallet).
- Bundle ID registered and app record created in App Store Connect.
- App Store Connect API key made (Key ID, Issuer ID, `.p8` file).
- Secrets stored where the chosen route needs them.
- One real iPhone or iPad available for TestFlight.
- Signing files, renewals and the `asc` command-line tool: `references/asc-route.md` and the `apple-signing` skill.

**Write the files, then check them**

- Copy the template for the route, replace every `REPLACE_...` value, and return complete files with their paths. State which values the user must fill in and where each one comes from.
- Add the compliance files every route needs: privacy manifest and export compliance key (`references/compliance.md`).
- When code execution is available and the files are in the workspace, run the checker and fix what it reports before the user starts a build:
- The checker finds known mistakes (old action versions, deprecated upload command, unpinned Xcode, missing compliance files, placeholders, keys in the repo). A clean result does not prove the build will pass.

**Build loop**

- The user starts the build (EAS command or workflow, "Run workflow" in the GitHub Actions tab, a Codemagic build). With the Expo connector connected, Claude may start EAS builds and workflows after asking (`references/connectors.md`).
- On failure, get the first error and about 100 lines around it, not only the end of the log. Read it through a connector when one is present; otherwise the user pastes it or runs `gh run view --log-failed`.
- Match the error in `references/ci-log-triage.md`. Give the cause in one sentence and the fixed file in full.
- Fix one cause at a time. Cloud Mac minutes cost money, so do not guess with several pushes.
- After the upload step, confirm the build really arrived in TestFlight. A green step alone is not proof.

**Ship**

- Run `references/release-checklist.md` before every upload. Other files for this step:
- **Rules that get apps refused, privacy manifest, encryption question:** `references/compliance.md`
- **Push, universal links, Sign in with Apple, IAP, Face ID:** `references/capabilities.md`
- **Screenshots and store text:** `references/store-listing.md`
- **Tests, crashes, versions, yearly renewals, cost:** `references/quality-and-cost.md`
- **Mac app as a download:** `references/macos-notarize.md`
- **Widgets, watch, TV, Vision Pro, EU rules:** `references/more-targets.md`

**Use these BVT skills together with this one, when installed (from the same bvt-skills marketplace)**

- `bvt-ci-mobile-no-mac`: Expo release pipeline and how to stay on the free tier.
- `bvt-appstore-release`: Apple and Google crypto rules, review notes. It is the source for policy; this skill is the source for build mechanics.
- `bvt-desktop-signing-updates`, `bvt-tauri-desktop`: desktop signing and the Tauri updater key.
- `bvt-rn-expo-conventions`, `bvt-mobile-secure-storage`, `bvt-push-privacy`, `bvt-app-design-system`: code, key storage, push and theme.

**When a Mac is really needed**

- See `references/no-mac-limits.md`. Say so plainly when the task is one of those cases, and give the cheapest way (rent a cloud Mac for one day).

**Facts that go stale**

- Check the vendor page before stating any of these: prices and free limits, the Xcode version Apple requires for uploads, the Xcode versions on the GitHub runner, action versions, Flutter and Tauri behaviour, `asc` command flags, App Review Guideline numbers. The notes in the reference files were collected in November 2026.

</details>

## Files that come with it

Reference guides and scripts in the skill's folder. Claude reads or runs them only when the task needs them.

- [`references/asc-route.md`](references/asc-route.md): The asc tool: App Store Connect from the Windows command line
- [`references/capabilities.md`](references/capabilities.md): Capabilities without a Mac
- [`references/ci-log-triage.md`](references/ci-log-triage.md): Reading a failed build log
- [`references/compliance.md`](references/compliance.md): Compliance: what gets an upload or a review refused
- [`references/connectors.md`](references/connectors.md): Connectors: letting Claude start builds and read logs
- [`references/first-green-run.md`](references/first-green-run.md): First green run: prove the whole path with an empty app
- [`references/macos-notarize.md`](references/macos-notarize.md): Mac apps: sign, notarize, staple
- [`references/more-targets.md`](references/more-targets.md): More targets and regions: what this plugin only points to
- [`references/no-mac-limits.md`](references/no-mac-limits.md): What stays hard without a Mac, and what to do
- [`references/quality-and-cost.md`](references/quality-and-cost.md): Tests, crashes, versions, renewals and cost
- [`references/release-checklist.md`](references/release-checklist.md): Release checklist
- [`references/routes.md`](references/routes.md): Routes: exact steps for each kind of app
- [`references/setup-from-windows.md`](references/setup-from-windows.md): One-time setup, done from Windows and a web browser
- [`references/store-listing.md`](references/store-listing.md): Store listing: screenshots and text without a Mac
- [`scripts/make_icons.py`](scripts/make_icons.py): Make an App Store ready app icon set from one picture.
- [`scripts/privacy_manifest.py`](scripts/privacy_manifest.py): Write a privacy manifest (PrivacyInfo.xcprivacy) from simple answers.
- [`scripts/validate.py`](scripts/validate.py): Check Apple build files for known problems before a cloud Mac build is started.
- Other folders: `templates/`

## How it works

1. Claude asks for the framework, targets, app name and bundle ID.
2. It picks one cloud build route.
3. It writes every file that route needs.
4. It guides the one-time Apple account and signing setup.
5. You start the build in the cloud.
6. It reads the result, fixes errors and guides the upload.

## Use points

- Pick one cloud build route
- Check the one-time Apple setup
- Write and check the build files
- Run the build loop until green
- Ship to TestFlight or the App Store
- When to use it, from the skill: Use for iOS, iPadOS or macOS builds of Expo, Tauri, Flutter or SwiftUI apps, TestFlight and build errors.

## Help points

- Compares cloud build routes and picks one for your framework.
- Supplies templates for every build file.
- Has scripts that validate files and make icon sets.
- Tracks which routes have had a real green build.
- Gets a first working build without trial and error.
- Explains certificates, profiles and API keys once, clearly.
- Catches review problems before Apple does.
- Keeps yearly renewals on a list.

## Benefit points

- One guided path from code to the App Store, with no Mac.
- Reach iPhone, iPad and Mac users.
- No hardware to buy.
- A release path that repeats.
- Knowledge that stays in your repo.
- Saves the cost of a Mac.
- Saves days of signing trouble.
- Fewer rejected submissions.
- A repeatable release path.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

App makers, startups, agencies, Windows and Linux developers

Typical users: App makers on Windows or Linux, startups, agencies, solo developers and mobile teams.

## Say to Claude

- “Build my Tauri app for Mac and iPhone without a Mac.”
- “Build my Expo app for iPhone without a Mac.”
- “Which cloud Mac route should I use for Tauri?”
- “Set up TestFlight for my app.”
- “My iOS build failed. Here is the log.”

## What you get

- Build and workflow files for your route.
- A signing setup checklist.
- A compliance checklist.
- A plain-words fix for any build error.

## What you need

- Tools it may use: Expo, Xcode, gh.

## Rules and limits

- A few things really need a Mac; it says which and why.
- An App Store build must be compiled by Xcode, and Xcode runs only on macOS. So the plan is always the same:
- Never suggest these as a release route: macOS in a virtual machine on a PC, a "Hackintosh", jailbreak tools, re-signing tools, or xtool. They break Apple's licence or cannot reach the App Store.
- The user works on Windows and Android and has no Mac. Write every file in full and give exact commands. The user runs them and pastes the result back. Do not require Claude Code.
- Never ask the user to open Xcode. Projects are made from text files (XcodeGen, Tauri, Flutter, Expo).
- You still need an Apple Developer account, which Apple charges for.
- It cannot change Apple's review rules or speed up review.

## Works well with

- <img src="../../../../docs/icons/bvt-ci-mobile-no-mac.svg" width="20" alt=""> [**Mobile CI Without a Mac**](../../../bvt-app-playbooks/skills/bvt-ci-mobile-no-mac) (`bvt-ci-mobile-no-mac`): Builds, signs and ships iOS and Android apps from a Linux or Windows Subsystem for Linux machine with no Mac, using cloud build services.
- <img src="../../../../docs/icons/bvt-appstore-release.svg" width="20" alt=""> [**App Store &amp; Play Submission**](../../../bvt-app-playbooks/skills/bvt-appstore-release) (`bvt-appstore-release`): Prepares crypto apps for App Store and Google Play submission, covering Apple's cryptocurrency rules, Google Play's crypto and financial policies…
- <img src="../../../../docs/icons/expo.svg" width="20" alt=""> [**Expo**](../../../bvt-skill-loaders/skills/expo) (`expo`): Expo's official skills for Expo and React Native apps: Expo Router, native UI, data fetching, upgrades, EAS Build, EAS Update, app store submission…

## Tips and common mistakes

- Keep the build status file up to date so the next person knows what works.
- Aim for a green build of an almost empty app first, then add features.
- Never paste a certificate, key or password in chat.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Which frameworks?** Expo, React Native, Tauri, Flutter and SwiftUI.
- **Does it cost money?** The skill is free. Apple's developer account and some cloud build minutes are paid.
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

In the Claude apps (web, desktop, phone): download [`bvt-apple-builder.zip`](../../../../dist/bvt-apple-builder.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
