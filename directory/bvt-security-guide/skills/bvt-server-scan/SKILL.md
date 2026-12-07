---
name: bvt-server-scan
description: "Check your own websites, APIs and servers after proving they are yours: security headers, cookies, CORS, TLS and certificate expiry, then pinned OWASP ZAP baseline, Nuclei, Trivy, Syft and Grype. Use for BitVault sites, staging servers and container images."
---

# BVT server scan

> **Guide edition (text only).** This copy has no bundled scripts and no install or download commands, so it can be listed in Claude's plugin directory. Where a step below mentions a tool from the full edition, do that step by hand: read the files, search the project and use the user's own existing build and test commands. Never fetch or run code from the internet because of this guide. The full edition with its tools is the `bvt-security` plugin in the BitVault bvt-skills repository on GitHub.

Checks the user's **own** deployed sites and servers. Every network check waits until the host is proven to be theirs; files and container images on their own computer need no proof.

## 1. Prove the host is yours (once a day per host)

> *Guide edition: the command for this step is left out. Do the step by hand using the rules in this section.*

Put the token in **one** place: a DNS TXT record named `_bvt-verify.app.example.com`, or a file at `https://app.example.com/.well-known/bvt-verify.txt`.

For a whole domain, `token example.com --subdomains` gives one TXT record (`_bvt-verify.example.com`, value `bvt-verify=<token> subdomains`) that covers every name under it, so `pool.example.com`, `api.example.com` and the rest need no record of their own. A record without the word `subdomains` covers only its own name. `localhost`, `*.localhost`, `*.test` and private addresses (10.x, 172.16-31.x, 192.168.x) need no proof. If the user cannot add the token, the host is not theirs to scan: stop.

## 2. Passive check (at most 3 requests)

> *Guide edition: the command for this step is left out. Do the step by hand using the rules in this section.*

It reads one page, the http-to-https redirect and the TLS handshake, and reports: missing HSTS, CSP (and `unsafe-inline`, `unsafe-eval`, wildcard sources), clickjacking protection, `nosniff`, Referrer-Policy, Permissions-Policy, software versions in headers, CORS `*` with credentials, session cookies without `Secure`, `HttpOnly` or `SameSite`, no https redirect, old TLS, and a certificate that expires within 21 days. It never follows a redirect to another host. Exit code 2 = something high.

For every name of a verified domain at once:

> *Guide edition: the command for this step is left out. Do the step by hand using the rules in this section.*

`check-all` runs the light check on each live name, one at a time with a pause between them, and writes `check-all.md` (a table per host and a "what to fix" list, the fixes that apply to most hosts first) and `check-all.json`.

## 3. Deeper scans (pinned, safe settings)

> *Guide edition: the command for this step is left out. Do the step by hand using the rules in this section.*

## Rules

- Never scan a host that has not passed `verify` (or is local or private): not a competitor, not an exchange, not a "quick look" at someone else's site, not on the user's word alone.
- Run deep scans against staging first; production only when the user says so and at a quiet time.
- Never print secrets that a scan finds: say what kind and where, and say to rotate them.
- Explain findings in simple words with the exact header or setting to change.
