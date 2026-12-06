<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/fiat-ramp-and-card.svg" width="96" align="right" alt="Fiat Ramp &amp; Card Programme symbol">

# Fiat Ramp &amp; Card Programme

`fiat-ramp-and-card` · part of [BVT Crypto Architecture](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Integrates fiat on-ramp and off-ramp providers and crypto card issuing.

## What it is

Integrates money on-ramp and off-ramp providers and crypto card issuing: providers, payment rails, settlement, chargebacks and KYC.

In the skill's own words: Integrates fiat on-ramp and off-ramp providers and crypto card issuing. Use when evaluating ramp aggregators, integrating payment rails, handling settlement, chargebacks and refunds, mapping know-your-customer handoff between provider and platform, or scoping a card programme. Provider selection is constrained by jurisdiction and licensing rather than by API quality.

It is one of 19 skills in the [BVT Crypto Architecture](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Users want to buy crypto with their bank money and spend it with a card. That needs providers, payment rails and identity checks, each with risks such as chargebacks.

## What it does

- **Choose on licensing first:** Rank candidates by: jurisdictions covered · licences held · supported rails · settlement asset and timing · KYC model · fees · chargeback liability. API quality is the last tiebreak, not the first filter.
- **KYC handoff — decide this explicitly:** Either the provider owns KYC (they verify, you receive a verified-user signal) or you do (you verify, they rely on it). Ambiguity here is a compliance failure, not an integration detail.
- **Order lifecycle:** quote → user authorises → payment initiated → payment confirmed → crypto delivered → settled
- **Rails (India context):** UPI, IMPS/NEFT/RTGS, cards. UPI is instant and low-cost but has per-transaction caps and a high dispute rate on some categories.
- **Off-ramp:** Payouts to a bank account verified as belonging to the KYC'd user. Name matching is mandatory. Off-ramp is where AML scrutiny concentrates; apply source-of-funds checks above thresholds and screen the destination.
- **Card programme:** You will need a BIN sponsor and an issuer processor. Scope: authorisation flow (real-time balance/crypto conversion at auth time), settlement funding, decline handling, disputes, PCI scope (aim to stay out of it via the...

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Choose on licensing first**

- Rank candidates by: **jurisdictions covered · licences held · supported rails · settlement asset and timing · KYC model · fees · chargeback liability**. API quality is the last tiebreak, not the first filter. A superior API from a provider not licensed in your users' jurisdiction is unusable.
- **Aggregator vs direct:** an aggregator (Onramper-style) gives many providers through one integration with fallback routing and faster launch, at a fee premium and less control. Direct integration is cheaper at volume and gives better support paths. Start with an aggregator; move high-volume corridors direct later.

**KYC handoff — decide this explicitly**

- Either the provider owns KYC (they verify, you receive a verified-user signal) or you do (you verify, they rely on it). **Ambiguity here is a compliance failure**, not an integration detail. Document who holds the records, who files reports, and what data crosses the boundary. For India, see `india-vasp-compliance` — your own VASP obligations do not disappear because a provider also performs KYC.

**Order lifecycle**

- `quote → user authorises → payment initiated → payment confirmed → crypto delivered → settled`
- Quotes expire; hold the rate for a bounded window and show the expiry.
- Webhooks are the source of truth for state. **Verify signatures, and treat every webhook as idempotent** — providers redeliver.
- Reconcile provider-reported settlements against your ledger daily.

**Rails (India context)**

- UPI, IMPS/NEFT/RTGS, cards. UPI is instant and low-cost but has per-transaction caps and a high dispute rate on some categories. Card payments carry **chargeback risk on an irreversible crypto delivery** — either delay delivery past the chargeback window, or accept and price the loss. Decide deliberately.

**Off-ramp**

- Payouts to a **bank account verified as belonging to the KYC'd user**. Name matching is mandatory. Off-ramp is where AML scrutiny concentrates; apply source-of-funds checks above thresholds and screen the destination.

**Card programme**

- You will need a BIN sponsor and an issuer processor. Scope: authorisation flow (real-time balance/crypto conversion at auth time), settlement funding, decline handling, disputes, PCI scope (aim to stay out of it via the processor), and a spend-control ruleset. This is a licensed-partner project with a long lead time — start the partner conversation before the engineering.

</details>

## How it works

1. You describe the system you want to build or fix.
2. Claude loads the matching guide.
3. It lays out the parts and how they talk.
4. It gives the safe build order.
5. It lists the failure cases and how to handle them.
6. It says what needs an audit or legal check.

## Use points

- Choose a ramp provider
- Plan a crypto card
- Handle refunds
- When to use it, from the skill: Use when evaluating ramp aggregators, integrating payment rails, handling settlement, chargebacks and refunds, mapping know-your-customer handoff between provider and platform, or scoping a card programme.

## Help points

- Compares on-ramp and off-ramp providers.
- Explains payment rails and settlement.
- Covers card issuing.
- Handles chargebacks and KYC.
- Shows the whole system before you commit to code.
- Warns about money-losing mistakes early.
- Gives engineers and founders one picture.
- Prepares you for an audit.

## Benefit points

- Users can move between bank money and crypto.
- An easier way in and out for users.
- Known costs and risks.
- A provider choice with reasons.
- Fewer redesigns.
- Safer user funds.
- Faster reviews.
- Clearer plans for investors and partners.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Crypto exchanges, brokers, payment companies, fintech, trading firms

Typical users: Exchange, wallet and chain builders, architects, backend engineers, founders and compliance leads.

## Say to Claude

- “Compare on-ramp providers for India.”
- “Add a buy-with-card option to my wallet.”
- “How do chargebacks affect a crypto ramp?”
- “What is needed to issue a crypto card?”

## What you get

- A design with parts, data and flows.
- A build order.
- A list of risks and controls.
- Code or schema sketches where useful.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Not a security audit and not legal advice.
- Laws differ by country and change; check the current rules.

## Works well with

- <img src="../../../../docs/icons/india-vasp-compliance.svg" width="20" alt=""> [**India VASP Compliance → Engineering Requirements**](../../../bvt-crypto-architecture/skills/india-vasp-compliance) (`india-vasp-compliance`): Translates India virtual digital asset regulatory obligations into engineering requirements.
- <img src="../../../../docs/icons/bvtex-exchange-architecture.svg" width="20" alt=""> [**Crypto Exchange Architecture**](../../../bvt-crypto-architecture/skills/bvtex-exchange-architecture) (`bvtex-exchange-architecture`): Designs a centralized crypto exchange.
- <img src="../../../../docs/icons/stablecoin-mechanics.svg" width="20" alt=""> [**Stablecoin Mechanics**](../../../bvt-crypto-architecture/skills/stablecoin-mechanics) (`stablecoin-mechanics`): Designs and maintains fiat-pegged stablecoins: a USD stablecoin backed one to one by USDC or USDT, and a local-currency stablecoin (for example INR)…

## Tips and common mistakes

- Read each provider's country coverage first.
- Build the ledger first; everything else depends on it.
- Decide failure handling before the happy path.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Do I need my own licence?** Often the provider carries it, but rules vary; check locally.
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

In the Claude apps (web, desktop, phone): download [`fiat-ramp-and-card.zip`](../../../../dist/fiat-ramp-and-card.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
