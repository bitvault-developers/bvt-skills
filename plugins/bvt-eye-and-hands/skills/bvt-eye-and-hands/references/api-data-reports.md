# API checks, test data, journeys, reports and alerts

## API check from an OpenAPI file (`api.mjs`)

```bash
node S/scripts/api.mjs check openapi.json --base http://localhost:4000
node S/scripts/api.mjs check openapi.json --base https://staging.site --bearer TEST_TOKEN --anon-check
node S/scripts/api.mjs codify openapi.json tests/api.spec.ts
```

What `check` does for each endpoint:

- calls it (GET only by default) and fails on: 5xx, a status that is not in the file, a GET that answers 4xx, 401/403 when no login was given
- compares the JSON answer with the schema in the file: missing fields, wrong types, wrong enum values (first 5 problems per endpoint)
- warns when an answer takes longer than `--slow 2000` ms
- `--anon-check`: calls each protected endpoint again with no login. It must answer 401 or 403. A 200 is flagged `[HIGH]`: tell the user at once.

Notes:

- The file can be JSON or YAML (OpenAPI 3). YAML is read with the reader that ships inside Playwright.
- Path and query values come from `example` / `default` / `enum` in the file, or from `--param id=1,slug=abc`. Endpoints with no value are skipped and listed.
- Login: `--bearer ENV_NAME` (token of a TEST account in an env var), or `--state login.json` (cookies), or `BVT_EXTRA_HEADERS`.
- `--write` also calls POST/PUT/PATCH/DELETE with example bodies. Local or staging with test data only; a non-local host also needs `--allow-host`. Ask the user first. Never on production.
- The shape check is a light validator (types, required, enum, arrays, `$ref`, `allOf/oneOf/anyOf`). It ignores formats, patterns and number ranges.
- Access between two users (user A reads user B's order): `templates/idor.spec.ts`.

## No API file? Learn one from a recording

```bash
node S/scripts/hands.mjs flow order.json --url http://localhost:3000 --har recording.har
node S/scripts/api.mjs learn recording.har --out openapi.learned.json
node S/scripts/api.mjs check openapi.learned.json --base http://localhost:3000
```

`learn` reads the JSON calls in the recording, groups them into endpoints (numbers, UUIDs and long hex ids in the path become `{id}`), and writes the shape of each answer. It stores shapes only, never recorded values. The draft describes what the API did during the recording, not what it should do: read it once, fix anything odd, then keep it as the contract. From then on `check` catches every change in shape.

## Test data for Firebase apps (`data.mjs`)

Local Firebase Emulator Suite only. The script refuses any host that is not local. The user starts the emulators in the app project (`firebase emulators:start`); use a `demo-...` project id.

```bash
node S/scripts/data.mjs status --project demo-app
node S/scripts/data.mjs clear  --project demo-app
node S/scripts/data.mjs seed seed.json --project demo-app --clear
```

Seed file (see `templates/seed-firebase.json`): `users` (email, password from `${ENV:...}`, optional `uid`) and `firestore` (document path to fields; `{ "$timestamp": "now" }` for a time). Documents are written with the emulator's owner token, so security rules do not block seeding. Pattern for a clean test run: `clear`, `seed`, run the flow or tests.

Proven against the real Firebase emulators (firebase-tools 15.38.1, Auth + Firestore): `status`, seeding 2 users and 4 documents, reading them back with the right types (whole numbers, decimals, times), signing in as a seeded user, and `clear`. Start the emulators with `firebase emulators:start --only auth,firestore --project demo-app`.

## Journeys from real use (`journey.mjs`)

Turns analytics events from the user's OWN product into a priority list and draft flows.

```bash
node S/scripts/journey.mjs events.json --out flows --base https://staging.site --max 5
```

- Input, any of: a JSON array of events, JSON Lines (one event per line), or a SQL result (`{ "columns": [...], "results": [[...]] }`, as PostHog's SQL query returns it; `properties` may be a JSON string). Events in PostHog style: `$pageview` (with `$pathname`), `$autocapture` clicks (with `$el_text` and `elements_chain`), `$exception`, `$rageclick`, grouped by `$session_id`.
- Good query: `select event, timestamp, distinct_id, properties, elements_chain from events where timestamp > now() - interval 7 day order by timestamp limit 5000`. Not yet run on real data: the user's PostHog project had no events ingested (Dec 2026).
- Output: most visited pages, most used controls, and up to `--max` draft flows. Journeys where real users hit an error or rage-clicked come first.
- It never copies what users typed. Form steps become notes: add fill steps with test values.
- A draft is not a test. Add `expect...` steps, run it on staging with `hands.mjs flow`, then `--codify`.
- Getting events: with the PostHog connector, query recent events for one or more sessions and save the result as JSON. Without it, the user exports events from PostHog. Keep the file out of git: it describes real people's sessions.

## Evidence pack (`report.mjs`)

```bash
node S/scripts/report.mjs                       # ./eye-hands-out/report.html
node S/scripts/report.mjs --pdf --title "Staging check, 5 Dec"
```

One dark page: totals, a scoreboard of every check that ran, each report, and up to 8 screenshots per check. `--pdf` makes a single file to hand over. Colours come from `templates/theme-bitvault.json`; `--theme other.json` changes them. Send the PDF to the user when they want to see the result. It can show private data from logged-in pages.

## Alerts (`notify.mjs`)

Sending a message is an outside action. Do it only when the user asked for alerts and set the env vars themselves.

```bash
node S/scripts/notify.mjs --to telegram --title "Nightly check" --attach eye-hands-out/report.pdf --only-on-fail
node S/scripts/notify.mjs --to slack --dry-run
node S/scripts/notify.mjs --to telegram --check     # tests the token and chat, sends nothing
```

| Target | Needs |
|---|---|
| telegram | `BVT_TELEGRAM_TOKEN` (bot token) and `BVT_TELEGRAM_CHAT` (chat id). `--attach` sends a file too. |
| slack | `BVT_SLACK_WEBHOOK` |
| discord | `BVT_DISCORD_WEBHOOK` |
| github | the `gh` command, logged in; `--repo owner/name`. Opens an issue. |

The text is short: how many checks failed and which. `--dry-run` shows it without sending. `--check` proves the setup without posting: Telegram `getMe` + `getChat`, Discord reads the webhook, Slack sends an empty message that Slack refuses (nothing appears), GitHub runs `gh auth status`. Checked against the real Telegram, Discord and Slack APIs from here with fake keys (each gave its clear refusal); a real send needs the user's own token. For CI, add a step after the tests in `templates/github-actions.yml`.

## A full nightly loop

1. `data.mjs seed ... --clear` (if the app uses the emulators) or reset through the API.
2. `eye.mjs all <staging url>` and the key flows with `hands.mjs flow`.
3. `api.mjs check openapi.json --base <staging api> --bearer TEST_TOKEN --anon-check`.
4. `report.mjs --pdf`.
5. `notify.mjs --to telegram --attach eye-hands-out/report.pdf --only-on-fail`.
