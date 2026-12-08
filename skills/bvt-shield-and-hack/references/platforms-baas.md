# Supabase, Firebase and auth providers

The top real-world failure in AI-built apps lives here: the database trusts the browser. The browser holds a public key by design, so the database itself must decide who may see each row.

## Supabase

**Must be true**
- Row Level Security (RLS) is ON for every table in an exposed schema. With RLS off, anyone holding the project URL and the public key can read, change and delete the table.
- Every table has policies for the operations it needs, scoped to the caller: `using ((select auth.uid()) = user_id)` and the same in `with check` for writes. Wrapping `auth.uid()` in `(select ...)` is also faster.
- `using (true)` only on data meant to be fully public, and then only `for select`.
- Policies never trust `user_metadata` (users can edit it). Use `app_metadata` or a roles table.
- The `service_role` / secret key exists only in server code. It bypasses RLS. Never in a bundle, mobile app or extension.
- Views use `security_invoker = on`. `security definer` functions set `search_path = ''`, check the caller inside, and are not executable by `anon` unless intended.
- Storage buckets have their own policies; private buckets use signed URLs.
- Edge Function secrets come from the secrets store. Functions verify the caller's JWT unless deliberately public.
- Auth settings: leaked-password protection on, email confirmation on, MFA available, short OTP expiry, redirect URL allow-list exact.
- Paid projects: network restrictions and point-in-time recovery.

**How to check**
1. `config-audit.mjs` flags tables without RLS, `using (true)`, definer functions without a fixed search path, and policies using user metadata, from migration files.
2. `supabase-check.mjs --url <project url> --key <public key>`: asks the live project, as a stranger holding only the public key, which tables return rows, which buckets can be listed, which functions can be called, and whether sign-ups confirm emails. Read-only; row contents are never stored. Local stack needs no proof; hosted projects need `SUPABASE_ACCESS_TOKEN` so the project can be confirmed as the owner's.
3. Supabase Security Advisor (dashboard, or `supabase db lint`): treat errors as blockers, especially "RLS disabled in public", "policy exists but RLS disabled", "security definer view", "auth users exposed", "RLS references user metadata". A clean advisor is **not** proof: a `using (true)` policy satisfies it.
4. `access-test.mjs` with two users against the REST endpoint, for example `GET /rest/v1/orders?id=eq.<A's id>` with `apikey` and each user's `Authorization` header. User B and logged-out must get an empty list or an error. For list endpoints, `GET /rest/v1/orders?select=id` as B must not contain A's IDs.
5. Database-level tests with pgTAP (`supabase test db`): set the role and JWT claims for user B and assert zero rows.

**Common AI-generated mistakes**: turning RLS off "to make it work"; one policy `for all using (true)`; filtering by `user_id` in the client query instead of in a policy; using the service key in a client "admin" page; forgetting storage policies.

## Firebase

**Must be true**
- No `allow read, write: if true`, no expired "test mode" date rule, and no `if request.auth != null` on a wildcard path (that lets every signed-in user read everything).
- Rules scope by owner: `request.auth.uid == resource.data.ownerId` for reads/updates and `request.resource.data.ownerId == request.auth.uid` for creates. Validate field types and sizes in rules. Roles come from custom claims set by server code.
- Firestore, Realtime Database and Storage each have their own rules; check all three.
- App Check is enforced for each product (attestation by App Attest / Play Integrity / reCAPTCHA Enterprise). Watch the metrics first, since enforcement cuts off old app versions; for an unreleased app enforce now. Callable/HTTP functions verify App Check and the ID token themselves.
- API keys are restricted by app, referrer and API. The web config is public by design; the Admin SDK key file is a secret and never ships.
- Budget alerts are set; high-cost paths (functions, AI calls) have per-user limits.

**How to check**
1. `config-audit.mjs` flags open rules.
2. Rules unit tests in the emulator with `@firebase/rules-unit-testing`: one test per collection as owner (allowed), other user (denied), logged-out (denied). Run with `firebase emulators:exec`.
3. `access-test.mjs` against any HTTP functions.

## Auth providers (Clerk, Auth0, Auth.js, Better Auth, Supabase Auth, Firebase Auth, Cognito)

The provider proves *who* the user is. Your code must still decide *what they may touch*.

- Check the session and the object's owner **inside** every route handler, Server Action and data-access function. Middleware can be skipped by bugs and misconfigurations; treat it as a convenience only.
- Never accept a user ID, role or tenant ID from the request body or query. Take them from the verified session.
- Verify JWTs with the provider's keys: signature, algorithm (pin it), issuer, audience, expiry. Decoding is not verifying.
- Multi-tenant apps: every query carries the tenant ID from the session; test with two tenants.
- Webhooks from the provider (user created/deleted) are signature-verified.
- Keep the provider SDK current; add it to the must-patch watch list.
