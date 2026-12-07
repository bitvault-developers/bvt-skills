# Reporting, scoring and client audits

## How to talk about results

Lead with what matters to the owner, in plain words. For each confirmed finding give four short lines:
1. **What it is**: "Anyone who is logged in can open other people's orders."
2. **How it could be abused**: "A stranger could list every customer's address and purchases." (No step-by-step attack.)
3. **Fix**: what was changed or must change.
4. **Proof**: the check that showed it, and the same check passing after the fix.

Then: what was **not tested**, the grade and what it means, and the next three actions. Offer the report in the user's language (for example Hindi and English) when useful; keep IDs, file paths and commands unchanged.

## The grade

`score.mjs` computes it from the findings store.
- Only **confirmed** open findings count: critical −45, high −20, medium −8, low −2 from 100. A ≥ 90, B ≥ 75, C ≥ 60, D ≥ 40, F below.
- Any confirmed critical caps the grade at D; any confirmed high caps it at C.
- "(partial)" appears until the core checks have run: source secrets, config, must-patch, two-user access, live headers.
- A "?" after an area grade means serious *suspected* items there still need review.
- Areas with no test show "not tested", never a letter.
- Accepted risks need a reason and an expiry; they return to "confirmed" when the date passes.

Priority words: **Act now** (critical, known-exploited, or known-malicious package), **Fix this week** (high), **Track** (the rest). For dependency issues also weigh whether the vulnerable code is actually reached and whether the issue is on a known-exploited list.

## Safe claims

Never write "secure", "safe", "unhackable", "passed a pentest" or show a badge that implies a guarantee. Write: "On <date>, BVT SHIELD & HACK ran <checks>. Confirmed open problems: N. Not tested: <list>." A green result from a shallow scan is how false confidence starts: early app-builder scanners confirmed a database policy *existed* without proving it *worked*, and apps leaked anyway.

## What is still pending

`controls.mjs` turns the 100-control checklist into a status table: PROBLEM, NOT DONE, REVIEW, MINOR, NOT CHECKED, CHECKED, ANSWERED. Controls with no automatic check need a yes/no from the owner with a short note on how they know (`--answer N --yes --note "..."`); answers go stale after 180 days. Use `--tier essential` to start small. "CHECKED" means the automatic check ran and found nothing; say exactly that.

## Files produced
- `.shieldhack/report.md`: human report. `.shieldhack/report.html`: the same content as one self-contained page with the grade, area tiles and finding cards; open it in a browser or send it to a non-technical owner. It has an English/Hindi button (`score.mjs --lang hi` opens it in Hindi); problem titles, proof and fixes stay in English.
- `.shieldhack/findings.sarif`: standard format that code hosts show in their security tab.
- `.shieldhack/findings.json`: the store (history, statuses).
- `.shieldhack/controls.md` and `.csv`: checklist status.
- `controls.mjs --evidence` copies report, SARIF, checklist status, threat model and the owner's answers into `.shieldhack/evidence/<date>/` with a SHA256SUMS file (ownership tokens removed). Add screenshots of console settings (spend caps, App Check, MFA) by hand.

## Client audits ("security check as a service")

Selling audits carries legal and reputational risk. Before any test:
1. **Signed authorisation** from someone with authority over the systems: `assets/templates/authorization-letter.md` (scope, dates, allowed methods, exclusions, contacts, data handling).
2. **Ownership proof** on every host with `own.mjs`, done by the client. The letter alone is not enough for the tool, and the tool alone is not enough for the law.
3. **Scope in writing**: hosts, environments (staging preferred), test accounts supplied by the client, time window, no-go actions.
4. **Deliverables**: summary for owners, technical findings with proof and fix, "not tested" list, retest report after fixes. Use `assets/templates/client-report.md`.
5. **Honest positioning**: an automated-plus-reviewed assessment, not a full manual penetration test, unless a qualified tester does that work. Limit liability in the contract; consider professional insurance; follow local law on security services.
6. **Data**: collect the minimum, store encrypted, delete after the agreed period, never keep client secrets.

## Preparing for a formal audit (India and elsewhere)
Shield & Hack does not issue certificates. It helps you arrive prepared: mapped controls (`checklist.md`), dated evidence, a key inventory, an incident runbook and tested backups. Regulated businesses (for example virtual-asset service providers in India, who need an audit by a CERT-In empanelled auditor, or companies seeking SOC 2 / ISO 27001 / PCI DSS) still need the qualified auditor. Confirm current requirements with them.
