# Safety limits

## Allowed targets

- Sites and apps the user owns, runs, or has clear permission to test. Localhost is always fine.
- Lock a project to its hosts: `memory.mjs init --app x --url https://staging.site` then `memory.mjs add-host <host>`. After that the scripts refuse any other host. `BVT_ALLOWED_HOSTS=a.com,b.com` does the same by env var.
- Someone else's site: no automation against its terms, no scraping at volume, no account actions. A single polite look (`eye.mjs look`) at a public page is the most this skill does there.
- `links --external` sends one light request per outside link. That is all.

## Bot checks: never beat them

No stealth plugins, no fingerprint tricks, no CAPTCHA solving, no proxy rotation, no rate-limit dodging. If a check blocks a run, stop and say so.

For the user's OWN sites, the honest ways:

| Check | Honest way |
|---|---|
| reCAPTCHA / hCaptcha / Turnstile | the vendor's official test keys in the test or staging environment |
| WAF / bot management | an allow rule for the test traffic (fixed IP, or a secret header sent with `BVT_EXTRA_HEADERS`) |
| Rate limits | higher limits or a bypass flag for test accounts on staging |
| Email / SMS verification | a mail catcher or sandbox numbers on staging |

## Secrets

- Read from env vars only. In flows: `${ENV:NAME}`, `${TOTP:NAME}`. Never write a secret into a flow file, a spec, memory, a report or chat.
- If an env var is missing, ask the user to set it. Never guess or invent a credential.
- Typed secrets are masked in failure reports. Flows that type secrets record no trace.
- These files can hold cookies or tokens: saved login state, `trace.zip`, videos, HAR files, screenshots of logged-in pages. Keep them git-ignored (`init-tests` adds the lines), keep them short-lived in CI, do not send them to anyone but the user.
- Test accounts only. Never the user's real exchange account, real wallet or admin account, unless they say so for a read-only look.

## Crypto rules

- No real funds. No real seed phrases or private keys. Use local chains (Anvil / Hardhat test accounts) and test networks.
- No orders, withdrawals or transfers on a live market or main network.
- `eye.mjs security` flags a seed phrase or private key in browser storage or JS as HIGH. Tell the user at once; do not copy the value anywhere.

## Security checks

- `eye.mjs security` is passive: it reads what any visitor already receives.
- The access test template (`idor.spec.ts`) uses two TEST users on the user's own API.
- No active scanning, fuzzing of live systems, or exploit attempts. For a real security review the user has other skills and tools; point to them.

## Changes on the user's side

Ask before: installing packages or browsers, writing files outside the working folder, running `init-agents` or `init-tests` in their repo, using their accounts, deploying, changing WAF rules, or anything that costs money (remote browsers, monitoring plans).

## Honest reporting

- Say "pass" only with proof. Say "could not check" when a run did not happen.
- Lab speed numbers from a cloud VM are not real-user numbers.
- Automatic accessibility checks are not a full WCAG review. The consent check is evidence, not legal advice.
