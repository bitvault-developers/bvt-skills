<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/day-trader.svg" width="96" align="right" alt="Day Trader symbol">

# Day Trader

`day-trader` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> 11 day-trading skills (stock analysis, scanner, news, risk sizing, entry/exit timing, alerts, congressional-trade tracker, broker order executor).

## What it is

11 day-trading skills: stock analysis, scanner, news, risk sizing, entry and exit timing, alerts and a congressional-trade tracker, using free Yahoo and SEC data.

In the skill's own words: 11 day-trading skills (stock analysis, scanner, news, risk sizing, entry/exit timing, alerts, congressional-trade tracker, broker order executor). Free Yahoo/SEC data, no API key for analysis. Use for stock trading research and setups. Educational, not investment advice.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Researching a stock means collecting prices, news, filings and risk numbers from many places before any decision.

## What it does

- Jakeschincariol/day-trader-skill (11 skills) for day-trading research on free public data.
- **How the loader works:** on first use it fetches Jakeschincariol/day-trader-skill at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[Jakeschincariol/day-trader-skill](https://github.com/Jakeschincariol/day-trader-skill):** 11 skill files at the pinned commit `3d0f4ef`

- **trader-alerts:** Price Alerts. Rings when a price, a stop or the opening bell hits. Turns the trade plan into three alerts in one go (the stop, the target and "flat by close" at your…
- **trader-analyst:** The Earnings Analyst. Reads a company's reported numbers straight from SEC EDGAR (XBRL company facts from its 10-Qs and 10-Ks, plus the latest earnings 8-K and its press…
- **trader-broker:** Order Executor. Sends approved orders to your broker, paper trading by default, never without your yes. Shows each order as a plain ticket (a bracket shows its…
- **trader-budget:** Budget Manager. Sizes every position to your budget and your max loss per trade. Reads the trade plan from trader-exit (entry, stop, target), finds the whole shares that…
- **trader-entry:** Entry Timer. Watches a setup bar by bar and tells you the moment to get in. Reads free Yahoo 1-minute or 5-minute bars, builds the opening range (the first 15 minutes by…
- **trader-exit:** Exit Planner. Sets your stop and your target before you enter, so you know when to get out. Reads the entry from trader-entry (or a price you give), puts the stop at the…
- **trader-news:** News Monitor. Tracks breaking news on every stock you watch and flags what moves it: Yahoo Finance headlines per ticker, each company's 8-K filings on SEC EDGAR…
- **trader-pelosi:** The Pelosi Tracker. Watches the stock trades members of Congress must disclose under the STOCK Act: reads the House Clerk's public Periodic Transaction Reports (PTRs) as…
- **trader-risk:** Risk Manager. Checks every trade against your limits and stops anything over them, before it can reach the broker. For a day trade: a stop is required, the loss at the…
- **trader-scanner:** Chart Scanner. Scans thousands of charts for setups: opening-range breakouts, flags, oversold bounces. Builds the list of US-listed common stocks, ordinary shares and…
- **trader-timemachine:** Time Machine. Replays every possible outcome of a trade before you risk a dollar: 10,000 simulated sessions plus every past time the setup fired. Takes the plan from…

## How Claude uses it safely

**Use it**

- The analysis skills (scanner, analyst, news, risk, entry, exit, alerts, pelosi, timemachine, budget) use free Yahoo/SEC data and need no keys.
- This is market research and education, not investment advice: present data and setups neutrally, never tell the user to buy, sell or hold, and keep the skill's own risk limits.
- trader-broker places real orders through the user's own Alpaca/IBKR account. Keep its defaults: paper trading unless the user sets live, keys only in env/config files (never in chat), and one explicit per-order confirmation before anything is sent. Never place, size or close a live position without the user's yes for that specific order. Ask the user before setting up any broker connection.
- Ask the user before a skill installs tools, uses their accounts, spends money, or changes anything outside the working folder.

## How it works

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Use points

- Study a stock
- Size a position by risk
- Scan for setups
- Read recent news on a ticker
- When to use it, from the skill: Use for stock trading research and setups.

## Help points

- Analyses a stock with free market and filing data.
- Scans for setups and reads news.
- Sizes risk and times entries and exits.
- Includes alerts and other trading skills.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- Structured trading research with free data.
- Research in one place.
- A consistent method.
- No API key for analysis.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Trading education, personal research

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “Analyse this stock's setup and show the risk size.”
- “Analyse this stock for me.”
- “Scan for stocks with unusual volume.”
- “Size a position with 1% risk.”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).

## Rules and limits

- Educational only. It is not investment advice, and Claude does not place trades. Official framework skills (6) Skills written by the companies behind the tools, so the advice matches the latest versions. Where it is used: App and web development, AI products, blockchain
- This is market research and education, not investment advice: present data and setups neutrally, never tell the user to buy, sell or hold, and keep the skill's own risk limits.
- trader-broker places real orders through the user's own Alpaca/IBKR account. Keep its defaults: paper trading unless the user sets live, keys only in env/config files (never in chat), and one explicit...
- Fetch the pinned commit only; never switch to a newer upstream version unless the user asks. If the fetch fails, say so and stop instead of improvising a skill from memory.
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/last30days.svg" width="20" alt=""> [**Last 30 Days**](../../../bvt-skill-loaders/skills/last30days) (`last30days`): Research what people are saying about any topic in the last 30 days across Reddit, X, YouTube, TikTok, Hacker News, Polymarket, GitHub and the web…
- <img src="../../../../docs/icons/skill-library.svg" width="20" alt=""> [**Skill Library**](../../../bvt-skill-loaders/skills/skill-library) (`skill-library`): On-demand library of about 780 skills (engineering, DevOps, product, executive advisors, finance, stock and crypto trading, web3/DeFi/NFT, marketing…
- <img src="../../../../docs/icons/bvt-charts-and-market-viz.svg" width="20" alt=""> [**Charts &amp; Market Visualization**](../../../bvt-app-playbooks/skills/bvt-charts-and-market-viz) (`bvt-charts-and-market-viz`): Implements charts and market data visualization for crypto apps including candlestick charts, portfolio and sparkline views, and performant rendering…

## Tips and common mistakes

- Treat it as study material, not as instructions to trade.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is this investment advice?** No. It is educational only.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [Jakeschincariol/day-trader-skill](https://github.com/Jakeschincariol/day-trader-skill), at the reviewed commit `3d0f4ef698`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`day-trader.zip`](../../../../dist/day-trader.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
