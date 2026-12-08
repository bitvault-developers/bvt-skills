# Test project (`@playwright/test`)

Use this when checks must run again and again: before a release, on every push, every night.

## Set up

```bash
node S/scripts/hands.mjs init-tests .        # copies config, login setup, seed test, fixtures, totp helper; updates .gitignore
npm i -D @playwright/test@<version in S/pins.json>   # ask the user first
npx playwright install chromium
BASE_URL=http://localhost:3000 npx playwright test
```

What you get:

- `playwright.config.ts` (written for Playwright 1.65, checked with 1.65.2): headless; trace with page structure and screen pictures, screenshot and video kept only for failures; retries in a fresh worker; reports: `failures` in CI (only what failed), HTML, JSON (for `triage.mjs`) and JUnit with failures only; projects `setup`, `chromium`, `mobile` (Pixel 7), plus `firefox` and `webkit` that run only when named (`--project=firefox`). `START_CMD="npm run dev"` starts the app for the run. Lines that need a newer Playwright are marked `[1.6x+]`: remove them on an older one.
- `tests/auth.setup.ts`: logs in once with `TEST_EMAIL`, `TEST_PASSWORD`, optional `TEST_TOTP_SECRET`, saves the session. No trace is recorded there, so the password is not stored. With no env vars, tests run logged out.
- `tests/support/fixtures.ts`: import `test` and `expect` from here. Every test then fails on a page crash or a 5xx and attaches console errors.
- `tests/seed.spec.ts`: home page loads and fits the screen. Copy it for new tests.
- `tests/support/totp.ts` and `tests/support/mail.ts`: 2FA codes and email codes / magic links (Mailpit) for specs.

## Daily commands

| Goal | Command |
|---|---|
| Run all | `npx playwright test` |
| One file / one title | `npx playwright test login` / `-g "places an order"` |
| One project | `--project=chromium` |
| Only what failed last time | `--last-failed` |
| Only test files changed in git | `--only-changed` |
| Fail on flaky tests | `--fail-on-flaky-tests` |
| Update visual baselines (after the user agrees) | `--update-snapshots` |
| Split across machines | `--shard=1/4`, then `npx playwright merge-reports` |
| Sort failures | `node S/scripts/triage.mjs` |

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

`S/pins.json` holds the versions this skill targets. `node S/scripts/freshness-check.mjs` compares them with the newest releases.
The skill was tested with the Playwright versions named in `pins.json` under `testedWith` (1.65.2 and 1.63.0). The config options used in the template were checked on 1.65.2. Other features below come from the Playwright release notes (read on 5 Dec 2026):

| Since | Feature |
|---|---|
| 1.56 | Test Agents: planner, generator, healer (`npx playwright init-agents`) |
| 1.59 | `npx playwright trace` in the terminal, `--debug=cli` |
| 1.61 | passkey (WebAuthn) virtual authenticator |
| 1.62 | `retryStrategy: 'isolated'`, bundled `npx playwright cli` and `mcp` |
| 1.63 | aria and screen snapshots inside traces, test locks, `--add-reporter` |
| 1.64 | `--shuffle`, `testProject.default`, `page.getByRef()` |
| 1.65 | `failures` reporter, `onlyFailures` for HTML/JSON/JUnit; Node 20 no longer tested |

Breaking changes named for 1.65: actions wait for `inert` to clear; text that is not rendered leaves accessible names (aria baselines can change); class fields follow `useDefineForClassFields`; an empty shard fails without `--pass-with-no-tests`.

## CI and nightly runs

`S/templates/github-actions.yml` runs on push, on pull requests and every night, and uploads the report for 7 days. Put test-account secrets in GitHub secrets. For a morning summary, a scheduled task can read the latest run and report failures.
