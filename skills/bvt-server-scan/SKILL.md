---
name: bvt-server-scan
description: "Check your own websites, APIs and servers after proving they are yours: security headers, cookies, CORS, TLS and certificate expiry, then pinned OWASP ZAP baseline, Nuclei, Trivy, Syft and Grype. Use for BitVault sites, staging servers and container images."
---

# BVT server scan

Checks the user's **own** deployed sites and servers. Every network check waits until the host is proven to be theirs; files and container images on their own computer need no proof.

## 1. Prove the host is yours (once a day per host)

```bash
python3 <skill dir>/scripts/server_scan.py token app.example.com     # prints a token and where to put it
python3 <skill dir>/scripts/server_scan.py verify app.example.com    # checks it; good for 24 hours
```

Put the token in **one** place: a DNS TXT record named `_bvt-verify.app.example.com`, or a file at `https://app.example.com/.well-known/bvt-verify.txt`.

For a whole domain, `token example.com --subdomains` gives one TXT record (`_bvt-verify.example.com`, value `bvt-verify=<token> subdomains`) that covers every name under it, so `pool.example.com`, `api.example.com` and the rest need no record of their own. A record without the word `subdomains` covers only its own name. `localhost`, `*.localhost`, `*.test` and private addresses (10.x, 172.16-31.x, 192.168.x) need no proof. If the user cannot add the token, the host is not theirs to scan: stop.

## 2. Passive check (at most 3 requests)

```bash
python3 <skill dir>/scripts/server_scan.py check https://app.example.com/ --json server-check.json
```

It reads one page, the http-to-https redirect and the TLS handshake, and reports: missing HSTS, CSP (and `unsafe-inline`, `unsafe-eval`, wildcard sources), clickjacking protection, `nosniff`, Referrer-Policy, Permissions-Policy, software versions in headers, CORS `*` with credentials, session cookies without `Secure`, `HttpOnly` or `SameSite`, no https redirect, old TLS, and a certificate that expires within 21 days. It never follows a redirect to another host. Exit code 2 = something high.

For every name of a verified domain at once:

```bash
python3 <skill dir>/scripts/server_scan.py hosts example.com                          # names from public certificate logs that answer in DNS
python3 <skill dir>/scripts/server_scan.py check-all example.com example.app --out server-check-all
```

`check-all` runs the light check on each live name, one at a time with a pause between them, and writes `check-all.md` (a table per host and a "what to fix" list, the fixes that apply to most hosts first) and `check-all.json`.

## 3. Deeper scans (pinned, safe settings)

```bash
python3 <skill dir>/scripts/server_scan.py plan https://app.example.com [--image myapp:1.4] [--path .]
python3 <skill dir>/scripts/server_scan.py install trivy      # or nuclei, syft, grype: downloads the pinned build and checks its SHA-256
```

`plan` prints the exact commands; `plan-all example.com [...] --out deep-scan.sh` writes one script with the ZAP baseline and safe Nuclei commands for every live name of verified domains, to run with bash on a machine with Docker and Nuclei. For a verified host: the OWASP ZAP baseline scan (Apache-2.0; passive: one minute of crawling, no attacks), image pinned by digest, and Nuclei 3.11.1 (MIT) with templates v10.5.3, intrusive, fuzzing, DoS and brute-force templates switched off and a slow rate. For the user's own files and images (no proof needed): Trivy 0.77.0 (Apache-2.0: code, secrets, Dockerfiles, Kubernetes, Terraform, images), Syft 1.57.2 (software bill of materials) and Grype 0.122.1 (known holes in it).

Trivy was hijacked in March 2026 (CVE-2026-33634): versions 0.69.4, 0.69.5 and 0.69.6 and the moved `trivy-action` tags carried a credential stealer. Use the pinned 0.77.0 build, and in GitHub Actions pin `aquasecurity/trivy-action` by full commit SHA. testssl.sh (GPL-2.0) is a good TLS tool the user may install and run themselves.

## Rules

- Never scan a host that has not passed `verify` (or is local or private): not a competitor, not an exchange, not a "quick look" at someone else's site, not on the user's word alone.
- Only the passive ZAP baseline and the safe Nuclei settings above. No attack scans, brute force, fuzzing or load tests from this skill.
- Run deep scans against staging first; production only when the user says so and at a quiet time.
- Never print secrets that a scan finds: say what kind and where, and say to rotate them.
- Explain findings in simple words with the exact header or setting to change.
