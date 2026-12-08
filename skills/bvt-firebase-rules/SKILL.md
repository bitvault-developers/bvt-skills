---
name: bvt-firebase-rules
description: "Find and prove holes in Firebase security rules (Firestore, Storage, Realtime Database): a lint for open, signed-in-only and test-mode rules, then emulator tests where four people try every door, and a CI job. Use for any app with a Firebase project."
---

# BVT Firebase rules

Firebase apps talk to the database straight from the user's phone or browser, so the security rules are the only lock. The most common real-world leaks are rules that let anyone in (`if true`), rules that let any signed-in user read everyone's data (`request.auth != null` and nothing else), starter "test mode" rules left on, and writes that accept any fields (a user making themselves admin). This skill finds those in two steps: a fast lint, then tests that prove who can and cannot do what, run against the local Firebase Emulator (never the real project).

Use it only on Firebase projects the user owns. Work in each app's own repo: BitVault apps each have their own Firebase project, so each gets its own rules, tests and CI job.

## 1. Lint the rules (seconds, reads files only)

```bash
python3 <skill dir>/scripts/rules_lint.py <app folder>          # follows the rules paths in firebase.json
python3 <skill dir>/scripts/rules_lint.py firestore.rules storage.rules database.rules.json --json rules-lint.json
```

Exit code 2 means a rule is open to everyone: fix it before anything else. 1 means things to fix, 0 nothing found.

| Check | What it means |
|---|---|
| `open-rule` | `allow … if true` or `allow read;`: anyone on the internet |
| `auth-only` | the only check is "signed in": any user can read or change everyone's data there |
| `test-mode` | `request.time < timestamp.date(…)`: open to everyone until that date (critical), or already past (everything refused) |
| `recursive-wildcard` | `{document=**}` or `{allPaths=**}` allowing writes everywhere below |
| `no-validation` | a write that never checks `request.resource.data`: any fields, types and sizes (including `role: "admin"`) |
| `no-size-type-limit` | a Storage upload with no size and content-type limit |
| `role-from-document` | admin or role read from a document; use custom claims set by your server |
| `rtdb-open`, `rtdb-auth-only`, `rtdb-no-validate` | the same holes in `database.rules.json` |

The lint sees through one-line helper functions such as `isSignedIn()`. It cannot prove a rule is right: the tests do that.

## 2. Prove it with emulator tests

Copy `templates/` into the app (next to `firebase.json`), change the collection and field names in the example rules and tests to the app's own, and keep both in step:

- `firestore.rules`, `storage.rules`, `database.rules.json`: example rules for profiles (owner only, known fields only), posts (public when published, owner writes, admin deletes through a custom claim) and avatars (owner uploads, images under 5 MB).
- `tests/*.test.mjs`: four people try every door: nobody signed in, the owner, another signed-in user, and an admin (custom claim). Every "should fail" test matters as much as every "should succeed" one.
- `package.json`: `@firebase/rules-unit-testing` 6.0.0, `firebase` 13.4.0, `firebase-tools` 15.37.0 (exact versions; Node 24.12+). On Node 22 use `@firebase/rules-unit-testing` 5.0.2 with `firebase` 12.19.0.

```bash
npm ci                    # or npm install the first time
npm run test:emulator     # = firebase emulators:exec --only firestore,storage,database --project demo-bvt-rules "npm test"
```

The emulators need Java 21 or newer. A project id starting with `demo-` makes the emulators refuse to touch any real Firebase project or need a login. On Windows, run this in WSL or PowerShell with Java and Node installed.

For every finding from step 1, first write a test that fails with the current rules (for example "another user can read Alice's profile"), then fix the rule and watch the test pass.

## 3. Keep it fixed in CI

`templates/ci/firebase-rules.yml` is a GitHub Actions job (actions pinned to full commit SHAs, read-only token): lint, then the emulator tests on every change to the rules or tests. Copy it to `.github/workflows/` and `scripts/rules_lint.py` next to `firebase.json`.

## Rules

- Never deploy rules for the user (`firebase deploy`) and never point tests at a real project: always a `demo-` project id with the emulators.
- App Check stops other apps and scripts from calling the project, but it is not access control. Recommend turning it on, and still fix the rules.
- Roles and admin rights belong in custom claims set by a server with the Admin SDK, never in a field the user can write.
- Rules are not filters: a list query must itself be limited (for example `where("published", "==", true)`) or it is refused. Tests should cover lists, not only single reads.
- Explain each problem in simple words: who could read or change what, and the smallest fix.
