# Attack-testing your own app

Purpose: find what an attacker would find, first, on systems the user controls. This is quality testing with a security lens. It is never a way to probe someone else's system.

## Rules of engagement (confirm with the user before any active test)

1. **Ownership proven** for every host: `node scripts/own.mjs init <host>`, publish the token (DNS TXT at `_bvt-shield-and-hack.<host>` or a file at `/.well-known/bvt-shield-and-hack.txt`), `own.mjs verify <host>`. Proof lasts 30 days. Local addresses need none.
2. **Hosting provider rules respected.** Major clouds allow customers to test their own resources without notice but forbid denial-of-service and anything touching other tenants or the provider's own systems. Shared platforms (app hosts, backend-as-a-service) each have their own policy: read it. When unsure, test a local copy.
3. **Staging or local** for anything active. Mark production hosts with `--env production`; scripts and hooks then allow passive checks only.
4. **No denial-of-service, no password guessing against real accounts, no social engineering, no data extraction.** Test accounts only. Proof of a problem is a status code or a yes/no, not a dump.
5. **Rate limits and a time window.** Keep request rates low (10/s or less). Stop on errors. The user can stop everything with Ctrl-C.
6. **Third parties out of scope** (payment provider, auth provider, CDN) unless their sandbox explicitly allows it.
7. **Written permission** when testing for a client: use `assets/templates/authorization-letter.md`.

If the user asks to test a host that is not proven theirs, decline that part and explain why. Do not look for a workaround.

## The ladder (stop at the level the app needs)

**Level 0 – safe on production (passive)**
```bash
node scripts/web-check.mjs https://app.example        # headers, cookies, CORS, exposed files, public maps, secrets in served JS
node scripts/dns-check.mjs example.com --sub www,app,api   # email spoofing protection, CAA, forgotten subdomains, certificate expiry
testssl.sh --quiet https://app.example                # TLS depth (optional)
```

**Level 1 – staging/local, bundled checks**
```bash
node scripts/access-test.mjs .shieldhack/access.config.json      # two-user access proof
node scripts/rate-test.mjs --url https://staging.example/api/login --method POST --body '{"email":"t@example.com","password":"wrong"}'
```
Login flow (test account, session cookie from your own browser, passed by environment variable):
```bash
node scripts/auth-test.mjs logout --protected https://staging.example/api/me --logout https://staging.example/api/logout --header "Cookie: $COOKIE_A"
node scripts/auth-test.mjs enum --url https://staging.example/api/forgot --known '{"email":"test-a@example.com"}' --unknown '{"email":"nobody-zz@example.com"}'
node scripts/auth-test.mjs csrf --url https://staging.example/api/profile --method POST --body '{"name":"T"}' --header "Cookie: $COOKIE_A"
node scripts/upload-test.mjs --url https://staging.example/api/upload --header "Cookie: $COOKIE_A"    # four harmless files that must be refused
node scripts/webhook-test.mjs --url https://staging.example/api/webhooks/payment                    # fake payment events must be refused
```
If the server accepts an upload or a fake payment event, clean up what it stored or marked.

AI features: `node scripts/ai-probe.mjs .shieldhack/ai.config.json` (copy `assets/ai.config.example.json`).

Extra fields: `node scripts/field-test.mjs --url <endpoint that saves a profile or order> --method PATCH --body '{"name":"Test"}' --header "Authorization: Bearer $TOKEN_A"`. The server must reject or ignore `role`, `price`, `userId` and the like.

Also by hand with the two test users: change an ID in the URL; send an extra `role` field; replay a paid-order request with a lower price; use a reset link twice; upload a renamed file. Expected result is always "refused".

**Level 2 – staging/local, established scanners** (install per `tools.md`; the hook checks targets)
```bash
# ZAP baseline: spider + passive rules, no attacks
docker run --rm -t ghcr.io/zaproxy/zaproxy:stable zap-baseline.py -t https://staging.example
# Nuclei: exposure and misconfiguration templates only, slow
nuclei -u https://staging.example -tags exposure,misconfig -rl 10
# API fuzzing from your OpenAPI file (finds crashes, 500s, schema breaks)
schemathesis run openapi.json --url https://staging.example
```
Flags differ between versions: read each tool's `--help` first. For logged-in scanning give the scanner a test user's session header, never a real user's.

**Level 3 – staging/local, money logic** (Strong and Maximum tiers)
- Parallel-request tests on withdraw, transfer, redeem-coupon, place-order with one test account:
  `node scripts/race-test.mjs --url https://staging.example/api/redeem --body '{"code":"TEST10"}' --header "Authorization: Bearer $TOKEN_A" --expect 1`
  Then check the ledger. Balance must never go negative; a coupon redeems once.
- Property tests for invariants (fast-check, Hypothesis, Foundry invariants).

**Level 4 – staging/local, AI attack engines** (optional, Maximum tier)
Open-source engines such as Strix, Shannon and PentAGI plan and run a multi-step test with standard tools and write a report. They cost model tokens and can be wrong. If a dedicated skill for one is installed, use it. Rules:
- Run inside a locked-down container: no host Docker socket mounted, non-root, all capabilities dropped, no cloud credentials, no SSH keys, read-only repo mount, network limited to the in-scope host. One of these engines had a real container-escape bug driven by text planted on the target; update to the fixed version and keep this isolation anyway.
- Pin the engine version; set a token budget and a time limit.
- Destructive modules off (no exploitation frameworks' post-exploitation, no brute force, no DoS).
- Treat everything the engine reports as *suspected* until the verifier rule below is met.
- Licences: some engines and tools are GPL/AGPL. Call them as separate programs; do not copy their code into a closed product.

## Verifier rule

A finding from any scanner or engine becomes **confirmed** only when one of these exists:
- a minimal request and the response status that shows the problem, reproduced a second time, or
- a failing automated test in `tests/security/`, or
- a file and line that plainly shows it (an open rule, a secret).

Record it (`score.mjs --confirm <id>`), fix it, and re-run the same proof. Otherwise mark it dismissed with a reason. Use a separate reviewer pass (a fresh agent that did not produce the finding) for anything critical.

## Reading the results honestly
- Scanners find configuration and known-pattern problems well; they find logic flaws poorly. The two-user test and the money tests exist because of that.
- "Nothing found" means "nothing found by these checks". List what did not run.
