# "I think I've been hacked" mode

Stay calm, move in order, write everything down with times. This is general guidance, not legal advice; reporting duties depend on country and sector, so confirm them with a qualified adviser. Start the clock notes now.

Tool: `node scripts/incident.mjs start "what was noticed" --aware "<when you first knew, with time zone>"` opens a timeline file, counts the deadlines below for you, and tracks the steps (`log "..."`, `done <n>`, `status`, `close`).

## 0. First five minutes
- Write down: what was noticed, when, by whom, and the current time (with time zone).
- Do **not** wipe, redeploy over, or delete anything yet. Evidence first.
- Do not announce publicly before you know the basics.
- If money or wallets are at risk, go straight to step 2 (contain).

## 1. Legal clocks (start counting from when you became aware)
| Rule | Who | Clock |
|---|---|---|
| CERT-In directions (India) | Organisations operating in India | Report listed incident types within **6 hours** |
| DPDP Act and Rules (India) | Handlers of personal data of people in India | Inform affected people and the Data Protection Board without delay; detailed report to the Board within **72 hours** (check which duties are already in force) |
| GDPR (EU/UK) | Handlers of EU/UK residents' data | Regulator within **72 hours** if there is risk to people; affected people without undue delay if high risk |
| US state laws | Depends on states of affected residents | Varies |
| Payment cards | Card data involved | Tell your payment provider/acquirer immediately |
| Sector rules (financial, virtual assets) | Regulated businesses | As your regulator requires |
Templates: `assets/templates/breach-notices.md`.

## 2. Contain (stop the bleeding, keep the evidence)
1. Turn on the lockdown switch that fits: edge "under attack" mode, maintenance page, pause withdrawals/payouts, pause contracts.
2. Block the attacker's path: disable the abused endpoint with an edge rule; disable compromised accounts; revoke suspicious sessions and API tokens.
3. Take snapshots **before** changing systems: database snapshot, server/disk snapshot, export of edge, app, auth and cloud audit logs for the period, copy of the deployed build. Store them read-only with hashes.
4. If a developer machine may be infected (installed a bad package, ran an unknown script): disconnect it from the network, do not log in to anything from it, use a clean device from here on.

## 3. Rotate keys, in this order
Rotate from the most powerful downwards, from a clean device. `node scripts/rotate.mjs` lists every leaked key the scans found, in this order, with the place to rotate it and a command to prove the old key is dead:
1. Identity roots: email, code host, registrar/DNS, cloud root accounts. New password + phishing-resistant second factor; sign out all sessions; review recovery methods and forwarding rules.
2. Deployment and publishing: CI secrets, registry publish tokens, app-store/extension-store keys, signing keys if exposed.
3. Infrastructure: cloud access keys, database passwords/connection strings, service-role/admin SDK keys.
4. Third-party APIs: payment, email/SMS, AI providers, analytics, RPC providers.
5. Application secrets: session/JWT signing secrets (this logs everyone out, which is intended), webhook secrets, encryption keys per your key plan.
6. Wallets: if a key or seed may be exposed, move funds to fresh keys generated on a clean device **first**; rotation cannot save an exposed key.
After each rotation confirm the old key no longer works. Update `.shieldhack/key-inventory.md`.

## 4. Find the cause
- Timeline from logs: first bad event, what was accessed, how.
- Run `log-scan.mjs` on the access logs for the period, then `scan-all.mjs --online --build --history` and `self-audit.mjs` on a clean checkout; check recent dependency changes and CI runs; diff the deployed build against the repo.
- Common causes to check first: leaked key in repo/bundle; table or bucket open to everyone; missing ownership check; unpatched framework; malicious package; compromised developer account or machine.
- Decide what data and whose data was exposed. Be specific; do not guess low.

## 5. Fix and restore
- Fix the cause, add a regression test, re-run the check that proves it.
- Restore from a known-good backup if integrity is in doubt; rebuild servers rather than "cleaning" them.
- Re-enable services in stages while watching logs.

## 6. Notify
- Regulators and CERT per the clocks above; your payment provider if cards are involved; your host if their platform is involved.
- Affected users: plain words. What happened, what data, what you did, what they should do (change password, watch for phishing), how to contact you. No blame, no minimising.
- For crypto incidents: alert exchanges and chain-analysis contacts quickly with the attacker addresses; emergency responder groups exist for this.

## 7. After
- Write the post-mortem within a week: timeline, cause, what worked, what did not, actions with owners and dates.
- Add the missing control to the checklist and a monitor that would have caught it.
- Schedule a drill in three months.

## Leaked key only (no sign of use)
Rotate now (`rotate.mjs`, or step 3 for that key), record it with `rotate.mjs --done <id> --note "..."`, check the provider's usage logs for the exposure window, remove it from code, add the scan to pre-commit. Cleaning git history is optional and never a substitute for rotation.
