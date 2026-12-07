# Attack-testing your own app

Purpose: find what an attacker would find, first, on systems the user controls. This is quality testing with a security lens. It is never a way to probe someone else's system.

## Rules of engagement (confirm with the user before any active test)

1. **Ownership proven** for every host: *(a full-edition tool: do this step by hand)*, publish the token (DNS TXT at `_bvt-shield-and-hack.<host>` or a file at `/.well-known/bvt-shield-and-hack.txt`), `own.mjs verify <host>`. Proof lasts 30 days. Local addresses need none.
2. **Hosting provider rules respected.** Major clouds allow customers to test their own resources without notice but forbid denial-of-service and anything touching other tenants or the provider's own systems. Shared platforms (app hosts, backend-as-a-service) each have their own policy: read it. When unsure, test a local copy.
3. **Staging or local** for anything active. Mark production hosts with `--env production`; scripts and hooks then allow passive checks only.
4. **No denial-of-service, no password guessing against real accounts, no social engineering, no data extraction.** Test accounts only. Proof of a problem is a status code or a yes/no, not a dump.
5. **Rate limits and a time window.** Keep request rates low (10/s or less). Stop on errors. The user can stop everything with Ctrl-C.
6. **Third parties out of scope** (payment provider, auth provider, CDN) unless their sandbox explicitly allows it.
7. **Written permission** when testing for a client: use `assets/templates/authorization-letter.md`.

If the user asks to test a host that is not proven theirs, decline that part and explain why. Do not look for a workaround.

## The ladder (stop at the level the app needs)

**Level 0 – safe on production (passive)**
> *Guide edition: the command for this step is left out. Do the step by hand using the rules in this section.*

**Level 1 – staging/local, bundled checks**
> *Guide edition: the command for this step is left out. Do the step by hand using the rules in this section.*
Login flow (test account, session cookie from your own browser, passed by environment variable):
> *Guide edition: the command for this step is left out. Do the step by hand using the rules in this section.*
If the server accepts an upload or a fake payment event, clean up what it stored or marked.

AI features: *(a full-edition tool: do this step by hand)* (copy `assets/ai.config.example.json`).

Extra fields: *(a full-edition tool: do this step by hand)*. The server must reject or ignore `role`, `price`, `userId` and the like.

Also by hand with the two test users: change an ID in the URL; send an extra `role` field; replay a paid-order request with a lower price; use a reset link twice; upload a renamed file. Expected result is always "refused".

**Level 2 – staging/local, established scanners** (install per `tools.md`; the hook checks targets)
> *Guide edition: the command for this step is left out. Do the step by hand using the rules in this section.*
Flags differ between versions: read each tool's `--help` first. For logged-in scanning give the scanner a test user's session header, never a real user's.

**Level 3 – staging/local, money logic** (Strong and Maximum tiers)
- Parallel-request tests on withdraw, transfer, redeem-coupon, place-order with one test account:
  *(a full-edition tool: do this step by hand)*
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
