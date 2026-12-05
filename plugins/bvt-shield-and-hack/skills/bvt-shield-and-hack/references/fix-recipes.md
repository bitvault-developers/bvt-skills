# Fix recipes

Short, adaptable patterns. Match them to the project's framework version and existing style; read the framework's current docs when an API looks different. Every fix gets a regression test.

Contents: 1 ownership check · 2 Supabase RLS · 3 Firebase rules · 4 strict input schema · 5 security headers + CSP nonce · 6 cookies · 7 rate limit · 8 webhook verification · 9 password reset · 10 uploads · 11 SSRF guard · 12 repo hygiene

## 1. Ownership check in one place (any backend)
```ts
// server-only data layer: every read/write goes through functions like this
export async function getOrder(orderId: string) {
  const user = await requireUser();                 // throws 401 if no valid session
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order || order.userId !== user.id) throw new HttpError(404);   // same answer for "missing" and "not yours"
  return order;
}
```
Never take `userId`, `role` or `tenantId` from the request. Admin functions call `requireRole('admin')` inside the function.

## 2. Supabase Row Level Security
```sql
alter table public.orders enable row level security;
create policy "orders_select_own" on public.orders for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "orders_insert_own" on public.orders for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "orders_update_own" on public.orders for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
-- no delete policy = nobody can delete through the API
```
Prove it: `access-test.mjs` with two users, plus a pgTAP test that sets user B's claims and expects zero rows.

## 3. Firebase rules (Firestore)
```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /orders/{id} {
      allow read, update, delete: if request.auth != null && request.auth.uid == resource.data.ownerId;
      allow create: if request.auth != null && request.resource.data.ownerId == request.auth.uid
                    && request.resource.data.keys().hasOnly(['ownerId','items','createdAt']);
    }
    match /{document=**} { allow read, write: if false; }   // deny by default
  }
}
```
Prove it with `@firebase/rules-unit-testing`: owner allowed, other user denied, logged-out denied.

## 4. Strict input schema (rejects unknown fields)
```ts
const Body = z.object({ productId: z.string().uuid(), quantity: z.number().int().min(1).max(10) }).strict();
const body = Body.parse(await req.json());          // throws on extra fields like "price" or "role"
```
Python: Pydantic model with `model_config = ConfigDict(extra="forbid")`.

## 5. Security headers with a CSP nonce (Next.js-style middleware; adapt names to your version)
```ts
export function middleware(req: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
  const csp = [`default-src 'self'`, `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`, `style-src 'self' 'nonce-${nonce}'`,
    `img-src 'self' blob: data:`, `object-src 'none'`, `base-uri 'none'`, `frame-ancestors 'none'`, `form-action 'self'`, `upgrade-insecure-requests`].join('; ');
  const headers = new Headers(req.headers); headers.set('x-nonce', nonce);
  const res = NextResponse.next({ request: { headers } });
  res.headers.set('Content-Security-Policy', csp);
  res.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  return res;
}
```
Roll out CSP in report-only mode first if the app has many third-party scripts. Check with `web-check.mjs`.

## 6. Session cookie
`Set-Cookie: __Host-session=<opaque id>; Path=/; Secure; HttpOnly; SameSite=Lax` — no `Domain` attribute. Rotate the ID at login; delete server-side at logout.

## 7. Rate limit (serverless-friendly sketch)
```ts
const limiter = new Ratelimit({ redis: Redis.fromEnv(), limiter: Ratelimit.slidingWindow(5, '1 m') });
const { success } = await limiter.limit(`login:${ip}:${email.toLowerCase()}`);
if (!success) return new Response('Too many attempts', { status: 429, headers: { 'Retry-After': '60' } });
```
Add an edge rule too (per-IP on the same paths). In-memory counters do not work across serverless instances. Prove with `rate-test.mjs`.

## 8. Webhook verification (payments)
```ts
// Stripe: use the RAW body, not parsed JSON
const event = stripe.webhooks.constructEvent(rawBody, req.headers.get('stripe-signature')!, process.env.STRIPE_WEBHOOK_SECRET!);
// Razorpay and similar HMAC schemes
const expected = crypto.createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET!).update(rawBody).digest('hex');
const got = req.headers.get('x-razorpay-signature') ?? '';
if (expected.length !== got.length || !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(got))) return new Response('bad signature', { status: 400 });
// Both: process each event id once
if (await db.webhookEvent.findUnique({ where: { id: event.id } })) return new Response('ok');   // replay
await db.$transaction([db.webhookEvent.create({ data: { id: event.id } }), markOrderPaid(event)]);
```
The order amount comes from your database, never from the browser. The "thank you" page is not proof of payment.

## 9. Password reset
Generate 32 random bytes; email the token; store only its SHA-256 with user ID and a 30-minute expiry; on use, compare hashes, check expiry, delete the row, end all sessions. Build the link from a configured base URL, not from the request's Host header. Reply the same way for known and unknown emails.

## 10. Uploads
Check size before reading; detect the real type from the first bytes (not the file name or the client's content type); allow-list types; re-encode images; random server-side file name; store in object storage on a separate domain; serve with `Content-Disposition: attachment` and `X-Content-Type-Options: nosniff` unless it is a re-encoded image.

## 11. SSRF guard for any server-side fetch of a user-supplied URL
```ts
import dns from 'node:dns/promises'; import net from 'node:net';
const PRIVATE = [/^10\./, /^127\./, /^169\.254\./, /^172\.(1[6-9]|2\d|3[01])\./, /^192\.168\./, /^0\./, /^::1$/, /^f[cd]/i, /^fe80/i];
export async function assertPublicUrl(raw: string, allowHosts: string[]) {
  const u = new URL(raw);
  if (u.protocol !== 'https:' || !allowHosts.includes(u.hostname)) throw new Error('URL not allowed');
  for (const { address } of await dns.lookup(u.hostname, { all: true }))
    if (!net.isIP(address) || PRIVATE.some(r => r.test(address))) throw new Error('URL not allowed');
  return u;
}
```
Prefer an allow-list of hosts. Do not follow redirects automatically; re-check each hop.

## 12. Repo hygiene
```
# .gitignore
.env
.env.*
!.env.example
.shieldhack/*
!.shieldhack/config.json
```
```
# .npmrc
min-release-age=3
ignore-scripts=true
```
`node <skill>/scripts/harden.mjs . --apply` adds all of the above plus a pre-commit secret check, without overwriting existing files. By hand: `cp <skill>/assets/pre-commit.sh .git/hooks/pre-commit && chmod +x .git/hooks/pre-commit`. Add `assets/ci-shield-hack.yml` to `.github/workflows/`.
