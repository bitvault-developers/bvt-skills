<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/apple-ship.svg" width="96" align="right" alt="Ship an Apple app symbol">

# Ship an Apple app

`apple-ship` · part of [BVT Apple Builder](../../) 0.3.0 · MIT licence · by the BitVault Founding Team

> Runs the release checklist to send an iPhone, iPad or Mac app to TestFlight, the App Store or a notarized Mac download.

## What it is

Runs the release checklist to send an iPhone, iPad or Mac app to TestFlight, the App Store or a notarized Mac download.

It is one of 6 skills in the [BVT Apple Builder](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Sending a build to TestFlight or the App Store has many small steps: version numbers, upload, test groups, review notes. Missing one delays the release.

## What it does

- Ask where the build should go: TestFlight (testers), App Store (public), or Mac download from a website.
- Check the hard stops first (`references/compliance.md` section 1). If one fails, stop and say what must change before any upload. A wallet from an Individual developer account is the most common one.
- Go through the matching parts of the checklist. Ask only about lines that cannot be seen from the project files. Run `scripts/validate.py` when code execution is available.
- For each line that fails, give the fix: the file change in full, or the website step with its menu path and official link.
- Give the exact command or button for the upload. Then have the user confirm the build shows in TestFlight.
- Store text and screenshots: `references/store-listing.md`.
- For a crypto app, also use `bvt-appstore-release` for the review rules and the review-notes text. State that licensing questions need a lawyer.
- For a Mac download, follow `references/macos-notarize.md` and end with the `spctl` check.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

- Follow `references/release-checklist.md` in the `bvt-apple-builder` skill.
- Ask where the build should go: TestFlight (testers), App Store (public), or Mac download from a website.
- Check the hard stops first (`references/compliance.md` section 1). If one fails, stop and say what must change before any upload. A wallet from an Individual developer account is the most common one.
- Go through the matching parts of the checklist. Ask only about lines that cannot be seen from the project files. Run `scripts/validate.py` when code execution is available.
- For each line that fails, give the fix: the file change in full, or the website step with its menu path and official link.
- Give the exact command or button for the upload. Then have the user confirm the build shows in TestFlight.
- Store text and screenshots: `references/store-listing.md`.
- For a crypto app, also use `bvt-appstore-release` for the review rules and the review-notes text. State that licensing questions need a lawyer.
- …and 2 more points in this part of `SKILL.md`.

</details>

## How it works

1. Claude asks for the framework, targets, app name and bundle ID.
2. It picks one cloud build route.
3. It writes every file that route needs.
4. It guides the one-time Apple account and signing setup.
5. You start the build in the cloud.
6. It reads the result, fixes errors and guides the upload.

## Use points

- Send a build to TestFlight
- Submit to App Review
- Ship a notarized Mac download
- Check screenshots, privacy answers and version numbers before release
- When to use it, from the skill: Use when the user says ship, submit, release or TestFlight for an Apple app.
- As part of a bigger job: apple-new, then apple-signing, then first green build, then apple-ship.
- As part of a bigger job: Before every release: apple-compliance, then apple-ship.

## Help points

- Runs a release checklist in order.
- Covers TestFlight, App Store and notarized Mac downloads.
- Checks version and build numbers.
- Prepares review notes.
- Gets a first working build without trial and error.
- Explains certificates, profiles and API keys once, clearly.
- Catches review problems before Apple does.
- Keeps yearly renewals on a list.

## Benefit points

- Fewer rejected uploads and nothing forgotten on release day.
- Releases that go through first time.
- The same steps every time.
- Less stress on release day.
- A record of each release.
- Saves the cost of a Mac.
- Saves days of signing trouble.
- Fewer rejected submissions.
- A repeatable release path.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

App makers, startups, agencies

Typical users: App makers on Windows or Linux, startups, agencies, solo developers and mobile teams.

## Say to Claude

- “Ship my app to TestFlight.”
- “Submit this build to the App Store.”
- “Notarize my Mac app for direct download.”
- “What do I write in the review notes?”

## What you get

- Build and workflow files for your route.
- A signing setup checklist.
- A compliance checklist.
- A plain-words fix for any build error.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- It never presses the final submit without your OK.
- Go through the matching parts of the checklist. Ask only about lines that cannot be seen from the project files. Run scripts/validate.py when code execution is available.
- Do not say the app is submitted or approved. Only the user can see that in App Store Connect.
- You still need an Apple Developer account, which Apple charges for.
- It cannot change Apple's review rules or speed up review.

## Works well with

- <img src="../../../../docs/icons/apple-compliance.svg" width="20" alt=""> [**Apple compliance check**](../../../bvt-apple-builder/skills/apple-compliance) (`apple-compliance`): Checks an iPhone, iPad or Mac app against Apple's upload and review rules.
- <img src="../../../../docs/icons/apple-fix.svg" width="20" alt=""> [**Fix a failed Apple build**](../../../bvt-apple-builder/skills/apple-fix) (`apple-fix`): Reads a failed iPhone, iPad or Mac cloud build log and gives the fix.
- <img src="../../../../docs/icons/bvt-appstore-release.svg" width="20" alt=""> [**App Store &amp; Play Submission**](../../../bvt-app-playbooks/skills/bvt-appstore-release) (`bvt-appstore-release`): Prepares crypto apps for App Store and Google Play submission, covering Apple's cryptocurrency rules, Google Play's crypto and financial policies…

## Tips and common mistakes

- Send to TestFlight testers before public release.
- Aim for a green build of an almost empty app first, then add features.
- Never paste a certificate, key or password in chat.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **How long is review?** Apple decides; the skill cannot speed it up.
- **Can I ship a Mac app outside the store?** Yes, as a notarized download.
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

In the Claude apps (web, desktop, phone): download [`apple-ship.zip`](../../../../dist/apple-ship.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
