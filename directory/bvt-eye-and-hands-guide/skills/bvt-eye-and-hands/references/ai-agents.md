# AI layers: explore, generate, heal, review

Versions are in `S/pins.json`. Installing anything needs the user's yes.

## 1. Official agent CLI (explore mode) - already inside Playwright 1.62+

No install needed. It keeps a browser open between commands and answers with the page structure and element refs.

> *Guide edition: the command for this step is left out. Do the step by hand using the rules in this section.*

- *(a full-edition tool: do this step by hand)* lists every command. *(a full-edition tool: do this step by hand)* prints the path of Microsoft's own playwright-cli SKILL.md that ships with Playwright. Read that file for the full command guide.
- As root in a Linux container Chromium needs no-sandbox. `pw.mjs` writes `.playwright/cli.config.json` for that by itself.

## 2. Test Agents (planner, generator, healer)

*(a full-edition tool: do this step by hand)*. An MCP server gives a chat client browser tools. In a cloud container start it with `--headless --no-sandbox`. Use it only when the client is set up for MCP and a long interactive session is wanted. For Claude with a shell, the CLI above does the same with fewer tokens (Microsoft's docs say so; no independent measurement was found).
Pin the version. Do not run `@latest` unpinned.

## 4. Chrome DevTools MCP (optional deep quality pack)

## 5. Vision review (the EYE)

Screenshots made by `eye.mjs look`, `responsive`, `i18n`, `visual`, `browsers` are read with the Read tool. When there are more than two, first run *(a full-edition tool: do this step by hand)* and Read the one sheet image: each picture is numbered and named, and one image costs far fewer tokens than many. Open a single full screenshot only where the sheet shows a problem. Checklist:

- alignment and spacing: anything off-grid, overlapping or touching the edge
- text: cut off, overflowing, wrong language, placeholder text left in
- images: broken, stretched, missing
- states: empty lists, loading spinners stuck, error banners
- contrast: light grey on white, text over images
- numbers: prices, balances and decimals look sane; no `NaN`, `undefined`, `null`
- phone view: sideways scroll, tiny tap targets, fixed bars covering content
- brand: colours and fonts match the product theme the user gave

Vision judges. It does not click by coordinates. For a canvas-only screen (chart, game) see packs-platform.md.

## 5b. Numbered marks: vision that acts with stable locators

`eye.mjs marks <url>` draws a gold number on every control and saves a map from number to a stable target. This is the "set of marks" idea that vision agents use, with one difference: the action is recorded as role + name / label, not as a screen position, so it can be replayed and turned into a test.

- Claude Reads the numbered picture, decides "click 7", and `hands.mjs act click 7` does it and records the stable target (flows.md).
- Use it when the picture explains the page better than the text structure (dashboards, charts with buttons, crowded forms). For text-heavy pages the agent CLI (section 1) is cheaper.
- A control with no name and no label gets no stable target: the marks report lists it. That is also an accessibility bug worth reporting.

## 6. Natural-language agents (Stagehand, Midscene and similar)

Not included. They need an extra model key, cost more, and give different results each run. Public benchmark scores for web agents are high, but no neutral study compares them with scripted tests for regression work. Consider one only for a screen with no stable structure at all.

## Turning exploration into a test (always do this)

1. Explore with the CLI. Note the roles and names that worked.
2. Write a flow JSON (flows.md) with those targets and at least one `expect...` step per goal.
3. Run it: `hands.mjs flow x.json`.
4. Codify: add *(a full-edition tool: do this step by hand)*. Save stable locators in memory: `memory.mjs locator <name> '<target>'`.
