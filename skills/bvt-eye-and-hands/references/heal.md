# When something fails: read, sort, then heal

## 1. Read the evidence first

| Source | How |
|---|---|
| Flow failure | `eye-hands-out/hands-<name>/error-context.md` and `failure.png` |
| Test failure | `node S/scripts/triage.mjs` (reads `playwright-report/results.json`) |
| Test error context | `test-results/<test>/error-context.md` (page structure at the failure) |
| Trace in the terminal | `node S/scripts/pw.mjs trace open <trace.zip>`, then `trace errors`, `trace actions`, `trace console`, `trace requests`, `trace close` |
| Screenshot or diff image | open it with the Read tool |

## 2. Sort the failure

| Kind | Signs | Action |
|---|---|---|
| Locator too wide | "strict mode violation" | make the locator specific. Safe. |
| Locator or timing | "Timeout ... waiting for locator" | compare with the controls list in error-context; fix name or role, or wait for the right state. Safe. |
| Assertion failed | Expected / Received | possible REAL BUG. Do not edit the check. Tell the user. |
| Visual change | screenshot comparison failed | show the diff. Update the baseline only if the user says the change is wanted. |
| Login / session | 401, 403, back on the login page | run setup again, check the test account. |
| Environment | `net::ERR_`, connection refused | server down or wrong `BASE_URL`. Do not touch the test. |

## 2b. Flows heal themselves

For flow files, `node S/scripts/hands.mjs heal flow.json` does steps 1 to 3 automatically for locator problems and writes `flow.healed.json` (flows.md). It never edits an expected value and refuses to "fix" a check that found its element but saw the wrong content. Use it first; read the evidence by hand when it says it could not repair.

For flaky behaviour: `hands.mjs flow flow.json --repeat 5`.

## 3. Heal rules

1. You may change: a locator, a wait, test data setup.
2. You may not: delete a test, delete or loosen an `expect`, add `test.skip`, add a fixed sleep, raise a timeout to hide slowness, without the user saying yes.
3. At most three heal tries per test. Then stop and report.
4. Always show the diff of what you changed and run the test again to prove it.
5. If the app is wrong, write a bug report: steps, expected, actual, screenshot path, console and network errors.
6. A test that passes only on retry is flaky. Note it in memory (`memory.mjs flaky "..."`) and find the cause (race, shared data, animation).

## Common fixes

| Problem | Fix |
|---|---|
| Button text changed | use the new accessible name; prefer role + name over CSS |
| Two matches | add `exact: true`, or scope `within` a parent (dialog, row, form) |
| Element inside an iframe | `frameLocator` (flow: `"frame": "iframe#id"`) |
| Click before the app is ready | wait for a visible state that proves readiness, not for time |
| Animation moves the target | Playwright waits for stable position; make sure nothing loops forever |
| Data from the last run | make unique data per test, or reset through the API before the test |
| Works alone, fails in the suite | shared account or shared record; give each worker its own |
