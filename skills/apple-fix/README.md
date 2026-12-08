<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/apple-fix.svg" width="96" align="right" alt="Fix a failed Apple build symbol">

# Fix a failed Apple build

`apple-fix` · part of [BVT Apple Builder](../../) 0.3.0 · MIT licence · by the BitVault Founding Team

> Reads a failed iPhone, iPad or Mac cloud build log and gives the fix.

## What it is

Reads a failed iPhone, iPad or Mac cloud build log and tells you the exact fix, in plain words.

In the skill's own words: Reads a failed iPhone, iPad or Mac cloud build log and gives the fix. Use when the user pastes a build error from EAS, GitHub Actions, Codemagic, fastlane, Xcode, altool or notarization.

It is one of 6 skills in the [BVT Apple Builder](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Cloud build logs are thousands of lines long and the real error is often one line near the middle, written in tool language.

## What it does

- Get the log. If Expo or GitHub tools are present in the session, read the failed build's log with them (`references/connectors.md`). Otherwise use what the user pasted.
- Match the error in the tables. Answer in this order: - What went wrong, in one simple sentence. - Why, in one sentence. - The fix: the full corrected file, or the exact website step with its menu path. - How to run the build again.
- When the fix changes build files and code execution is available, run `scripts/validate.py` on them before handing them back.
- Fix one cause per build. Each cloud Mac build costs minutes.
- If the error is not in the tables, say so. Search the exact error text on the web before proposing a fix. Do not present a guess as certain.
- If the upload step was green but no build shows in TestFlight, treat it as a failed upload (see the table).
- After three failed builds on the same signing problem, say plainly that one day on a rented Mac may be cheaper, and point to `references/no-mac-limits.md`.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

- Follow `references/ci-log-triage.md` in the `bvt-apple-builder` skill.
- Get the log. If Expo or GitHub tools are present in the session, read the failed build's log with them (`references/connectors.md`). Otherwise use what the user pasted. If it has no line with `error:`, ask for the first error and about 50 lines around it, and say where to find it (`gh run view --log-failed > build-log.txt` on Windows, or the search box in the GitHub log).
- Match the error in the tables. Answer in this order:
  - What went wrong, in one simple sentence.
  - Why, in one sentence.
  - The fix: the full corrected file, or the exact website step with its menu path.
  - How to run the build again.
- When the fix changes build files and code execution is available, run `scripts/validate.py` on them before handing them back.
- …and 5 more points in this part of `SKILL.md`.

</details>

## How it works

1. Claude asks for the framework, targets, app name and bundle ID.
2. It picks one cloud build route.
3. It writes every file that route needs.
4. It guides the one-time Apple account and signing setup.
5. You start the build in the cloud.
6. It reads the result, fixes errors and guides the upload.

## Use points

- A red EAS, GitHub Actions or Codemagic build
- A fastlane or Xcode error
- An altool upload or notarization failure
- A signing or provisioning error
- When to use it, from the skill: Use when the user pastes a build error from EAS, GitHub Actions, Codemagic, fastlane, Xcode, altool or notarization.
- As part of a bigger job: A build fails: paste the log into apple-fix, apply the fix, build again.

## Help points

- Finds the real error in the log.
- Explains it in plain words.
- Gives the exact fix.
- Recognises errors from EAS, GitHub Actions, Codemagic, fastlane, Xcode and notarization.
- Gets a first working build without trial and error.
- Explains certificates, profiles and API keys once, clearly.
- Catches review problems before Apple does.
- Keeps yearly renewals on a list.

## Benefit points

- Turns long, confusing Apple build logs into one clear fix.
- Minutes instead of hours on a failed build.
- Learning what each error means.
- Fewer repeated failures.
- Less cloud build time wasted.
- Saves the cost of a Mac.
- Saves days of signing trouble.
- Fewer rejected submissions.
- A repeatable release path.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

App makers, mobile teams, agencies

Typical users: App makers on Windows or Linux, startups, agencies, solo developers and mobile teams.

## Say to Claude

- “My EAS iOS build failed, here is the log. What is wrong?”
- “My iOS build failed. Here is the log.”
- “What does this Xcode error mean?”
- “Notarization was rejected. Why?”
- “fastlane says no matching profile. Fix it.”

## What you get

- Build and workflow files for your route.
- A signing setup checklist.
- A compliance checklist.
- A plain-words fix for any build error.

## What you need

- Tools it may use: Expo, gh.

## Rules and limits

- Paste the log; never paste keys or passwords.
- If the error is not in the tables, say so. Search the exact error text on the web before proposing a fix. Do not present a guess as certain.
- Never ask the user to paste keys, certificates or passwords.
- You still need an Apple Developer account, which Apple charges for.
- It cannot change Apple's review rules or speed up review.

## Works well with

- <img src="../../../../docs/icons/apple-signing.svg" width="20" alt=""> [**Apple signing without a Mac**](../../../bvt-apple-builder/skills/apple-signing) (`apple-signing`): Sets up and renews Apple signing with no Mac.
- <img src="../../../../docs/icons/bvt-apple-builder.svg" width="20" alt=""> [**BVT Apple Builder**](../../../bvt-apple-builder/skills/bvt-apple-builder) (`bvt-apple-builder`): Builds, signs and ships iPhone, iPad and Mac apps with no Mac, using cloud Mac builders.
- <img src="../../../../docs/icons/bvt-ci-mobile-no-mac.svg" width="20" alt=""> [**Mobile CI Without a Mac**](../../../bvt-app-playbooks/skills/bvt-ci-mobile-no-mac) (`bvt-ci-mobile-no-mac`): Builds, signs and ships iOS and Android apps from a Linux or Windows Subsystem for Linux machine with no Mac, using cloud build services.

## Tips and common mistakes

- Paste the whole log, not only the last lines.
- Aim for a green build of an almost empty app first, then add features.
- Never paste a certificate, key or password in chat.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **What if the same error returns three times?** The skill says when renting a Mac for a day may be cheaper.
- **Does it change my files?** It shows the fix; you apply it or approve it.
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

In the Claude apps (web, desktop, phone): download [`apple-fix.zip`](../../../../dist/apple-fix.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
