# Web stacks: Next.js/Vercel, Cloudflare, Node, Python, WordPress, servers

## Next.js / React / Vercel
- Stay at or above the must-patch floor (`mustpatch.mjs`). React Server Components and Next.js had several critical remote-code-execution and auth-bypass bugs in 2025–2026; old major lines stop getting fixes.
- Put all data access in one server-only layer (`import 'server-only'`) that checks the session and ownership on every call. Server Actions and Route Handlers are public endpoints: each one checks auth itself.
- Never prefix a secret with `NEXT_PUBLIC_`. Scan `.next/static` after build (`secret-scan.mjs --build`).
- `images.remotePatterns`: exact hosts only. Any route that fetches a user-supplied URL needs an SSRF guard (allow-list; refuse private, loopback and cloud-metadata addresses after DNS resolution).
- Do not cache per-user responses in shared caches (static generation, edge cache). Mark them dynamic / `private, no-store`.
- Headers: set CSP with a per-request nonce in middleware/proxy, plus HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors`. See `fix-recipes.md`.
- No `productionBrowserSourceMaps`. Errors show a generic page.
- Vercel: firewall rules on auth and API paths, bot protection on sign-up and checkout, spend limits and alerts, preview deployments protected, environment variables scoped per environment.

## Cloudflare Workers / Pages
- Secrets with *(a full-edition tool: do this step by hand)*, never in `vars` in `wrangler.toml` (that file is committed).
- Admin panels behind Cloudflare Access (login at the edge before the app is reached).
- Managed firewall rules on; rate-limiting rules on login, OTP, reset, payment and AI paths; Turnstile on public forms.
- API Shield schema validation from the OpenAPI file; Page Shield to watch third-party scripts on payment pages.
- "Under Attack" mode is the emergency lockdown switch; know where it is before you need it.
- Bindings follow least privilege: a Worker gets only the KV/D1/R2 it needs.

## Node (Express / Fastify / NestJS / Hono)
- Security headers (helmet or equivalent); body-size limits; request timeouts.
- Schema validation on every route with unknown fields stripped or rejected (zod `.strict()`, ajv `additionalProperties: false`, class-validator `whitelist + forbidNonWhitelisted`).
- Parameterized queries; no string-built SQL, no `exec` with user input (use `execFile` with an argument array).
- Guard against prototype pollution: reject `__proto__`, `constructor`, `prototype` keys in merges.
- Cookies via the framework's signed/secure options; CSRF protection on cookie-authenticated state changes.
- Consider an in-app firewall library and the Node permission model for extra depth.

## Python (Django / FastAPI / Flask)
- `DEBUG = False`, `ALLOWED_HOSTS` set, secure cookie flags on, CSRF middleware on.
- Pydantic models with `extra="forbid"`; ORM queries, never f-string SQL.
- No `pickle`/`yaml.load` on untrusted data; `subprocess` with a list, never `shell=True` with input.
- Lock dependencies; set a release cooldown in the package manager; run `pip-audit` or `mustpatch.mjs --osv`.

## WordPress
- Most risk is in plugins and themes: keep few, update automatically, remove unused.
- Disable the file editor (`DISALLOW_FILE_EDIT`), disable XML-RPC if unused, limit login attempts, 2FA for admins.
- Put an edge firewall in front; never leave `wp-config.php` backups in the web root (`web-check.mjs` probes for it).

## Self-managed servers and Kubernetes
- SSH keys only, no root login, automatic security updates, host firewall default-deny.
- Databases and caches (Postgres, MySQL, MongoDB, Redis, Elasticsearch) never listen on a public interface.
- Containers: non-root user, pinned base image by digest, no secrets in image layers (`config-audit.mjs`).
- Secrets in a manager (cloud secret store, OpenBao/Vault, SOPS + age), not in files on disk.
- Admin access through a private network or identity-aware proxy.
- Backups: three copies, two media, one off-site, one offline or immutable, zero errors on a monthly restore test.
- Benchmarks and posture: Lynis or OpenSCAP for hosts, kube-bench/Kubescape for clusters, Prowler for cloud accounts.
