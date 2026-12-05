# Runtime shield and monitoring (after launch)

Scans check the app on the day you run them. Attacks arrive on the other days. This layer slows attackers, limits damage and tells you quickly.

## Shield

1. **Edge firewall** in front of the app (Cloudflare, Vercel Firewall, AWS WAF, or self-hosted Coraza with the OWASP Core Rule Set): managed rules on.
2. **Virtual patch.** When a confirmed problem or a new framework bug cannot be deployed today, add a temporary edge rule that blocks the exact path/method/pattern. Record it as an accepted risk with a short expiry so the real fix is not forgotten.
3. **Rate limits at the edge** on login, OTP, reset, signup, payment, search and AI routes, plus in-app per-account limits. Verify with `rate-test.mjs` on staging.
4. **Bot check** (Turnstile or similar) on signup, login after failures, password reset, contact and checkout forms. Guards against credential stuffing, fake signups, SMS/OTP pumping and card testing.
5. **Account-takeover defences**: breached-password check on signup and change, alert emails on new device/login, step-up check for risky actions (changing email, payout details, withdrawals), lockout with back-off.
6. **Spend caps** (denial of wallet): hard limits and billing alerts on hosting, database, functions, SMS/email and every AI provider; per-user quotas on costly routes. Check each console; write the limits in `.shieldhack/key-inventory.md`.
7. **Admin surfaces behind identity-aware access** (Cloudflare Access, Tailscale, VPN), not just a login page on the public internet.
8. **Lockdown switch**: know how to (a) enable "under attack" mode, (b) put the app in maintenance mode, (c) pause withdrawals/payouts, (d) pause contracts. Write the steps down; test them once.
9. **In-app firewall / least privilege at run time** where available: an in-app request firewall library, the Node permission model, read-only file systems, no shell in containers.

## Deception (cheap, high-signal alarms)

- **Canary tokens**: fake credentials that alert when used. Place a fake cloud key in a decoy file that no real code reads, and a fake "admin" API key in the database. Any use means someone is inside.
- **Decoy route**: a path like `/admin-old` that no page links to; any request raises an alert and can auto-block the address.
- **Honey record**: a fake user/order; any read by application code paths that should never touch it raises an alert.
Tool: `node scripts/canary.mjs add-path /admin-old` saves the decoy and prints the route code; `canary.mjs add-token` creates a decoy value to plant. `log-scan.mjs` watches every registered decoy automatically.

Never put a canary where a real customer could trip it. Test the alert path once (control 78).

## Monitoring schedule

| How often | Check | How |
|---|---|---|
| Every push | Secrets, config, must-patch | `assets/pre-commit.sh`, `assets/ci-shield-hack.yml` |
| Daily | New advisories for installed versions | `mustpatch.mjs --osv` (CI schedule) |
| Weekly | Full scan + live site + domain check, reporting only what changed | `monitor.mjs . --url https://app --domain example.com` |
| Weekly | Certificate expiry, email spoofing protection, forgotten subdomains | `dns-check.mjs example.com --sub ...`; plus registrar/DNS change alerts and a certificate-transparency watch |
| Weekly | Security-header drift, new public files | `web-check.mjs` (compare with last run) |
| Monthly | Two-user access test on staging; restore test of backups | `access-test.mjs`; restore log |
| Monthly | Review accepted risks (they expire automatically) | `score.mjs` |
| Quarterly | Incident drill; key rotation review; dependency clean-up | `incident.md` |
| On each release | Full loop including attack-testing | SKILL.md |

If the environment offers scheduled tasks, set the weekly job to report only **new confirmed** findings so the alerts stay worth reading.

## Detection that is proven

Logs nobody reads are not monitoring. For each alert you rely on, fire a harmless test event and confirm a person receives it:
- 6 failed logins on a test account → alert.
- A request to the decoy route → alert.
- Use of a canary token → alert.
- A deploy from an unknown actor or a new admin user → alert.
Record the date of the last successful test (control 77).

## Reading your logs

`node scripts/log-scan.mjs access.log --canary /admin-old` reads common web-server logs and JSON-lines exports from hosts and CDNs. It reports in plain words: secret-looking files that were actually served (act now), decoy hits, attack-looking requests that made the server crash (a real weakness may be there), mass password guessing, scanner tools, error spikes, and the addresses to consider blocking. Run it weekly and whenever something feels wrong. Logs hold visitor addresses: keep the output private.

## Logs worth keeping
Authentication events, permission failures, admin actions, payment/withdrawal events, configuration changes, deploys. Structured, time-synced, shipped off the app server, retained per the law that applies to you, with no secrets, tokens or unnecessary personal data in them.
