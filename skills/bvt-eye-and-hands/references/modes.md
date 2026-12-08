# The hybrid router

"Hybrid" means: many tools, one plan. Scripts do the repeatable work. Agents explore. Eyes review. Data decides what to test first.

## Flow from request to report

```
user request
   |
L0 Memory      read ./.bvt-eye-hands/memory.md (URLs, allowed hosts, locators, flaky areas)
   |
L1 Priority    what to test first: user's words > recent errors and top paths (PostHog) > changed files (git diff) > site map
   |
L2 Runtime     cloud workspace headless (default) | user's Windows PC headed | user's own Chrome (--real-chrome) | remote browser | real device
   |
L3 Mode        audit, vision, flow (one or many users), explore, codify, heal, visual and design diff,
               live feed and memory, API, journeys, packs, hand off
   |
L4 Verify      proof from a second source: on-chain (Blockscout), price (CoinGecko), mailbox (OTP), headers
   |
L5 Report      report.mjs (HTML + PDF), short result + file paths, notify.mjs if the user asked; update memory
```

## Modes

| Mode | Use it when | Tool | Output |
|---|---|---|---|
| A Audit | check quality of a page or site | `eye.mjs all` and single audits | Markdown + JSON reports |
| B Vision | "does it look right", charts, layout | `eye.mjs look/responsive/i18n` then Read the PNGs | findings list |
| C Flow | a task with steps | `hands.mjs flow` | pass/fail, screenshots, error-context |
| D Explore | unknown page, no test yet | `pw.mjs cli` (official agent CLI) | refs, notes, then a flow |
| E Codify | make it permanent | `hands.mjs flow --codify`, `init-tests`, Test Agents | a `.spec.ts` file |
| F Heal | a flow or test fails | `hands.mjs heal` (flows, automatic), `triage.mjs` + `pw.mjs trace` (specs) | repaired targets, or a bug report |
| F3 Flaky | sometimes fails | `hands.mjs flow --repeat 5` | stable / flaky / fails |
| G Visual diff | did the look change | `eye.mjs visual` or `toHaveScreenshot` | diff image |
| G2 Browsers | Safari / Firefox differences | `eye.mjs browsers` | side-by-side table, diff images |
| H Live and memory | live feed health, slow-after-a-while pages | `eye.mjs ws`, `eye.mjs memory` | report |
| I API | backend against its OpenAPI file | `api.mjs check` | report, API spec |
| J Journeys | what real users do | `journey.mjs` | priority list, draft flows |
| K Packs | exchange, wallet, extension, 2FA, test data | templates + packs-crypto.md, `data.mjs` | specs |
| L Hand off | Playwright is the wrong tool | see table below | handed to the right tool |
| O Plain English | steps in plain words, no selectors | `{ "do": "..." }` steps: cache → word match → AI outline → AI screenshot (references/plain-english.md) | same flow output + ledger.md |
| N Real Chrome | the user's own Chrome and logins, on their PC | `--real-chrome` (references/real-chrome.md) | same reports; badge, Chrome's bar, Stop |

## Rules of the router

1. A saved test exists: run it (mode E output) before anything else.
2. Every useful exploration ends in a flow file or a spec. Exploration that is not saved is lost work.
3. Vision reviews; it does not drive. Act through roles and names (the page structure). Judge with screenshots.
4. Healing may change locators and waits. It must not delete or weaken a check. Three tries at most. Show the diff.
5. Agents (explore, vision) cost more and give different results each run. Use them to discover. Use scripts to repeat.

## Which tool when

| Situation | Use | Why |
|---|---|---|
| Repeatable check, regression, CI | `@playwright/test` spec | same result every time, cheap |
| Quick quality check of a URL | `eye.mjs` | one command, no test project needed |
| One-off task with steps | `hands.mjs flow` | records proof; can become a spec |
| Unknown page, first look | `pw.mjs cli` | page structure with refs, low token cost |
| Slow page, memory leak, deep CSS or network question | Chrome DevTools MCP (if connected) | performance traces, heap snapshots |
| The user's real logged-in browser is needed | `--real-chrome` on their PC (BVT's own extension), or Claude in Chrome (if connected) | real profile; ask before acting; the two never share a tab |
| OS file picker, native dialog, desktop window | desktop computer use (if connected) | Playwright cannot reach OS screens |
| React Native / Expo screen | Maestro on the user's PC | native UI needs a mobile tool |
| Tauri app window | `hands.mjs init-tauri` (WebdriverIO: tauri-driver, or the embedded driver incl. macOS) | real app, web page + Rust together |
| Real Safari / iPhone | a real-device service | WebKit build is close to Safari, not equal |
| Many browsers in parallel, a site this workspace cannot reach, or a run to watch live | `--remote cloudflare` (Cloudflare Browser Run, `--live-view`, `--recording`), or any service with `--cdp` | scale beyond one machine |

Gear rule for one step: saved locator first, then word match, then AI on the page outline, then AI on the screenshot. Shift down again by saving what worked.

Switch rule: start with a script. No script: explore, then save one. Reach for another tool only for what only that tool can do.

## Parallel work (subagents)

Only when the user asks for subagents. One planner splits the pages or flows. Each worker gets its own output folder (`--out`) and its own login state file. One reviewer reads the reports before anything is reported as done. Shared accounts (one staging wallet) must not be used by two workers at once.
