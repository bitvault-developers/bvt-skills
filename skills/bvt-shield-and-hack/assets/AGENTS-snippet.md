# Security rules for AI coding tools (paste into AGENTS.md, CLAUDE.md or your tool's rules file)

Use this when your AI coding tool cannot load the BVT SHIELD & HACK skill or its guards. It gives the tool the same rules in short form.

BVT SHIELD & HACK security rules for this session (apply while writing code, not afterwards):
1. Every server endpoint, Server Action and database query checks WHO is asking and whether THEY own that object. Never trust an ID or role sent by the browser. Middleware alone is not authorisation.
2. Database: Supabase tables get Row Level Security plus per-user policies; Firebase gets per-user Security Rules. Never ship a service_role or admin key to a client.
3. Secrets live only in server-side environment/secret stores. No secret behind NEXT_PUBLIC_/VITE_/EXPO_PUBLIC_. Never print, log or commit them. Never read .env into this conversation.
4. Validate every input on the server with a schema that rejects unknown fields. Use parameterized queries. Never build SQL, shell commands or HTML from user text.
5. Output: encode by default, no raw HTML without a sanitizer, strict Content-Security-Policy with nonces.
6. Sessions: HttpOnly + Secure + SameSite cookies (prefer the __Host- prefix), never tokens in localStorage. Passwords: a managed auth provider or Argon2id. Reset links: single-use, short-lived, built from a fixed base URL.
7. Money: the server looks up prices; payment success comes only from a signature-verified webhook; use idempotency keys; make balance changes atomic.
8. Rate-limit login, OTP, reset, payment and AI endpoints per user and per IP. Give every AI/LLM route a per-user budget; treat model output as untrusted input.
9. Packages: only names you have verified exist; no brand-new releases (3-day cooldown); no install scripts; no git/URL dependencies; pin GitHub Actions by commit SHA.
10. Production: debug off, generic error pages, no public source maps, security headers on, uploads checked by content type and size and stored off the app domain.
11. Fail closed: when a check errors, deny.
12. Never claim "secure". Say what was tested, what was found, and what was not tested. Active security tests run only against hosts proven in .shieldhack/scope.json.


Before saying a task is done, run (from the project root, with the path to the BVT SHIELD & HACK scripts):
- `node <scripts>/scan-all.mjs . --online --build`  and read `.shieldhack/report.md`
- `node <scripts>/secret-scan.mjs --staged`  before every commit
Never read `.env` or key files into the conversation; use `node <scripts>/secret-scan.mjs --env-names .env` to see names only.
Never run security testing tools against a host unless `node <scripts>/own.mjs check <host>` says OK.
