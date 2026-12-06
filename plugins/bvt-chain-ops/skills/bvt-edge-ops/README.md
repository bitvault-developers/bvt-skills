<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-edge-ops.svg" width="96" align="right" alt="Edge / Tunnel Operations symbol">

# Edge / Tunnel Operations

`bvt-edge-ops` · part of [BVT Chain Ops](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Exposes and troubleshoots public endpoints (RPC, APIs, websites) through cloudflared tunnels and nginx.

## What it is

Exposes and fixes public endpoints through cloudflared tunnels and nginx.

In the skill's own words: Exposes and troubleshoots public endpoints (RPC, APIs, websites) through cloudflared tunnels and nginx. Use when adding a hostname to a tunnel, creating DNS routes from the CLI, diagnosing 503 errors or dropped tunnel connections, setting CORS for browser wallets, managing TLS expiry, or deciding between tunnel access and direct localhost access from WSL2.

It is one of 9 skills in the [BVT Chain Ops](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Public endpoints such as an RPC or website sit behind tunnels and proxies. When one drops, users see errors though the service itself is running.

## What it does

- **cloudflared: the failure mode and the fix:** Symptoms: ERR Application error 0x0 (remote), accept stream listener encountered a failure while serving, failed to run the datagram handler, then no more connections active and exiting.
- **Restarting cloudflared:** systemctl restart is unreliable here. Do: stop, wait 5s, start, allow 45s.
- **Adding a hostname (no dashboard needed):** Add to /etc/cloudflared/config.yml: hostname: &lt;name&gt;.&lt;your-domain&gt;
- **WSL2 caveat:** If the host is WSL2 on a Windows machine, the virtual NIC renegotiates on network change, sleep and WSL restart — so cloudflared loses connections regardless of transport, and the service goes down whenever Windows...
- **CORS and TLS:** Browser wallets need permissive CORS on the RPC (--rpc-http-cors-origins=all on a private chain).
- **Diagnosing "the site is broken":** If your front-ends are JS SPAs, grepping index.html finds nothing — search the built asset (bundle.js / /assets/index-.js) instead.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**cloudflared: the failure mode and the fix**

- Symptoms: `ERR Application error 0x0 (remote)`, `accept stream listener encountered a failure while serving`, `failed to run the datagram handler`, then `no more connections active and exiting`. Cloudflare returns 503 while the origin is healthy.
- **Fix: add `protocol: http2` to `/etc/cloudflared/config.yml`.** QUIC runs over UDP and fails in this environment; HTTP/2 runs over TCP and does not.

**Restarting cloudflared**

- `systemctl restart` is unreliable here. Do: **`stop`, wait 5s, `start`, allow 45s.** Verify by **counting `Registered tunnel connection` in the journal — expect 4.** `systemctl is-active` reports active even when every connection has dropped, so it is not a health check.

**Adding a hostname (no dashboard needed)**

- Add to `/etc/cloudflared/config.yml`:
- `cloudflared tunnel route dns .` — creates the CNAME from the CLI.
- stop / wait / start.
- Back up the config first: `~/cloudflared-config.backup-`.

**WSL2 caveat**

- If the host is WSL2 on a Windows machine, the virtual NIC renegotiates on network change, sleep and WSL restart — so cloudflared loses connections **regardless of transport**, and the service goes down whenever Windows sleeps or reboots. `protocol: http2` reduces this; it does not eliminate it. For anything holding real value this is a migration-to-real-hosting question, not a tuning question.
- **Practical shortcut:** WSL2 forwards localhost to Windows. For personal use, hit `http://localhost:` directly and point wallets at `http://localhost:8546`. Cloudflare leaves the path entirely.

**CORS and TLS**

- Browser wallets need permissive CORS on the RPC (`--rpc-http-cors-origins=all` on a private chain).
- Track TLS expiry explicitly; a tunnel cert expiring looks identical to a tunnel outage.

**Diagnosing "the site is broken"**

- If your front-ends are JS SPAs, **grepping `index.html` finds nothing** — search the built asset (`bundle.js` / `/assets/index-*.js`) instead. Also confirm which host actually serves the domain: a site on Cloudflare Pages never reaches the nginx vhost, so a stale local build can look live when it is not.

</details>

## How it works

1. You describe the job or the problem.
2. Claude loads the matching guide.
3. It gives the steps in order with the checks between them.
4. It writes the commands or config.
5. It says what to verify before and after.
6. It records what to write in the log.

## Use points

- Add a hostname
- Fix a 503 error
- Fix a dropped tunnel
- When to use it, from the skill: Use when adding a hostname to a tunnel, creating DNS routes from the CLI, diagnosing 503 errors or dropped tunnel connections, setting CORS for browser wallets, managing TLS expiry, or deciding between tunnel access and direct localhost access from WSL2.

## Help points

- Exposes services through cloudflared tunnels.
- Configures nginx.
- Diagnoses a dropped endpoint.
- Covers certificates and headers.
- Keeps calm order during an outage.
- Stops one person making an unchecked change.
- Makes rare jobs repeatable.
- Trains new operators.

## Benefit points

- Websites and APIs stay reachable.
- Endpoints that come back quickly.
- No open ports on the home network.
- Clear diagnosis.
- Less downtime.
- Fewer human errors.
- Safer governance.
- A written history of changes.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Blockchain operators, mining pools, infrastructure teams

Typical users: Chain operators, DevOps engineers, validators, protocol developers and founders.

## Say to Claude

- “My site returns 503 through the tunnel. Fix it.”
- “Expose my RPC through a Cloudflare tunnel.”
- “My site returns 502. Find out why.”
- “Write an nginx config for my API.”

## What you get

- A step-by-step plan.
- Commands and config files.
- Before-and-after checks.
- An incident or change note.

## What you need

- Tools it may use: WSL.

## Rules and limits

- If your front-ends are JS SPAs, grepping index.html finds nothing — search the built asset (bundle.js / /assets/index-.js) instead.
- Guidance for operators; test on a copy before touching a live chain.
- Not a security audit.

## Works well with

- <img src="../../../../docs/icons/bvt-server-scan.svg" width="20" alt=""> [**BVT server scan**](../../../bvt-security/skills/bvt-server-scan) (`bvt-server-scan`): Check your own websites, APIs and servers after proving they are yours: security headers, cookies, CORS, TLS and certificate expiry, then pinned…
- <img src="../../../../docs/icons/bvt-incident-runbooks.svg" width="20" alt=""> [**Incident Runbooks**](../../../bvt-chain-ops/skills/bvt-incident-runbooks) (`bvt-incident-runbooks`): Responds to production incidents on a blockchain project.
- <img src="../../../../docs/icons/besu-clique-ops.svg" width="20" alt=""> [**Besu / Clique PoA Operations**](../../../bvt-chain-ops/skills/besu-clique-ops) (`besu-clique-ops`): Operates Hyperledger Besu nodes running Clique proof-of-authority consensus.

## Tips and common mistakes

- Check the service locally before blaming the tunnel.
- Practise the incident runbooks before you need them.
- Never change live state without a backup and a second person.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Why a tunnel?** It publishes a service without opening inbound ports.
- **Is it only for one chain?** The patterns fit any Besu Clique chain or Bitcoin-style proof-of-work chain.
- **Will Claude run commands on my servers?** No. It writes them; you run them.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../../../LICENSE). Any outside tool it uses keeps its own licence.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-chain-ops@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`bvt-edge-ops.zip`](../../../../dist/bvt-edge-ops.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
