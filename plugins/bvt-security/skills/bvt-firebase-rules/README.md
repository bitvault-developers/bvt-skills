<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-firebase-rules.svg" width="96" align="right" alt="BVT Firebase rules symbol">

# BVT Firebase rules

`bvt-firebase-rules` · part of [BVT Security](../../) 1.3.1 · MIT licence · by the BitVault Founding Team

> Find and prove holes in Firebase security rules (Firestore, Storage, Realtime Database): a lint for open, signed-in-only and test-mode rules, then emulator tests where four people try every door, and a CI job.

## What it is

Finds and proves holes in Firebase security rules (Firestore, Storage, Realtime Database): a lint for open, signed-in-only and test-mode rules, then emulator tests where four people try every door, and a CI job.

In the skill's own words: Find and prove holes in Firebase security rules (Firestore, Storage, Realtime Database): a lint for open, signed-in-only and test-mode rules, then emulator tests where four people try every door, and a CI job. Use for any app with a Firebase project.

It is one of 9 skills in the [BVT Security](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Firebase security rules decide who can read and write your database. A rule left in test mode, or one that only checks 'is signed in', lets any user read everyone's data.

## What it does

- **Prove it with emulator tests:** Copy templates/ into the app (next to firebase.json), change the collection and field names in the example rules and tests to the app's own, and keep both in step: firestore.rules, storage.rules, database.rules.json...
- **Keep it fixed in CI:** templates/ci/firebase-rules.yml is a GitHub Actions job (actions pinned to full commit SHAs, read-only token): lint, then the emulator tests on every change to the rules or tests.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

- Firebase apps talk to the database straight from the user's phone or browser, so the security rules are the only lock. The most common real-world leaks are rules that let anyone in (`if true`), rules that let any signed-in user read everyone's data (`request.auth != null` and nothing else), starter "test mode" rules left on, and writes that accept any fields (a user making themselves admin). This skill finds those…
- Use it only on Firebase projects the user owns. Work in each app's own repo: BitVault apps each have their own Firebase project, so each gets its own rules, tests and CI job.

**Lint the rules (seconds, reads files only)**

- Exit code 2 means a rule is open to everyone: fix it before anything else. 1 means things to fix, 0 nothing found.
- **open-rule:** `allow … if true` or `allow read;`: anyone on the internet
- **auth-only:** the only check is "signed in": any user can read or change everyone's data there
- **test-mode:** `request.time < timestamp.date(…)`: open to everyone until that date (critical), or already past (everything refused)
- **recursive-wildcard:** `{document=**}` or `{allPaths=**}` allowing writes everywhere below
- **no-validation:** a write that never checks `request.resource.data`: any fields, types and sizes (including `role: "admin"`)
- **no-size-type-limit:** a Storage upload with no size and content-type limit
- **role-from-document:** admin or role read from a document; use custom claims set by your server
- …and 2 more points in this part of `SKILL.md`.

**Prove it with emulator tests**

- Copy `templates/` into the app (next to `firebase.json`), change the collection and field names in the example rules and tests to the app's own, and keep both in step:
- `firestore.rules`, `storage.rules`, `database.rules.json`: example rules for profiles (owner only, known fields only), posts (public when published, owner writes, admin deletes through a custom claim) and avatars (owner uploads, images under 5 MB).
- `tests/*.test.mjs`: four people try every door: nobody signed in, the owner, another signed-in user, and an admin (custom claim). Every "should fail" test matters as much as every "should succeed" one.
- `package.json`: `@firebase/rules-unit-testing` 6.0.0, `firebase` 13.4.0, `firebase-tools` 15.37.0 (exact versions; Node 24.12+). On Node 22 use `@firebase/rules-unit-testing` 5.0.2 with `firebase` 12.19.0.
- The emulators need Java 21 or newer. A project id starting with `demo-` makes the emulators refuse to touch any real Firebase project or need a login. On Windows, run this in WSL or PowerShell with Java and Node installed.
- For every finding from step 1, first write a test that fails with the current rules (for example "another user can read Alice's profile"), then fix the rule and watch the test pass.

**Keep it fixed in CI**

- `templates/ci/firebase-rules.yml` is a GitHub Actions job (actions pinned to full commit SHAs, read-only token): lint, then the emulator tests on every change to the rules or tests. Copy it to `.github/workflows/` and `scripts/rules_lint.py` next to `firebase.json`.

**Rules**

- Never deploy rules for the user (`firebase deploy`) and never point tests at a real project: always a `demo-` project id with the emulators.
- App Check stops other apps and scripts from calling the project, but it is not access control. Recommend turning it on, and still fix the rules.
- Roles and admin rights belong in custom claims set by a server with the Admin SDK, never in a field the user can write.
- Rules are not filters: a list query must itself be limited (for example `where("published", "==", true)`) or it is refused. Tests should cover lists, not only single reads.
- Explain each problem in simple words: who could read or change what, and the smallest fix.

</details>

## Files that come with it

Reference guides and scripts in the skill's folder. Claude reads or runs them only when the task needs them.

- [`scripts/rules_lint.py`](scripts/rules_lint.py): BVT Firebase rules lint 1.0.0: find the common holes in Firestore, Storage and Realtime Database security rules.
- Other folders: `templates/`

## How it works

1. You point Claude at your own project or site.
2. Claude picks the right check for the job.
3. It runs the scanner on your machine or gives you the command.
4. It reads the results and removes false alarms.
5. It explains each finding: who could do what, and the fix.
6. You fix, and it runs the check again.

## Use points

- Lint rules in seconds
- Prove access with emulator tests
- Keep rules fixed in CI
- Check before launch
- When to use it, from the skill: Use for any app with a Firebase project.

## Help points

- Lints rules for open, test-mode and signed-in-only access.
- Proves a hole with a test on the local emulator.
- Writes the corrected rule.
- Covers Firestore, Storage and Realtime Database.
- Finds problems before attackers or reviewers do.
- Shows where a secret is without showing the secret.
- Tells real problems apart from noise.
- Gives one routine for every release.

## Benefit points

- Proof that one user cannot read another user's data.
- User data that only its owner can reach.
- Proof, not guesswork.
- Tests you can keep.
- Peace of mind before launch.
- Lower risk of leaks and break-ins.
- Free tools, no subscription.
- Your code stays on your machine.
- Good preparation for a paid audit.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Any app with a Firebase project

Typical users: Developers, founders, security owners, DevOps engineers, auditors and crypto teams.

## Say to Claude

- “Test my Firestore rules with four users.”
- “Check my Firestore rules.”
- “Can user A read user B's documents?”
- “Write tests for my Storage rules.”
- “Fix this rule so only the owner can write.”

## What you get

- A findings list ranked by risk.
- The smallest fix for each finding.
- Commands and config you can reuse in CI.
- A report for the full audit.

## What you need

- Tools it may use: Firebase, Node, PowerShell, WSL.

## Rules and limits

- Runs on the local emulator, not your live project.
- Firebase apps talk to the database straight from the user's phone or browser, so the security rules are the only lock.
- Use it only on Firebase projects the user owns. Work in each app's own repo: BitVault apps each have their own Firebase project, so each gets its own rules, tests and CI job.
- firestore.rules, storage.rules, database.rules.json: example rules for profiles (owner only, known fields only), posts (public when published, owner writes, admin deletes through a custom claim) and avatars...
- npm run test:emulator # = firebase emulators:exec --only firestore,storage,database --project demo-bvt-rules "npm test"
- Only code, apps and servers you own or are allowed to test.
- Scanners miss things; a clean scan is not proof of safety.

## Works well with

- <img src="../../../../docs/icons/firebase.svg" width="20" alt=""> [**Firebase**](../../../bvt-skill-loaders/skills/firebase) (`firebase`): Firebase's official skills: Firestore, Auth, security rules (writing and auditing), Remote Config, Analytics, App Hosting, Data Connect, Cloud…
- <img src="../../../../docs/icons/bvt-shield-and-hack.svg" width="20" alt=""> [**BVT SHIELD &amp; HACK**](../../../bvt-shield-and-hack) (`bvt-shield-and-hack`): BVT SHIELD &amp; HACK protects websites and apps built with AI from hackers.
- <img src="../../../../docs/icons/bvt-security-audit.svg" width="20" alt=""> [**Security Audit**](../../../bvt-security/skills/bvt-security-audit) (`bvt-security-audit`): Security guidance and vulnerability review for your own codebases, APIs, services, CLI tools, libraries and daemons, by Cloudflare's security-audit…

## Tips and common mistakes

- Test rules on the emulator, never against live data.
- Run the secrets scan on the whole git history, not only the latest files.
- Rotate any key that was ever committed, even if you delete it later.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Does it touch my live database?** No. It uses the local emulator.
- **I use Firebase Auth. Am I safe?** Auth says who a user is; rules decide what they may do. Both are needed.
- **Does it send my code anywhere?** No. The tools run locally.
- **Will it scan any website?** Only after you prove the site is yours.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../../../LICENSE). Any outside tool it uses keeps its own licence.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-security@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`bvt-firebase-rules.zip`](../../../../dist/bvt-firebase-rules.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
