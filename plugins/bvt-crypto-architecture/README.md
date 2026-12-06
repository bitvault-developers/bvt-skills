<!-- bvt-docs:top:start -->
<p align="center"><img src=".claude-plugin/icon.png" width="112" alt="BVT Crypto Architecture symbol"></p>

# BVT Crypto Architecture

<p align="center"><code>bvt-crypto-architecture</code> · version 1.1.0 · 19 skills · MIT licence · by the BitVault Founding Team</p>
<!-- bvt-docs:top:end -->

19 Claude skills with the architecture rules the BitVault team builds by: exchange, wallet, trading, custody, fiat, stablecoins, oracles, bridges, tokens, mining pools, explorers and indexing.

| Skill | Use it for |
|---|---|
| <img src="../../docs/icons/block-explorer-architecture.svg" width="28" alt=""> [`block-explorer-architecture`](skills/block-explorer-architecture) | Builds a block explorer for a proof-of-work UTXO chain and an EVM chain. |
| <img src="../../docs/icons/blockchain-indexing.svg" width="28" alt=""> [`blockchain-indexing`](skills/blockchain-indexing) | Indexes on-chain data for applications. |
| <img src="../../docs/icons/bridge-architecture.svg" width="28" alt=""> [`bridge-architecture`](skills/bridge-architecture) | Designs and audits a custody-backed bridge between a layer one chain and a layer two chain. |
| <img src="../../docs/icons/bvtex-exchange-architecture.svg" width="28" alt=""> [`bvtex-exchange-architecture`](skills/bvtex-exchange-architecture) | Designs a centralized crypto exchange. |
| <img src="../../docs/icons/bvtwallet-architecture.svg" width="28" alt=""> [`bvtwallet-architecture`](skills/bvtwallet-architecture) | Builds self-custody wallet features across web, mobile and browser extension builds. |
| <img src="../../docs/icons/custody-and-key-management.svg" width="28" alt=""> [`custody-and-key-management`](skills/custody-and-key-management) | Designs custody for exchange and treasury funds. |
| <img src="../../docs/icons/deposit-sweeping-and-reconciliation.svg" width="28" alt=""> [`deposit-sweeping-and-reconciliation`](skills/deposit-sweeping-and-reconciliation) | Implements deposit detection, crediting and sweeping for an exchange. |
| <img src="../../docs/icons/exchange-ledger-accounting.svg" width="28" alt=""> [`exchange-ledger-accounting`](skills/exchange-ledger-accounting) | Designs and audits an exchange internal balance ledger using double-entry accounting. |
| <img src="../../docs/icons/fiat-ramp-and-card.svg" width="28" alt=""> [`fiat-ramp-and-card`](skills/fiat-ramp-and-card) | Integrates fiat on-ramp and off-ramp providers and crypto card issuing. |
| <img src="../../docs/icons/india-vasp-compliance.svg" width="28" alt=""> [`india-vasp-compliance`](skills/india-vasp-compliance) | Translates India virtual digital asset regulatory obligations into engineering requirements. |
| <img src="../../docs/icons/liquidity-and-market-making.svg" width="28" alt=""> [`liquidity-and-market-making`](skills/liquidity-and-market-making) | Plans liquidity for a new exchange or token pair. |
| <img src="../../docs/icons/market-data-feeds.svg" width="28" alt=""> [`market-data-feeds`](skills/market-data-feeds) | Builds exchange market data distribution. |
| <img src="../../docs/icons/matching-engine-design.svg" width="28" alt=""> [`matching-engine-design`](skills/matching-engine-design) | Designs and reviews an order matching engine. |
| <img src="../../docs/icons/mining-pool-architecture.svg" width="28" alt=""> [`mining-pool-architecture`](skills/mining-pool-architecture) | Designs and operates a cryptocurrency mining pool. |
| <img src="../../docs/icons/oracle-integration.svg" width="28" alt=""> [`oracle-integration`](skills/oracle-integration) | Integrates and hardens price and foreign exchange oracles for crypto protocols. |
| <img src="../../docs/icons/stablecoin-mechanics.svg" width="28" alt=""> [`stablecoin-mechanics`](skills/stablecoin-mechanics) | Designs and maintains fiat-pegged stablecoins: a USD stablecoin backed one to one by USDC or USDT, and a local-currency stablecoin (for example INR) backed by USDC with a USD to INR foreign exchange oracle. |
| <img src="../../docs/icons/token-listing-metadata.svg" width="28" alt=""> [`token-listing-metadata`](skills/token-listing-metadata) | Prepares token metadata and listing submissions. |
| <img src="../../docs/icons/trading-api-design.svg" width="28" alt=""> [`trading-api-design`](skills/trading-api-design) | Designs an exchange public and private trading API. |
| <img src="../../docs/icons/wrapped-token-factory.svg" width="28" alt=""> [`wrapped-token-factory`](skills/wrapped-token-factory) | Deploys and registers wrapped ERC-20 tokens through a wrapped-token factory contract. |

## Install

```text
/plugin install bvt-crypto-architecture --marketplace bitvault-developers/bvt-skills
```

Or download single skills as zips from the [latest release](https://github.com/bitvault-developers/bvt-skills/releases/latest) or the [`dist`](../../dist) folder and upload them where you add skills in Claude's settings.

## Important

These playbooks are engineering guidance, not a security audit and not legal advice. Have any exchange or wallet that holds real money audited by professionals, and check the law in every country you serve.

<!-- bvt-docs:more:start -->
## Why it exists

Each guide explains how the system is built, the order to build it in, and the mistakes that lose money: balances that do not add up, deposits credited twice, a bridge that mints without backing.

They are engineering guidance. They are not a security audit and not legal advice.

## Skill pages

Each skill in the table at the top has its own page with its full description: the problem it solves, what it does, use points, help points, benefit points, example requests, tips, and questions and answers. Tap a skill's name to open it.

## Key benefits

- A clear design before code is written.
- Ledgers that always add up.
- Deposits and withdrawals that cannot be counted twice.
- Custody split into safe tiers.
- Market data that recovers from gaps.
- APIs that are safe to retry.
- Compliance turned into engineering tasks.
- A shared language for the whole team.

## Typical workflows

1. Exchange: architecture, ledger, matching engine, market data, trading API, custody, deposits.
2. Token: stablecoin or wrapped token, oracle, listing metadata.
3. Chain tools: indexing, block explorer, bridge, mining pool.

## How it works, step by step

1. You describe the system you want to build or fix.
2. Claude loads the matching guide.
3. It lays out the parts and how they talk.
4. It gives the safe build order.
5. It lists the failure cases and how to handle them.
6. It says what needs an audit or legal check.

## Help points

- Shows the whole system before you commit to code.
- Warns about money-losing mistakes early.
- Gives engineers and founders one picture.
- Prepares you for an audit.

## Benefit points

- Fewer redesigns.
- Safer user funds.
- Faster reviews.
- Clearer plans for investors and partners.

These say what the plugin helps with. They are not measured results or promises.

## What you get

- A design with parts, data and flows.
- A build order.
- A list of risks and controls.
- Code or schema sketches where useful.

## Who it is for

Exchange, wallet and chain builders, architects, backend engineers, founders and compliance leads.

## Tips and common mistakes

- Build the ledger first; everything else depends on it.
- Decide failure handling before the happy path.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Can it design my exchange?** It gives the design and build order. You still need engineers, audits and licences.
- **Does it cover my country's law?** One guide covers India. For others, use a local adviser.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../LICENSE). Any outside tool a skill uses keeps its own licence.

---

Part of [BVT Skills](../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../docs/SKILLS.md).
<!-- bvt-docs:more:end -->
