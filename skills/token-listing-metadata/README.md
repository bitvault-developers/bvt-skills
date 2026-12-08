<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/token-listing-metadata.svg" width="96" align="right" alt="Token Listing &amp; Metadata symbol">

# Token Listing &amp; Metadata

`token-listing-metadata` · part of [BVT Crypto Architecture](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Prepares token metadata and listing submissions.

## What it is

Prepares token metadata and listing submissions: token lists, logos, and CoinGecko or CoinMarketCap applications.

In the skill's own words: Prepares token metadata and listing submissions. Use when producing a token list conforming to the Uniswap schema, validating and versioning it, generating logo assets, or assembling a CoinGecko or CoinMarketCap listing application. A name, symbol, logo or decimals change is a patch version; an address or chain id change is a major version treated as a removal plus an addition.

It is one of 19 skills in the [BVT Crypto Architecture](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Wallets, trackers and exchanges show a token correctly only if its details are submitted in the right form. Missing data means no logo, no price and no trust.

## What it does

- **Token list (Uniswap schema):** Schema id: https://uniswap.org/tokenlist.schema.json. Validate in CI with ajv — an invalid list fails silently in some consumers and loudly in others.
- **Versioning (semver, and the rule people get wrong):** patch — name, symbol, logo or decimals changed
- **Logos:** PNG, 200×200, transparent background, square, centred, no padding beyond the glyph. Source assets that arrive as JPEG on white require background removal every time — automate it and check the output, since edge halos...
- **CoinGecko / CoinMarketCap submission:** Both expect: verified contract on an explorer · working website with a clear description · public team or a credible presence · a live public API exposing price, 24h volume and order book depth for the trading venue ·...
- **Metadata gaps to close before submitting:** A factory-generated set often has no coingeckoId and no logoURI. Decide the standin explicitly, record it, and do not let a placeholder ship as if it were real metadata.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Token list (Uniswap schema)**

- Schema id: `https://uniswap.org/tokenlist.schema.json`. Validate in CI with `ajv` — an invalid list fails silently in some consumers and loudly in others.
- Required per token: `chainId`, `address` (checksummed), `name`, `symbol`, `decimals`. Optional: `logoURI`, `tags`, `extensions`.

**Versioning (semver, and the rule people get wrong)**

- **patch** — name, symbol, logo or decimals changed
- **minor** — token added
- **major** — token **removed**, or an **address or chainId changed** (treated as a remove plus an add)
- Never silently repoint an address in place. A consumer that cached the old entry now holds a wrong mapping with no signal that anything changed.

**Logos**

- PNG, **200×200**, transparent background, square, centred, no padding beyond the glyph. Source assets that arrive as JPEG on white require background removal every time — automate it and check the output, since edge halos survive naive thresholding. Serve over HTTPS from a stable path; a changing logo URL is a patch bump.
- For a large token set, generate deterministically: `logos//.png`, and fail the build on any missing file rather than shipping a list with blank icons.

**CoinGecko / CoinMarketCap submission**

- Both expect: verified contract on an explorer · working website with a clear description · public team or a credible presence · a **live public API** exposing price, 24h volume and order book depth for the trading venue · circulating supply methodology · social/community links.
- Reality: review typically runs **~2–6 weeks**; a token remains **"Untracked"** until it trades on a venue the aggregator already tracks. Listing your own exchange with the aggregator is therefore usually the prerequisite step, not the token listing itself.

**Metadata gaps to close before submitting**

- A factory-generated set often has no `coingeckoId` and no `logoURI`. Decide the standin explicitly, record it, and do not let a placeholder ship as if it were real metadata.

</details>

## How it works

1. You describe the system you want to build or fix.
2. Claude loads the matching guide.
3. It lays out the parts and how they talk.
4. It gives the safe build order.
5. It lists the failure cases and how to handle them.
6. It says what needs an audit or legal check.

## Use points

- Make a token list
- Prepare logo files
- Fill a listing form
- When to use it, from the skill: Use when producing a token list conforming to the Uniswap schema, validating and versioning it, generating logo assets, or assembling a CoinGecko or CoinMarketCap listing application.

## Help points

- Prepares token lists.
- Prepares logos to each site's rules.
- Prepares CoinGecko and CoinMarketCap applications.
- Keeps details consistent.
- Shows the whole system before you commit to code.
- Warns about money-losing mistakes early.
- Gives engineers and founders one picture.
- Prepares you for an audit.

## Benefit points

- Listings accepted faster with correct data. Smart contract and token playbooks (8) Writing, checking and changing contracts safely. Where it is used: Blockchain projects, DeFi, token issuers, auditors
- A token that shows correctly everywhere.
- Faster listing reviews.
- One source of truth.
- Fewer redesigns.
- Safer user funds.
- Faster reviews.
- Clearer plans for investors and partners.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Crypto exchanges, brokers, payment companies, fintech, trading firms

Typical users: Exchange, wallet and chain builders, architects, backend engineers, founders and compliance leads.

## Say to Claude

- “Prepare the CoinGecko listing data for my token.”
- “Prepare my token for CoinGecko.”
- “Create a token list entry.”
- “What do listing sites need from me?”

## What you get

- A design with parts, data and flows.
- A build order.
- A list of risks and controls.
- Code or schema sketches where useful.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Never silently repoint an address in place. A consumer that cached the old entry now holds a wrong mapping with no signal that anything changed.
- A factory-generated set often has no coingeckoId and no logoURI. Decide the standin explicitly, record it, and do not let a placeholder ship as if it were real metadata.
- Not a security audit and not legal advice.
- Laws differ by country and change; check the current rules.

## Works well with

- <img src="../../../../docs/icons/bvt-branding-and-docs.svg" width="20" alt=""> [**Branding &amp; Documentation Conventions**](../../../bvt-chain-ops/skills/bvt-branding-and-docs) (`bvt-branding-and-docs`): Applies naming, attribution and documentation conventions to any external deliverable of a crypto project.
- <img src="../../../../docs/icons/block-explorer-architecture.svg" width="20" alt=""> [**Block Explorer Architecture**](../../../bvt-crypto-architecture/skills/block-explorer-architecture) (`block-explorer-architecture`): Builds a block explorer for a proof-of-work UTXO chain and an EVM chain.
- <img src="../../../../docs/icons/wrapped-token-factory.svg" width="20" alt=""> [**Wrapped Token Factory**](../../../bvt-crypto-architecture/skills/wrapped-token-factory) (`wrapped-token-factory`): Deploys and registers wrapped ERC-20 tokens through a wrapped-token factory contract.

## Tips and common mistakes

- Use exactly the same name, symbol and decimals everywhere.
- Build the ledger first; everything else depends on it.
- Decide failure handling before the happy path.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Does it guarantee a listing?** No. Each site decides.
- **Can it design my exchange?** It gives the design and build order. You still need engineers, audits and licences.
- **Does it cover my country's law?** One guide covers India. For others, use a local adviser.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../../../LICENSE). Any outside tool it uses keeps its own licence.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-crypto-architecture@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`token-listing-metadata.zip`](../../../../dist/token-listing-metadata.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
