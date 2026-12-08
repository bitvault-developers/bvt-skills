# Master checklist

Contents: Part 1 = the 27-step pass, upgraded. Part 2 = controls 1–100 in three tiers. Script messages cite these as "step N" and "control N".

Map keys: A0x = OWASP Top 10:2025, API n = OWASP API Top 10 (2023), ASVS = OWASP ASVS 5.0, LLM/ASI = OWASP LLM and Agentic Top 10, MASVS = mobile standard, SC = Smart Contract Top 10. Standards change; confirm the current edition before quoting one to an auditor.

## Part 1: the 27-step pass, upgraded

Each line: what to do · what a 2026-grade version adds · how to prove it.

1. **Authentication.** Server issues the session. · Use a proven auth provider; passkeys or MFA for admins; rotate session ID on login; server-side logout; idle + absolute timeouts. · Cookie check in `web-check.mjs`; `auth-test.mjs logout` (old session must be refused).
2. **Hide API keys.** Server-only. · No secret behind a public env prefix; one key per environment; narrow scopes; expiry. · `secret-scan.mjs --build`.
3. **Secure the database.** · Supabase RLS on every table with per-user policies; Firebase per-user rules; never ship admin/service keys. · `config-audit.mjs` + `supabase-check.mjs` + `access-test.mjs` + platform-native tests.
4. **HTTPS.** · HSTS two years with subdomains; redirect HTTP; TLS 1.2+. · `web-check.mjs`; `testssl.sh` for depth.
5. **Hash passwords.** · Prefer managed auth. Otherwise Argon2id (OWASP minimum: 19 MiB memory, 2 iterations, 1 thread) and a breached-password check. · Code review; no MD5/SHA-1 near "pass".
6. **Validate on the server.** · Schema validation that rejects unknown fields (stops mass assignment); limits on size and range. · Send an extra field like `role: "admin"` → ignored or rejected.
7. **XSS.** Encode output. · Strict CSP with nonces and `strict-dynamic`; Trusted Types where supported; no raw HTML without a sanitizer. · `web-check.mjs`; `config-audit.mjs` patterns.
8. **Log and monitor.** · Structured logs for login, admin and payment events, no secrets or personal data in them; alerts that reach a person; test the alert. · Trigger 5 bad logins → alert arrives.
9. **Admin routes.** · Deny by default; check role on the server in every handler and Server Action, not only in middleware. · `access-test.mjs` with `"owner": "none"` checks.
10. **Parameterized queries.** · Also ban raw ORM escape hatches, NoSQL operator injection, shell commands from input. · `config-audit.mjs`; SAST tool.
11. **Environment variables.** · Split public vs server-only; scan built bundles and source maps, not just source. · `secret-scan.mjs --env-names .env`, `--build`.
12. **Rate limiting.** · Per user and per IP, stricter on login, OTP, reset, payment, AI routes; at the edge and in the app. · `rate-test.mjs`.
13. **CORS.** · Exact origin list; never echo Origin with credentials; never `null`. · `web-check.mjs`.
14. **Security headers.** · CSP, HSTS, `frame-ancestors`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, COOP. · `web-check.mjs`.
15. **Session cookies.** · `__Host-` prefix, `Secure`, `HttpOnly`, `SameSite=Lax` or `Strict`; no tokens in localStorage. · `web-check.mjs`.
16. **CSRF.** · SameSite cookies plus a token or Origin/Fetch-Metadata check on every state change, including Server Actions. · `auth-test.mjs csrf` → refused.
17. **Password-reset links.** · Single use, 15–60 minutes, stored hashed, built from a fixed base URL (not the Host header), same reply for unknown emails. · `auth-test.mjs enum` (same reply for any email); use a link twice by hand → second fails.
18. **File uploads.** · Check real content type (magic bytes) and size, re-encode images, random names, store off the app domain, no inline SVG/HTML. · `upload-test.mjs` → all four test files refused.
19. **Prices and payments.** · Server looks up price; payment success only from a signature-verified webhook on the raw body; idempotency keys; replay and race safe. · `webhook-test.mjs` (fake events refused), `race-test.mjs`, tampered price by hand → refused.
20. **Debug off.** · Generic error pages, no stack traces, no public source maps. · `web-check.mjs`.
21. **Update vulnerable dependencies.** · Live advisory check; patch exploited-in-the-wild issues the same day. · `mustpatch.mjs --osv`.
22. **Remove unused packages.** · Also gate every new package. · `pkg-gate.mjs`; `npx depcheck` after review.
23. **Exposed files.** · `.env*`, `.git/`, dumps, backups, maps, debug pages return 404. · `web-check.mjs`.
24. **Git history secrets.** · Full history, every branch. · `secret-scan.mjs --history`; gitleaks.
25. **Revoke and replace keys.** · Rotate first, then clean; confirm the old key is dead. · `rotate.mjs` gives the steps and the check command per provider; record with `--done`.
26. **Security review.** · Structured, mapped to this checklist, with evidence per item. · `score.mjs` report.
27. **Test and report.** · Deterministic tests kept in `tests/security/`; report states what was not tested. · CI runs them.

## Part 2: controls 1–100

### Essential (every app)

| # | Control | Maps to | How to test |
|---|---|---|---|
| 1 | Auth by a proven provider; server sessions; hardened cookies | A07 | web-check |
| 2 | Deny-by-default authorisation; admin routes refuse non-admins | A01 | access-test `owner: none` |
| 3 | Object-level access + RLS/Rules on every table/collection | A01, API1 | config-audit + supabase-check + access-test |
| 4 | No secrets in client, repo, history, bundle, source map | A04 | secret-scan `--build --history` |
| 5 | Rotation done for every leaked key; old key proven dead | A04 | rotate |
| 6 | Server-side schema validation, unknown fields rejected | A05, API3 | field-test |
| 7 | Parameterized queries; no eval/exec on input | A05 | config-audit, SAST |
| 8 | XSS: encoding + strict CSP + no unsanitised HTML | A05 | web-check |
| 9 | HTTPS + HSTS + security headers | A02 | web-check |
| 10 | CSRF protection + exact CORS allow-list | A01, A02 | web-check; auth-test csrf |
| 11 | Rate limits on login, OTP, reset, payment, AI routes | API4 | rate-test |
| 12 | Safe password reset | A07 | auth-test enum; reuse a link by hand |
| 13 | Safe uploads | A05 | upload-test |
| 14 | Payments: server price, signed webhook, idempotency | A08 | webhook-test; race-test; price tamper by hand |
| 15 | Debug off, generic errors, no public source maps | A10 | web-check |
| 16 | No known-vulnerable or known-malicious dependencies; lockfile committed | A03 | mustpatch `--osv` |
| 17 | New-package gate (exists, age, cooldown, no install scripts) | A03 | pkg-gate / hook |
| 18 | Exposed files return 404 | A02 | web-check |
| 19 | Security events logged without secrets | A09 | log-scan; log review |
| 20 | AI features: keys server-side, per-user quota, output untrusted | LLM01, LLM10 | review + probes |

### Strong (users and money)

| # | Control | Maps to | How to test |
|---|---|---|---|
| 21 | MFA or passkeys for admins and staff | A07 | login flow |
| 22 | Session revocation works everywhere | A07 | auth-test logout |
| 23 | JWT: algorithm, audience, issuer, expiry all checked | A07 | config-audit + review |
| 24 | SSRF guard on every server-side fetch | A01 | review; internal-address request refused |
| 25 | Redirects only to an allow-list | A01 | crafted `next=` param |
| 26 | Mass-assignment blocked | API3 | field-test |
| 27 | Race-safe balances, coupons, withdrawals | API6 | race-test on staging |
| 28 | GraphQL depth/complexity limits; introspection off in production | API4 | schema query |
| 29 | WebSocket auth and Origin checks | A01 | cross-origin connect |
| 30 | CI actions pinned by commit SHA; short-lived cloud credentials | A03, A08 | config-audit, zizmor |
| 31 | Software bill of materials for releases | A03 | file present |
| 32 | Containers scanned, non-root, pinned base | A03 | config-audit |
| 33 | Infrastructure-as-code scanned | A02 | Checkov |
| 34 | Edge firewall + bot check on forms | A02 | provider dashboard |
| 35 | Email/DNS: SPF, DKIM, DMARC, CAA; no dangling records | A02 | dns-check |
| 36 | security.txt + disclosure policy | — | web-check |
| 37 | Backups + restore test every quarter | A09 | restore log |
| 38 | Personal-data inventory, retention, deletion | privacy law | document + job test |
| 39 | Alerts reach a person; incident runbook exists | A09 | fire a test alert |
| 40 | Third-party script inventory + integrity hashes on payment pages | PCI DSS 6.4.3/11.6.1 | script list review |

### Maximum (fintech, crypto, exchange)

| # | Control | Maps to | How to test |
|---|---|---|---|
| 41 | Authorised AI/tool attack test each release | all | attack-testing.md |
| 42 | Field-level encryption for sensitive columns | A04 | schema review |
| 43 | Tamper-evident audit logs | A09 | hash chain / external store |
| 44 | Honeytokens deployed and alert path tested | A09 | canary + log-scan |
| 45 | Mobile hardening to MASVS level 2 | MASVS | MobSF |
| 46 | Electron/Tauri hardening | A02 | config-audit |
| 47 | Extension: minimal permissions, strict CSP | A02 | config-audit |
| 48 | Contracts: static analysis + invariant fuzzing | SC01–10 | Slither, Aderyn, Foundry |
| 49 | Key custody to the CryptoCurrency Security Standard | CCSS | policy review |
| 50 | Annual human pentest + bug bounty | all | report on file |

### Round-2 controls

| # | Control | Maps to | How to test |
|---|---|---|---|
| 51 | Every third-party CI action pinned by full SHA; no privileged run of PR code | A03, A08 | config-audit |
| 52 | Package cooldown ≥ 1 day (3 advised) set in config | A03 | config-audit |
| 53 | Dependency install scripts blocked unless allow-listed | A03 | config-audit |
| 54 | No git/URL/tarball dependencies without review | A03 | mustpatch, pkg-gate |
| 55 | Publishing by trusted publishing; no long-lived publish tokens | A08 | registry settings |
| 56 | Scanners run without secrets, pinned by checksum/digest | A03 | scan-all strips env; CI lint |
| 57 | Two-user cross-access test passes for every object type | A01, API1 | access-test |
| 58 | Function-level authorisation on every admin route and Server Action | A01, API5 | access-test, config-audit |
| 59 | Mass-assignment protection | API3 | field-test |
| 60 | Race-safe money operations | API6 | race-test |
| 61 | Money invariants hold under property tests | — | fast-check / Foundry |
| 62 | SSRF guard on fetchers, image optimiser, webhook URLs | A01, API7 | review + probe |
| 63 | Frameworks at or above must-patch floor | A03 | mustpatch |
| 64 | Supabase advisor clean **and** two-user test passes | A01 | supabase-check + advisor + access-test |
| 65 | Firebase rules unit-tested; App Check enforced | A01 | emulator tests; console |
| 66 | No secrets in shipped bundles, maps, desktop/mobile packages | A04 | secret-scan `--build`, `--archive` |
| 67 | Source maps not public | A02 | web-check |
| 68 | Budget alerts and hard caps on cloud and AI providers | API4, LLM10 | console check |
| 69 | Per-user and per-IP limits on AI routes | LLM10 | rate-test |
| 70 | Prompt-injection probes pass on AI features | LLM01, ASI01 | ai-probe; promptfoo / garak |
| 71 | Model output never used as raw HTML/SQL/shell | LLM05 | review |
| 72 | Tools given to a model are least-privilege; destructive ones need a human | LLM06, ASI02 | tool list review |
| 73 | Retrieval sources are access-controlled per user | LLM08 | two-user retrieval test |
| 74 | Developer's AI coding tool up to date, no unsafe helpers | ASI04 | self-audit |
| 75 | Skills, plugins, MCP servers scanned and pinned | ASI04 | self-audit `--scan` |
| 76 | Rules files (CLAUDE.md, AGENTS.md) free of hidden instructions | ASI01 | self-audit |
| 77 | Security events produce real alerts (tested) | A09 | synthetic event |
| 78 | Canary tokens deployed, alert path tested | A09 | canary + log-scan |
| 79 | Incident runbook rehearsed in the last 6 months | A09 | tabletop note |
| 80 | Key inventory: where each key lives and how to rotate it | — | file present |
| 81 | No subdomain takeover on own domains | A02 | dns-check `--sub`; subfinder + nuclei takeover |
| 82 | Registrar lock, CAA record, DNSSEC where offered | A02 | dns-check |
| 83 | SPF, DKIM, DMARC moving to reject | A02 | dns-check |
| 84 | Code host: 2FA/passkeys, branch rules, push protection, minimal CI token | A08 | settings review |
| 85 | Signed release artefacts for own products | A08 | signature verify |
| 86 | Mobile: no secrets in app; device attestation on sensitive APIs | MASVS | secret-scan `--archive`; MobSF + backend |
| 87 | Mobile: over-the-air updates code-signed | MASVS | app config |
| 88 | Mobile dev server never reachable from the network | A02 | port check; mustpatch |
| 89 | Electron: isolation on, sandbox on, node off, fuses, version floor | A02 | config-audit, mustpatch |
| 90 | Tauri: least capabilities, CSP, signed updater, version floor | A02 | config-audit, mustpatch |
| 91 | Extension: minimal permissions, no remote code, validated messages | A02 | config-audit |
| 92 | Wallet shows decoded, human-readable transactions | SC | signing-flow review |
| 93 | Token approvals bounded by default | SC | config-audit |
| 94 | RPC keys server-side or domain-restricted | A04 | secret-scan `--build` |
| 95 | Contracts clean of high findings; invariants fuzzed | SC01–10 | Slither, Aderyn, Foundry |
| 96 | Pause/guardian role on a multisig with a timelock | SC | ownership read |
| 97 | Exchange withdrawals: velocity limits, new-address cool-off, two-person approval | CCSS | policy test |
| 98 | Logs scrubbed of personal data and secrets | privacy law | log search |
| 99 | Retention and deletion jobs exist and are tested | privacy law | job test |
| 100 | Breach-notice templates ready | privacy law | assets/templates |
