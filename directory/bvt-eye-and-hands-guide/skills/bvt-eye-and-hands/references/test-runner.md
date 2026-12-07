# Test project (`@playwright/test`)

Use this when checks must run again and again: before a release, on every push, every night.

## Set up

> *Guide edition: the command for this step is left out. Do the step by hand using the rules in this section.*

What you get:

## Daily commands

| Goal | Command |
|---|---|
| Run all | *(a full-edition tool: do this step by hand)* |
| One file / one title | *(a full-edition tool: do this step by hand)* / `-g "places an order"` |
| One project | `--project=chromium` |
| Only what failed last time | `--last-failed` |
| Only test files changed in git | `--only-changed` |
| Fail on flaky tests | `--fail-on-flaky-tests` |
| Update visual baselines (after the user agrees) | `--update-snapshots` |
| Split across machines | `--shard=1/4`, then *(a full-edition tool: do this step by hand)* |
| Sort failures | *(a full-edition tool: do this step by hand)* |

## Writing good tests

- Locators: role + name, then label, then text, then test id. CSS last.
- Checks: `await expect(locator).toBeVisible()` and friends. They wait by themselves. No fixed sleeps, no `networkidle`.
- One test = one user goal. Each test makes its own data or uses seeded data. Tests must pass in any order.
- Visual: `await expect(page).toHaveScreenshot('home.png', { mask: [page.locator('.price')] })`. Baselines are per browser and per OS.
- Page structure: `await expect(page.locator('main')).toMatchAriaSnapshot(...)` checks roles and names without pixels.
- Time: `await page.clock.install({ time: new Date('2026-01-01T10:00:00Z') })` for countdowns and candles.
- Network: `page.route()` to fake an API, `page.routeFromHAR()` to replay recorded traffic, `page.routeWebSocket()` to fake a live feed.
- API: the `request` fixture calls your backend directly, for seeding data and for API tests.

## Versions

`S/pins.json` holds the versions this skill targets. *(a full-edition tool: do this step by hand)* compares them with the newest releases.

| Since | Feature |
|---|---|
| 1.56 | Test Agents: planner, generator, healer (*(a full-edition tool: do this step by hand)*) |
| 1.59 | *(a full-edition tool: do this step by hand)* in the terminal, `--debug=cli` |
| 1.61 | passkey (WebAuthn) virtual authenticator |
| 1.62 | `retryStrategy: 'isolated'`, bundled *(a full-edition tool: do this step by hand)* and `mcp` |
| 1.63 | aria and screen snapshots inside traces, test locks, `--add-reporter` |
| 1.64 | `--shuffle`, `testProject.default`, `page.getByRef()` |
| 1.65 | `failures` reporter, `onlyFailures` for HTML/JSON/JUnit; Node 20 no longer tested |

Breaking changes named for 1.65: actions wait for `inert` to clear; text that is not rendered leaves accessible names (aria baselines can change); class fields follow `useDefineForClassFields`; an empty shard fails without `--pass-with-no-tests`.

## CI and nightly runs

`S/templates/github-actions.yml` runs on push, on pull requests and every night, and uploads the report for 7 days. Put test-account secrets in GitHub secrets. For a morning summary, a scheduled task can read the latest run and report failures.
