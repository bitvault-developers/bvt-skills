# The automatic layer: suite, app map, monkey test, resilience

## Suite: a whole app in one command (`suite.mjs`)

```bash
node S/scripts/suite.mjs init https://staging.site          # writes suite.json
node S/scripts/suite.mjs run suite.json --pdf
node S/scripts/suite.mjs run suite.json --pdf --notify telegram --fail-on new    # nightly
```

Suite file:

```json
{
  "name": "exchange-staging",
  "baseUrl": "https://staging.site",
  "state": "playwright/.auth/user.json",
  "pages": [
    { "url": "/", "checks": ["errors", "a11y", "seo", "security", "responsive", "perf", "links"] },
    { "url": "/trade/BVT-USDT", "checks": ["errors", "ws", "memory", "resilience"], "flags": { "seconds": 20, "rounds": 10 } },
    { "url": "/wallet", "checks": ["errors", "design"], "flags": { "theme": "bitvault" } }
  ],
  "flows": ["flows/login.json", "flows/place-order.json", { "file": "flows/maker-taker.json", "ownLogin": true }],
  "api": { "spec": "openapi.json", "base": "https://staging.site/api", "bearer": "TEST_TOKEN", "anonCheck": true }
}
```

- `pages[].checks` are `eye.mjs` commands. `flags` go to those commands (`{ "theme": "bitvault" }` becomes `--theme bitvault`).
- `state` is a saved login used for every page and flow. A flow that logs in by itself or has its own actors: `{ "file": "...", "ownLogin": true }`.
- Paths in the suite file are relative to the suite file.
- Results go to `eye-hands-out/suite-<name>/`: one folder per page, `report.html` (and `report.pdf`), `_suite-summary.md`.

What changed: every run is compared with the last one (`_suite-last.json`).

| Mark | Meaning |
|---|---|
| `[NEW]` | passed last time (or first time seen) and fails now. Look at these first. |
| `[fixed]` | failed last time, passes now |
| `[still]` | failed last time and still fails |

- `--fail-on new` exits with an error only for NEW failures. Good for nightly jobs with known open issues.
- `--notify telegram|slack|discord|github` sends a short message only when something changed (`--notify-always` to send every time). Alerts need the user's env vars and their say (api-data-reports.md).
- `--only "/trade"` runs part of the suite. `--browser firefox`, `--cdp <endpoint>` pass through.

Nightly on GitHub Actions: after `npm ci` and the browser install, run `node <skill path>/scripts/suite.mjs run suite.json --pdf --fail-on new` and upload `eye-hands-out/` as an artifact. In the cloud workspace a scheduled task can run the same command on reachable hosts.

## The nightly loop (v1.9)

`node S/scripts/suite.mjs run suite.json --nightly` does all of this in one run:
1. Runs the jobs in a shuffled order (seed = the date, printed), so jobs that secretly depend on each other show up. `--shuffle 20261208` repeats that order.
2. Retries a failed job once. A job that fails and then passes is **flaky**. It goes into quarantine (`_suite-quarantine.json`): it still runs, but it does not fail the night, and it leaves after 5 passes in a row. List or release with `suite.mjs quarantine suite.json [--release <words> | --clear]`.
3. Writes Allure 3 results to `allure-results/`, one per job, with history by job id, flaky marks and the job's report attached. Turn them into a report with trends: `npx allure generate <folder>/allure-results -o allure-report`.
4. Makes the PDF evidence pack. With `--notify github|telegram|...` it alerts only when something is NEW or fixed.

Pieces on their own: `--shuffle [seed]`, `--retries 1`, `--allure`. In GitHub Actions: `templates/nightly-suite.yml` (02:00 India time, keeps last night's results, files one issue for new failures). Weekly passive security scan: `templates/zap-baseline.yml`.

## App map (`eye.mjs map`)

```bash
node S/scripts/eye.mjs map https://staging.site --crawl 30 --flows flows/drafts --remember
```

Finds pages by following same-site links and lists, per page: title, forms with their fields, buttons, and notes (login form, canvas, table, redirects). Use it at the start of work on an app you do not know yet.

- `--flows <dir>` writes one draft flow per form: a `fill` step for each field with a sample value, the submit click, and a reminder to add an `expect` step. Passwords and emails use `${ENV:TEST_PASSWORD}` / `${ENV:TEST_EMAIL}`.
- `--remember` saves new routes to the app memory (if `memory.mjs init` was run).
- `--state login.json` maps what a logged-in user sees.
- Drafts are not tests. Finish them, run them on local or staging only, then `--codify`.
- It only sees pages that are linked. Pages behind buttons or scripts need a flow or `pw.mjs cli`.

## Monkey test (`hands.mjs monkey`)

```bash
node S/scripts/hands.mjs monkey http://localhost:3000/trade --seconds 30 --seed 7
```

Clicks, types and selects at random, the same way every time for the same `--seed`. It watches for uncaught errors and 5xx answers.

- On the first problem it writes `monkey-repro.json`: the exact steps that led there. Replay it with `hands.mjs flow <that file>`, fix the bug, then add an `expect` and keep the flow as a regression test.
- It stays on the site, closes pop-up tabs and dismisses dialogs.
- It types odd values on purpose: empty, very long, negative numbers, HTML, other scripts.
- It does NOT press buttons whose name looks risky: buy, sell, send, withdraw, transfer, delete, pay, approve, swap, stake, confirm, log out and similar. `--danger` presses them too: only on a local app or staging with test accounts and test funds, and only after the user says yes.
- Try several seeds: `--seed 1`, `--seed 2`, ... Each walks a different path.
- No problem found does not prove there is none.

## Resilience (`eye.mjs resilience`)

```bash
node S/scripts/eye.mjs resilience https://staging.site/trade
```

Shows what a user sees in three bad moments. The faults are made inside the test browser; the server gets no unusual traffic.

| Moment | How | Fails when |
|---|---|---|
| API fails | every data call is answered with 500 in the browser | the page throws or is blank. Warns when no error message is shown. |
| API is slow | every data call waits 2.5 s | the page throws. Warns when there is no loading sign. |
| Network drops | the browser goes offline after load | the page throws. Notes whether a reload works offline. |

Typical fix: check the answer before using it (`if (!res.ok) ...`), show a message and a retry button, keep the last good data on screen.

## Which automatic tool when

| Question | Tool |
|---|---|
| What is in this app? | `eye.mjs map` |
| What do real users do? | `journey.mjs` |
| Does anything crash if I click around? | `hands.mjs monkey` |
| What if the server has a bad minute? | `eye.mjs resilience` |
| Is everything still fine tonight? | `suite.mjs run` |
| What does the backend really answer? | `hands.mjs --har` then `api.mjs learn` |
