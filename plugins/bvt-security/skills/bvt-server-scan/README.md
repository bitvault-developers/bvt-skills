<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-server-scan.svg" width="96" align="right" alt="BVT server scan symbol">

# BVT server scan

`bvt-server-scan` · part of [BVT Security](../../) 1.3.1 · MIT licence · by the BitVault Founding Team

> Check your own websites, APIs and servers after proving they are yours: security headers, cookies, CORS, TLS and certificate expiry, then pinned OWASP ZAP baseline, Nuclei, Trivy, Syft and Grype.

## What it is

Checks your own websites, APIs and servers after proving they are yours: security headers, cookies, CORS, TLS and certificate expiry, then pinned OWASP ZAP baseline, Nuclei, Trivy, Syft and Grype.

In the skill's own words: Check your own websites, APIs and servers after proving they are yours: security headers, cookies, CORS, TLS and certificate expiry, then pinned OWASP ZAP baseline, Nuclei, Trivy, Syft and Grype. Use for BitVault sites, staging servers and container images.

It is one of 9 skills in the [BVT Security](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

A server can be misconfigured without anyone noticing: missing security headers, loose cookies, an expiring certificate. Checking needs network scans, which must never be pointed at someone else's server.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

- Checks the user's **own** deployed sites and servers. Every network check waits until the host is proven to be theirs; files and container images on their own computer need no proof.

**Prove the host is yours (once a day per host)**

- Put the token in **one** place: a DNS TXT record named `_bvt-verify.app.example.com`, or a file at `https://app.example.com/.well-known/bvt-verify.txt`.
- For a whole domain, `token example.com --subdomains` gives one TXT record (`_bvt-verify.example.com`, value `bvt-verify= subdomains`) that covers every name under it, so `pool.example.com`, `api.example.com` and the rest need no record of their own. A record without the word `subdomains` covers only its own name. `localhost`, `*.localhost`, `*.test` and private addresses (10.x, 172.16-31.x, 192.168.x) need no proof.…

**Passive check (at most 3 requests)**

- It reads one page, the http-to-https redirect and the TLS handshake, and reports: missing HSTS, CSP (and `unsafe-inline`, `unsafe-eval`, wildcard sources), clickjacking protection, `nosniff`, Referrer-Policy, Permissions-Policy, software versions in headers, CORS `*` with credentials, session cookies without `Secure`, `HttpOnly` or `SameSite`, no https redirect, old TLS, and a certificate that expires within 21…
- For every name of a verified domain at once:
- `check-all` runs the light check on each live name, one at a time with a pause between them, and writes `check-all.md` (a table per host and a "what to fix" list, the fixes that apply to most hosts first) and `check-all.json`.

**Deeper scans (pinned, safe settings)**

- `plan` prints the exact commands; `plan-all example.com [...] --out deep-scan.sh` writes one script with the ZAP baseline and safe Nuclei commands for every live name of verified domains, to run with bash on a machine with Docker and Nuclei. For a verified host: the OWASP ZAP baseline scan (Apache-2.0; passive: one minute of crawling, no attacks), image pinned by digest, and Nuclei 3.11.1 (MIT) with templates…
- Trivy was hijacked in March 2026 (CVE-2026-33634): versions 0.69.4, 0.69.5 and 0.69.6 and the moved `trivy-action` tags carried a credential stealer. Use the pinned 0.77.0 build, and in GitHub Actions pin `aquasecurity/trivy-action` by full commit SHA. testssl.sh (GPL-2.0) is a good TLS tool the user may install and run themselves.

**Rules**

- Never scan a host that has not passed `verify` (or is local or private): not a competitor, not an exchange, not a "quick look" at someone else's site, not on the user's word alone.
- Only the passive ZAP baseline and the safe Nuclei settings above. No attack scans, brute force, fuzzing or load tests from this skill.
- Run deep scans against staging first; production only when the user says so and at a quiet time.
- Never print secrets that a scan finds: say what kind and where, and say to rotate them.
- Explain findings in simple words with the exact header or setting to change.

</details>

## Files that come with it

Reference guides and scripts in the skill's folder. Claude reads or runs them only when the task needs them.

- [`scripts/server_scan.py`](scripts/server_scan.py): BVT server scan 1.1.0: check your OWN websites and servers, and only after proving they are yours.

## How it works

1. You point Claude at your own project or site.
2. Claude picks the right check for the job.
3. It runs the scanner on your machine or gives you the command.
4. It reads the results and removes false alarms.
5. It explains each finding: who could do what, and the fix.
6. You fix, and it runs the check again.

## Use points

- Prove the host is yours
- A passive check in 3 requests
- Deeper scans with safe settings
- Scan container images
- When to use it, from the skill: Use for BitVault sites, staging servers and container images.

## Help points

- Requires proof of ownership before any network scan.
- Checks headers, cookies, CORS and TLS.
- Warns before a certificate expires.
- Runs pinned, well-known scanners in a safe mode.
- Finds problems before attackers or reviewers do.
- Shows where a secret is without showing the secret.
- Tells real problems apart from noise.
- Gives one routine for every release.

## Benefit points

- Finds weak server settings before attackers do.
- A harder target for attackers.
- No surprise certificate outage.
- Better scores on public security checkers.
- Legal safety: only your own servers.
- Lower risk of leaks and break-ins.
- Free tools, no subscription.
- Your code stays on your machine.
- Good preparation for a paid audit.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Website owners, SaaS, fintech, agencies

Typical users: Developers, founders, security owners, DevOps engineers, auditors and crypto teams.

## Say to Claude

- “Check the security headers of my website.”
- “Check my website's security headers.”
- “When does my certificate expire?”
- “Scan my own API server.”
- “Prove ownership and run the server check.”

## What you get

- A findings list ranked by risk.
- The smallest fix for each finding.
- Commands and config you can reuse in CI.
- A report for the full audit.

## What you need

- Tools it may use: Docker.

## Rules and limits

- No proof of ownership, no network scan: a DNS record or a file on the site comes first.
- Never scan a host that has not passed verify (or is local or private): not a competitor, not an exchange, not a "quick look" at someone else's site, not on the user's word alone.
- Only the passive ZAP baseline and the safe Nuclei settings above. No attack scans, brute force, fuzzing or load tests from this skill.
- Run deep scans against staging first; production only when the user says so and at a quiet time.
- Never print secrets that a scan finds: say what kind and where, and say to rotate them.
- Only code, apps and servers you own or are allowed to test.
- Scanners miss things; a clean scan is not proof of safety.

## Works well with

- <img src="../../../../docs/icons/bvt-edge-ops.svg" width="20" alt=""> [**Edge / Tunnel Operations**](../../../bvt-chain-ops/skills/bvt-edge-ops) (`bvt-edge-ops`): Exposes and troubleshoots public endpoints (RPC, APIs, websites) through cloudflared tunnels and nginx.
- <img src="../../../../docs/icons/bvt-shield-and-hack.svg" width="20" alt=""> [**BVT SHIELD &amp; HACK**](../../../bvt-shield-and-hack) (`bvt-shield-and-hack`): BVT SHIELD &amp; HACK protects websites and apps built with AI from hackers.
- <img src="../../../../docs/icons/bvt-eye-and-hands.svg" width="20" alt=""> [**BVT EYE &amp; HANDS**](../../../bvt-eye-and-hands) (`bvt-eye-and-hands`): BVT EYE &amp; HANDS: see and operate a browser.

## Tips and common mistakes

- Place the ownership token first; without it the skill only gives advice.
- Run the secrets scan on the whole git history, not only the latest files.
- Rotate any key that was ever committed, even if you delete it later.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Can I scan a competitor?** No. No proof, no network scan.
- **Will it break my site?** It uses passive and safe checks by default.
- **Does it send my code anywhere?** No. The tools run locally.
- **Will it scan any website?** Only after you prove the site is yours.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../../../LICENSE). Any outside tool it uses keeps its own licence.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-security@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`bvt-server-scan.zip`](../../../../dist/bvt-server-scan.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
