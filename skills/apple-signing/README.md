<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/apple-signing.svg" width="96" align="right" alt="Apple signing without a Mac symbol">

# Apple signing without a Mac

`apple-signing` · part of [BVT Apple Builder](../../) 0.3.0 · MIT licence · by the BitVault Founding Team

> Sets up and renews Apple signing with no Mac.

## What it is

Sets up and renews Apple signing with no Mac: certificates, provisioning profiles, App Store Connect API keys, fastlane match and the asc tool.

In the skill's own words: Sets up and renews Apple signing with no Mac. Use for certificates, provisioning profiles, App Store Connect API keys, fastlane match, the asc tool, capabilities, expired certificates or a leaked key.

It is one of 6 skills in the [BVT Apple Builder](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Signing proves who built an app. It involves certificates, provisioning profiles and API keys that expire, and one mismatch stops the build with an unclear error.

## What it does

- Certificate = proof of who built the app.
- Provisioning profile = a file that ties the app's bundle ID, the certificate and the allowed features together.
- API key = lets build tools talk to Apple without a password.
- Never ask for a key, certificate, password or token in chat. If one is pasted, tell the user to revoke it now and make a new one.
- Keep signing files out of the repo. Run `scripts/validate.py` to catch them.
- After any change to an App ID's capabilities, make the profile again.
- For `asc` commands not listed in `references/asc-route.md`, ask the user to run the command with `--help` and paste the output. Do not guess flags.
- After three failed builds on the same signing problem, say that one rented Mac day may be cheaper (`references/no-mac-limits.md`).

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

- Words, said once to the user:
- Certificate = proof of who built the app.
- Provisioning profile = a file that ties the app's bundle ID, the certificate and the allowed features together.
- API key = lets build tools talk to Apple without a password.
- Files to follow in the `bvt-apple-builder` skill:
- **First setup from Windows (API key, secrets, match repo, Developer ID `.p12`):** `references/setup-from-windows.md`
- **Doing it from the command line with asc:** references/asc-route.md
- **Adding push, universal links, Sign in with Apple:** `references/capabilities.md`
- …and 13 more points in this part of `SKILL.md`.

</details>

## How it works

1. Claude asks for the framework, targets, app name and bundle ID.
2. It picks one cloud build route.
3. It writes every file that route needs.
4. It guides the one-time Apple account and signing setup.
5. You start the build in the cloud.
6. It reads the result, fixes errors and guides the upload.

## Use points

- Create or renew signing certificates
- Fix an expired certificate or profile
- Set up an App Store Connect API key
- Add a capability (push, Sign in with Apple)
- Respond to a leaked key
- When to use it, from the skill: Use for certificates, provisioning profiles, App Store Connect API keys, fastlane match, the asc tool, capabilities, expired certificates or a leaked key.
- As part of a bigger job: apple-new, then apple-signing, then first green build, then apple-ship.

## Help points

- Explains each signing word once, simply.
- Shows who keeps the signing files on each route.
- Covers yearly renewals and a leaked key.
- Adds push, universal links and Sign in with Apple correctly.
- Gets a first working build without trial and error.
- Explains certificates, profiles and API keys once, clearly.
- Catches review problems before Apple does.
- Keeps yearly renewals on a list.

## Benefit points

- Signing, the most confusing part of Apple apps, done step by step.
- Signing set up once, properly.
- No expired-certificate surprise.
- Secrets kept out of the repo.
- Fewer failed builds.
- Saves the cost of a Mac.
- Saves days of signing trouble.
- Fewer rejected submissions.
- A repeatable release path.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

App makers, mobile teams, agencies

Typical users: App makers on Windows or Linux, startups, agencies, solo developers and mobile teams.

## Say to Claude

- “My iOS distribution certificate expired. Renew it for EAS.”
- “Set up signing for my iOS app from Windows.”
- “My distribution certificate expired. Renew it.”
- “Add push notifications capability.”
- “My signing key leaked. What now?”

## What you get

- Build and workflow files for your route.
- A signing setup checklist.
- A compliance checklist.
- A plain-words fix for any build error.

## What you need

- Tools it may use: Expo, Xcode.

## Rules and limits

- Keys stay in your build service's secrets, never in the repo or the chat.
- Never ask for a key, certificate, password or token in chat. If one is pasted, tell the user to revoke it now and make a new one.
- For asc commands not listed in references/asc-route.md, ask the user to run the command with --help and paste the output. Do not guess flags.
- You still need an Apple Developer account, which Apple charges for.
- It cannot change Apple's review rules or speed up review.

## Works well with

- <img src="../../../../docs/icons/apple-new.svg" width="20" alt=""> [**Start an Apple version of an app**](../../../bvt-apple-builder/skills/apple-new) (`apple-new`): Starts an iPhone, iPad or Mac version of an app with all files for cloud Mac building.
- <img src="../../../../docs/icons/apple-fix.svg" width="20" alt=""> [**Fix a failed Apple build**](../../../bvt-apple-builder/skills/apple-fix) (`apple-fix`): Reads a failed iPhone, iPad or Mac cloud build log and gives the fix.
- <img src="../../../../docs/icons/bvt-desktop-signing-updates.svg" width="20" alt=""> [**Desktop Signing &amp; Auto-Update**](../../../bvt-app-playbooks/skills/bvt-desktop-signing-updates) (`bvt-desktop-signing-updates`): Handles desktop code signing, notarization and auto update for desktop apps on Windows, macOS and Linux.

## Tips and common mistakes

- Put renewal dates in a calendar.
- Aim for a green build of an almost empty app first, then add features.
- Never paste a certificate, key or password in chat.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Can I paste my certificate here?** No. Keep it in your build service's secrets.
- **What is fastlane match?** A tool that stores signing files in a private repo so every build uses the same ones.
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

In the Claude apps (web, desktop, phone): download [`apple-signing.zip`](../../../../dist/apple-signing.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
