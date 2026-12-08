<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/posthog.svg" width="96" align="right" alt="PostHog symbol">

# PostHog

`posthog` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> PostHog's official skills (350+): product analytics, funnels, session replays, error tracking, feature flags, experiments, dashboards and adding PostHog to an app.

## What it is

PostHog's official skills (350+): product analytics, funnels, session replays, error tracking, feature flags, experiments and adding PostHog to an app.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Without analytics you do not know what users do, where they leave or whether a feature worked.

## What it does

- skills/posthog (integration, product analytics, feature flags, error tracking, LLM analytics, logs, migrations, cost cutting) and skills/omnibus (about 200 task skills: funnel drop-off, finding sessions to watch, investigating a replay, debugging experiments, building dashboards, alerts, data warehouse).
- PostHog's internal staff tools in skills/team are deliberately not fetched.
- Product analytics
- Funnels
- Session replays
- Error tracking
- Feature flags
- Experiments
- Dashboards
- Adding PostHog to an app
- **How the loader works:** on first use it fetches PostHog/skills at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[PostHog/skills](https://github.com/PostHog/skills):** 289 skill files at the pinned commit `7dcf60c`

- **adding-warehouse-person-properties:** Sync columns from a synced data warehouse table onto PostHog person or group properties, so warehouse data becomes usable anywhere person and group…
- **analyzing-ai-citations:** Answer AI citation and answer engine optimization (AEO) questions in PostHog: whether AI answer engines (ChatGPT, Claude, and an Exa retrieval…
- **analyzing-expensive-users:** Analyze the most expensive users in AI observability and explain why they cost so much. Use when the user asks about top spenders, expensive users…
- **analyzing-experiment-session-replays:** Analyze session replay patterns across experiment variants to understand user behavior differences. Use when the user wants to see how users interact…
- **analyzing-funnel-correlation:** Find the events and person properties that correlate with funnel conversion or drop-off. Use when the user asks why people convert or drop off in a…
- **analyzing-offline-evaluations:** Inspect and compare offline AI evaluation experiments, diagnose case-level regressions, and follow scorer history across application, model, or…
- **analyzing-task-runs:** Split a completed PostHog task run into activity records — what the agent tried, whether it worked, what blocked it — and record each one through the…
- **assessing-heatmaps:** Assesses what a page's heatmap is telling you and recommends concrete changes. Pulls click / rageclick / scroll-depth data for a URL, names the hot…
- **auditing-endpoints:** Audit every endpoint in a PostHog project for staleness, failed materialisations, and unused materialised versions. Use when the user asks "what…
- **auditing-experiments-flags:** Audit PostHog experiments and feature flags for configuration issues, staleness, and best-practice violations. Read when the user asks to audit…
- **auditing-warehouse-source-health:** Audit the health of a PostHog project's data warehouse sources and syncs — find every broken or degraded source connection, sync schema, and webhook…
- **auditing-warehouse-view-health:** Audit the health of a PostHog project's materialized views (saved queries) — find every failed materialization and flag unused or stale materialized…
- **authoring-data-quality-checks:** Adds and runs data quality checks (dbt-test style assertions) on a project's warehouse tables and saved-query views, and HogQL catalog metrics…
- **authoring-error-tracking-alerts:** Author error tracking alerts that fire when an issue is created, reopened, or starts spiking. Use when the user asks to set up error notifications…

More names from the collection: authoring-insight-alerts, authoring-log-alerts, authoring-scouts, building-a-dashboard, building-canvases, building-html-canvases, building-loops, building-notebook-apps, building-react-quill-canvases, building-workflows, checking-deploy-timing, checking-member-access, choosing-trend-or-slope-view, cleaning-up-stale-feature-flags, composing-grid-canvases, configuring-experiment-analytics, configuring-experiment-rollout, consuming-endpoints-from-client-code, context-layer-consolidation, context-layer-dreaming, context-layer-health-check, copying-endpoints-across-projects, copying-flags-across-projects, creating-ai-subscription, creating-an-endpoint, creating-box-plot-insights, creating-experiments, creating-online-evaluations, creating-replay-vision-scanners, creating-surveys, debugging-experiments, debugging-failed-data-quality-checks, debugging-surveys, designing-email-templates, designing-replay-vision-scanners, diagnosing-ci-and-merge-bottlenecks, diagnosing-endpoint-performance, diagnosing-experiment-health, diagnosing-failed-warehouse-syncs, diagnosing-missing-recordings, diagnosing-replay-capture-gaps, diagnosing-replay-rendering, diagnosing-sdk-health, diagnosing-stacktrace-symbolication, downloading-batch-export-files, exploring-ai-failures, exploring-apm-traces, exploring-autocapture-events, exploring-endpoint-execution-logs, exploring-live-traffic, exploring-llm-clusters, exploring-llm-costs, exploring-llm-evaluations, exploring-llm-traces, exploring-mcp-intent-clusters, exploring-mcp-sessions, exploring-mcp-tool-original-user-motive, exploring-mcp-tool-quality, exploring-mcp-tool-usage, exploring-replay-vision-observations, exploring-scouts, feature-usage-feed, filtering-bot-traffic, finding-deleted-feature-flags, finding-experiments, finding-replay-for-issue, finding-sessions-to-watch, formatting-insight-axes, grouping-noisy-errors, implementing-api-surveys, importing-push-tokens, inbox-exploration, installing-posthog-from-chat, installing-posthog-in-a-codebase, instrument-error-tracking, instrument-feature-flags, instrument-integration, instrument-llm-analytics, instrument-logs, instrument-metrics, instrument-product-analytics, instrument-reverse-proxy, instrument-tracing, investigate-metric, investigating-ci-failures, investigating-error-issue, investigating-logs, investigating-metric-anomalies, investigating-replay, linking-errors-to-traces, managing-endpoint-versions, managing-experiment-lifecycle, managing-llm-prompts, managing-path-cleaning-rules, managing-reminders, managing-self-driving-spend, managing-streamlit-apps, managing-subscriptions, measuring-email-performance, migrating-from-customer-io, migrating-from-email-providers, migrating-from-fivetran, modeling-activation-metrics, modeling-conversion-metrics, modeling-dimension-tables, modeling-product-usage-metrics, modeling-revenue-metrics, modeling-warehouse-foundations, prioritizing-my-inbox, querying-canvas-data, querying-posthog-data, resolving-ingestion-warnings, review-hog-authoring, review-hog-blind-spots-general, review-hog-perspective-contracts-security, review-hog-perspective-logic-correctness, review-hog-perspective-performance-reliability, review-hog-resolution-criteria, review-hog-resolution-criteria-gaps, review-hog-resolution-criteria-small, and 155 more.

## How Claude uses it safely

**Use it**

- The skills act on PostHog through the **PostHog connector** (`mcp__PostHog__exec`, plus `render-ui` to show results). If it is not connected, say so and suggest connecting it; do not ask for a personal API key in chat.
- The PostHog connector can also serve skills itself; if it offers one with the same name, either copy is fine, but don't run both.
- Read-only by default. Ask before anything that changes the project: creating, editing or deleting feature flags, experiments, surveys, dashboards, alerts, cohorts, workflows or data sources, and before sending any message or email through PostHog.
- For adding PostHog to an app, use the `skills/posthog/integration` skills. Keep the project key in environment config, mask inputs in session recordings (passwords, seed phrases, wallet addresses, card fields), and never record pages that show secrets.
- Recordings, events and person properties can hold users' personal data: summarize patterns rather than copying personal details into answers or files.

## How it works

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Use points

- See where users drop off
- Set up a feature flag
- Add tracking to an app
- Build a dashboard
- When to use it, from the skill: Use for any PostHog task.
- As part of a bigger job: Web app: vercel-react and impeccable to build, playwright-browser to test, posthog to measure.

## Help points

- Uses PostHog's own official skills.
- Covers analytics, funnels and session replays.
- Covers error tracking, feature flags and experiments.
- Covers dashboards and adding PostHog to an app.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- Decisions from real user behaviour.
- Decisions from data.
- Safer feature launches.
- One tool for many product questions.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Product teams, growth, SaaS, apps

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “Show me the sign-up funnel for last week in PostHog.”
- “Add PostHog to my Next.js app.”
- “Build a sign-up funnel.”
- “Set up a feature flag for this release.”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).

## Rules and limits

- The skills act on PostHog through the PostHog connector (mcpPostHogexec, plus render-ui to show results). If it is not connected, say so and suggest connecting it; do not ask for a personal API key in chat.
- The PostHog connector can also serve skills itself; if it offers one with the same name, either copy is fine, but don't run both.
- Read-only by default. Ask before anything that changes the project: creating, editing or deleting feature flags, experiments, surveys, dashboards, alerts, cohorts, workflows or data sources, and before sending...
- For adding PostHog to an app, use the skills/posthog/integration skills. Keep the project key in environment config, mask inputs in session recordings (passwords, seed phrases, wallet addresses, card fields)...
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/bvt-app-observability.svg" width="20" alt=""> [**App Observability (privacy-safe)**](../../../bvt-app-playbooks/skills/bvt-app-observability) (`bvt-app-observability`): Adds crash reporting, error tracking and privacy safe analytics to crypto apps without leaking wallet addresses, balances or key material.
- <img src="../../../../docs/icons/vercel-react.svg" width="20" alt=""> [**Vercel React**](../../../bvt-skill-loaders/skills/vercel-react) (`vercel-react`): Vercel's official skills: React and Next.js performance best practices, component composition patterns, view transitions, web design and writing…
- <img src="../../../../docs/icons/firebase.svg" width="20" alt=""> [**Firebase**](../../../bvt-skill-loaders/skills/firebase) (`firebase`): Firebase's official skills: Firestore, Auth, security rules (writing and auditing), Remote Config, Analytics, App Hosting, Data Connect, Cloud…

## Tips and common mistakes

- Decide which events matter before tracking everything.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is it official?** Yes, it loads PostHog's own skills.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [PostHog/skills](https://github.com/PostHog/skills), licence: MIT, at the reviewed commit `7dcf60cbc7`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`posthog.zip`](../../../../dist/posthog.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
