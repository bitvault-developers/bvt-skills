<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/apple-compliance.svg" width="96" align="right" alt="Apple compliance check symbol">

# Apple compliance check

`apple-compliance` · part of [BVT Apple Builder](../../) 0.3.0 · MIT licence · by the BitVault Founding Team

> Checks an iPhone, iPad or Mac app against Apple's upload and review rules.

## What it is

Checks an iPhone, iPad or Mac app against Apple's upload and review rules before you submit.

It is one of 6 skills in the [BVT Apple Builder](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Apple rejects uploads and reviews for missing privacy details, export answers, account deletion and, for crypto apps, special rules. A rejection can cost days.

## What it does

- Ask what the app does in one line, which account type the developer has (Individual or Organisation), and whether users create an account in the app.
- Go through the hard stops in section 1. Name each one that fails and the fix. For a wallet from an Individual account, stop here and say the account must change first.
- Privacy manifest: ask which data leaves the device and which of the listed system functions the app's own code uses. Make the file with `scripts/privacy_manifest.py` when code execution is available; otherwise write it by hand from the template.
- Export compliance: show the decision tree. Ask which crypto code the app uses and for what. The user chooses the answer. Then write the key in the right place for the route.
- For a rejection: ask for Apple's full message, find the guideline in the "App Review rejections" table in `references/ci-log-triage.md`, give the fix and a short, polite reply for the Resolution Center.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

- Follow `references/compliance.md` in the `bvt-apple-builder` skill.
- Ask what the app does in one line, which account type the developer has (Individual or Organisation), and whether users create an account in the app.
- Go through the hard stops in section 1. Name each one that fails and the fix. For a wallet from an Individual account, stop here and say the account must change first.
- Privacy manifest: ask which data leaves the device and which of the listed system functions the app's own code uses. Make the file with `scripts/privacy_manifest.py` when code execution is available; otherwise write it by hand from the template.
- Export compliance: show the decision tree. Ask which crypto code the app uses and for what. The user chooses the answer. Then write the key in the right place for the route.
- For a rejection: ask for Apple's full message, find the guideline in the "App Review rejections" table in `references/ci-log-triage.md`, give the fix and a short, polite reply for the Resolution Center.
- Do not decide legal questions (licences, export reports, tax). Say they need a lawyer or adviser.
- Guideline numbers and wording change. Before a first submission, have the user open the App Review Guidelines page and check the sections named.
- …and 1 more points in this part of `SKILL.md`.

</details>

## How it works

1. Claude asks for the framework, targets, app name and bundle ID.
2. It picks one cloud build route.
3. It writes every file that route needs.
4. It guides the one-time Apple account and signing setup.
5. You start the build in the cloud.
6. It reads the result, fixes errors and guides the upload.

## Use points

- Privacy manifest and required reasons
- Export compliance (encryption) answers
- Account deletion rule
- Crypto and wallet app rules
- Answer an App Review rejection
- When to use it, from the skill: Use for privacy manifest, export compliance, account deletion, crypto rules or an App Review rejection.
- As part of a bigger job: Before every release: apple-compliance, then apple-ship.

## Help points

- Checks the privacy manifest and required reasons.
- Covers export compliance for apps that use encryption.
- Checks account deletion and sign-in rules.
- Explains the rules that apply to crypto apps.
- Gets a first working build without trial and error.
- Explains certificates, profiles and API keys once, clearly.
- Catches review problems before Apple does.
- Keeps yearly renewals on a list.

## Benefit points

- Fewer rejections, and clear answers when one happens.
- Fewer rejections.
- Faster approval.
- A written checklist per release.
- Less back-and-forth with review.
- Saves the cost of a Mac.
- Saves days of signing trouble.
- Fewer rejected submissions.
- A repeatable release path.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

App makers, fintech and crypto apps, games

Typical users: App makers on Windows or Linux, startups, agencies, solo developers and mobile teams.

## Say to Claude

- “Check my wallet app against Apple's review rules.”
- “Check my app against Apple's review rules.”
- “Why was my app rejected? Here is the message.”
- “Do I need a privacy manifest?”
- “What are Apple's rules for a wallet app?”

## What you get

- Build and workflow files for your route.
- A signing setup checklist.
- A compliance checklist.
- A plain-words fix for any build error.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Guidance only; Apple's own pages decide.
- Do not decide legal questions (licences, export reports, tax). Say they need a lawyer or adviser.
- You still need an Apple Developer account, which Apple charges for.
- It cannot change Apple's review rules or speed up review.

## Works well with

- <img src="../../../../docs/icons/apple-ship.svg" width="20" alt=""> [**Ship an Apple app**](../../../bvt-apple-builder/skills/apple-ship) (`apple-ship`): Runs the release checklist to send an iPhone, iPad or Mac app to TestFlight, the App Store or a notarized Mac download.
- <img src="../../../../docs/icons/bvt-appstore-release.svg" width="20" alt=""> [**App Store &amp; Play Submission**](../../../bvt-app-playbooks/skills/bvt-appstore-release) (`bvt-appstore-release`): Prepares crypto apps for App Store and Google Play submission, covering Apple's cryptocurrency rules, Google Play's crypto and financial policies…
- <img src="../../../../docs/icons/bvt-store-listing-i18n.svg" width="20" alt=""> [**Store Listing Localization**](../../../bvt-i18n-playbooks/skills/bvt-store-listing-i18n) (`bvt-store-listing-i18n`): Localizes crypto app store listings and metadata for the App Store and Google Play, covering supported metadata languages, locale inheritance…

## Tips and common mistakes

- Run it before the first upload, not after a rejection.
- Aim for a green build of an almost empty app first, then add features.
- Never paste a certificate, key or password in chat.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is it legal advice?** No. It is a checklist from Apple's public rules.
- **Do rules change?** Yes. Check Apple's current guidelines for anything critical.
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

In the Claude apps (web, desktop, phone): download [`apple-compliance.zip`](../../../../dist/apple-compliance.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
